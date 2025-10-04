import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { userId } = await request.json();

    if (!userId) {
      return Response.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get user's current streak info
    const [user] = await sql`
      SELECT current_streak, longest_streak, last_login_date
      FROM users 
      WHERE user_id = ${userId}
    `;

    if (!user) {
      return Response.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    const lastLoginDate = user.last_login_date ? user.last_login_date.toISOString().split('T')[0] : null;

    // Check if user already logged in today
    const [existingLogin] = await sql`
      SELECT * FROM daily_logins 
      WHERE user_id = ${userId} AND login_date = CURRENT_DATE
    `;

    if (existingLogin) {
      // User already logged in today, just return current stats
      return Response.json({
        success: true,
        alreadyLoggedIn: true,
        currentStreak: user.current_streak,
        longestStreak: user.longest_streak,
        message: 'Already logged in today!'
      });
    }

    let newCurrentStreak = 1;
    let newLongestStreak = user.longest_streak;

    // Calculate streak
    if (lastLoginDate) {
      const lastLogin = new Date(lastLoginDate);
      const todayDate = new Date(today);
      const timeDiff = todayDate.getTime() - lastLogin.getTime();
      const daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24));

      if (daysDiff === 1) {
        // Consecutive day - extend streak
        newCurrentStreak = user.current_streak + 1;
      } else if (daysDiff > 1) {
        // Streak broken - reset to 1
        newCurrentStreak = 1;
      } else {
        // Same day (shouldn't happen due to check above)
        newCurrentStreak = user.current_streak;
      }
    }

    // Update longest streak if current streak is higher
    if (newCurrentStreak > newLongestStreak) {
      newLongestStreak = newCurrentStreak;
    }

    // Calculate bonus points for streak
    let bonusPoints = 0;
    if (newCurrentStreak >= 7) bonusPoints = 50; // Weekly streak bonus
    else if (newCurrentStreak >= 3) bonusPoints = 20; // 3-day streak bonus
    else if (newCurrentStreak >= 2) bonusPoints = 10; // 2-day streak bonus
    
    // Base login points
    const baseLoginPoints = 5;
    const totalPoints = baseLoginPoints + bonusPoints;

    await sql.transaction(async (txn) => {
      // Record today's login
      await txn`
        INSERT INTO daily_logins (user_id, login_date)
        VALUES (${userId}, CURRENT_DATE)
      `;

      // Update user's streak and points
      await txn`
        UPDATE users 
        SET 
          current_streak = ${newCurrentStreak},
          longest_streak = ${newLongestStreak},
          last_login_date = CURRENT_DATE,
          total_points = total_points + ${totalPoints}
        WHERE user_id = ${userId}
      `;

      // Update daily leaderboard
      await txn`
        INSERT INTO daily_leaderboard (user_id, points, games_played, leaderboard_date)
        VALUES (${userId}, ${totalPoints}, 0, CURRENT_DATE)
        ON CONFLICT (user_id, leaderboard_date)
        DO UPDATE SET
          points = daily_leaderboard.points + ${totalPoints}
      `;
    });

    return Response.json({
      success: true,
      currentStreak: newCurrentStreak,
      longestStreak: newLongestStreak,
      pointsEarned: totalPoints,
      bonusPoints: bonusPoints,
      isNewRecord: newCurrentStreak === newLongestStreak && newCurrentStreak > 1,
      message: newCurrentStreak === 1 ? 'Welcome back!' : `${newCurrentStreak} day streak! 🔥`
    });

  } catch (error) {
    console.error('Error tracking daily login:', error);
    return Response.json(
      { success: false, error: 'Failed to track daily login' },
      { status: 500 }
    );
  }
}