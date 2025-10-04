import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');

    if (!userId) {
      return Response.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get all achievements with user progress
    const achievements = await sql`
      SELECT 
        a.achievement_id,
        a.name,
        a.description,
        a.badge_emoji,
        a.requirement_count,
        COALESCE(ua.progress, 0) as progress,
        ua.earned_at,
        CASE 
          WHEN ua.earned_at IS NOT NULL THEN true 
          ELSE false 
        END as is_earned
      FROM achievements a
      LEFT JOIN user_achievements ua ON a.achievement_id = ua.achievement_id AND ua.user_id = ${userId}
      ORDER BY 
        CASE WHEN ua.earned_at IS NOT NULL THEN 1 ELSE 0 END,
        a.achievement_id
    `;

    // Count total achievements and earned achievements
    const totalAchievements = achievements.length;
    const earnedAchievements = achievements.filter(a => a.is_earned).length;

    return Response.json({
      success: true,
      achievements: achievements,
      stats: {
        total: totalAchievements,
        earned: earnedAchievements,
        percentage: totalAchievements > 0 ? Math.round((earnedAchievements / totalAchievements) * 100) : 0
      }
    });

  } catch (error) {
    console.error('Error fetching achievements:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch achievements' },
      { status: 500 }
    );
  }
}