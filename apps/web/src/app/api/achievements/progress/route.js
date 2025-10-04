import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { userId, achievementId, increment = 1 } = await request.json();

    if (!userId || !achievementId) {
      return Response.json(
        { success: false, error: 'User ID and achievement ID are required' },
        { status: 400 }
      );
    }

    // Get achievement details
    const achievement = await sql`
      SELECT * FROM achievements WHERE achievement_id = ${achievementId}
    `;

    if (achievement.length === 0) {
      return Response.json(
        { success: false, error: 'Achievement not found' },
        { status: 404 }
      );
    }

    const achievementData = achievement[0];

    // Get or create user achievement progress
    const userAchievement = await sql`
      SELECT * FROM user_achievements 
      WHERE user_id = ${userId} AND achievement_id = ${achievementId}
    `;

    let newProgress = increment;
    let wasEarned = false;

    if (userAchievement.length > 0) {
      // Already earned, no need to update
      if (userAchievement[0].earned_at) {
        return Response.json({
          success: true,
          message: 'Achievement already earned',
          earned: true,
          progress: userAchievement[0].progress
        });
      }
      
      newProgress = userAchievement[0].progress + increment;
    }

    // Check if achievement should be earned
    const shouldEarn = newProgress >= achievementData.requirement_count;

    if (userAchievement.length === 0) {
      // Create new user achievement
      await sql`
        INSERT INTO user_achievements (user_id, achievement_id, progress, earned_at)
        VALUES (
          ${userId}, 
          ${achievementId}, 
          ${newProgress}, 
          ${shouldEarn ? new Date().toISOString() : null}
        )
      `;
    } else {
      // Update existing progress
      await sql`
        UPDATE user_achievements 
        SET 
          progress = ${newProgress},
          earned_at = ${shouldEarn ? new Date().toISOString() : userAchievement[0].earned_at}
        WHERE user_id = ${userId} AND achievement_id = ${achievementId}
      `;
    }

    wasEarned = shouldEarn && (!userAchievement[0] || !userAchievement[0].earned_at);

    return Response.json({
      success: true,
      progress: newProgress,
      required: achievementData.requirement_count,
      earned: shouldEarn,
      newlyEarned: wasEarned,
      achievement: wasEarned ? {
        name: achievementData.name,
        description: achievementData.description,
        badge_emoji: achievementData.badge_emoji
      } : null
    });

  } catch (error) {
    console.error('Error updating achievement progress:', error);
    return Response.json(
      { success: false, error: 'Failed to update achievement progress' },
      { status: 500 }
    );
  }
}