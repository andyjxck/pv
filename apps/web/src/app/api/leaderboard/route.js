import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all-time'; // all-time, daily, weekly, monthly
    const limit = parseInt(searchParams.get('limit')) || 20;

    let leaderboardData = [];
    
    if (type === 'daily') {
      // Get today's leaderboard
      leaderboardData = await sql`
        SELECT 
          dl.user_id,
          u.display_name,
          u.avatar_emoji,
          u.avatar_color,
          dl.wins,
          dl.points,
          dl.games_played,
          CASE 
            WHEN dl.games_played > 0 
            THEN ROUND((dl.wins::decimal / dl.games_played::decimal) * 100, 1)
            ELSE 0 
          END as win_rate
        FROM daily_leaderboard dl
        JOIN users u ON dl.user_id = u.user_id
        WHERE dl.leaderboard_date = CURRENT_DATE
        ORDER BY dl.points DESC, dl.wins DESC, dl.games_played ASC
        LIMIT ${limit}
      `;
    } else if (type === 'weekly') {
      // Get this week's aggregate stats
      leaderboardData = await sql`
        SELECT 
          dl.user_id,
          u.display_name,
          u.avatar_emoji,
          u.avatar_color,
          SUM(dl.wins) as wins,
          SUM(dl.points) as points,
          SUM(dl.games_played) as games_played,
          CASE 
            WHEN SUM(dl.games_played) > 0 
            THEN ROUND((SUM(dl.wins)::decimal / SUM(dl.games_played)::decimal) * 100, 1)
            ELSE 0 
          END as win_rate
        FROM daily_leaderboard dl
        JOIN users u ON dl.user_id = u.user_id
        WHERE dl.leaderboard_date >= CURRENT_DATE - INTERVAL '7 days'
        GROUP BY dl.user_id, u.display_name, u.avatar_emoji, u.avatar_color
        ORDER BY points DESC, wins DESC, games_played ASC
        LIMIT ${limit}
      `;
    } else if (type === 'monthly') {
      // Get this month's aggregate stats
      leaderboardData = await sql`
        SELECT 
          dl.user_id,
          u.display_name,
          u.avatar_emoji,
          u.avatar_color,
          SUM(dl.wins) as wins,
          SUM(dl.points) as points,
          SUM(dl.games_played) as games_played,
          CASE 
            WHEN SUM(dl.games_played) > 0 
            THEN ROUND((SUM(dl.wins)::decimal / SUM(dl.games_played)::decimal) * 100, 1)
            ELSE 0 
          END as win_rate
        FROM daily_leaderboard dl
        JOIN users u ON dl.user_id = u.user_id
        WHERE dl.leaderboard_date >= CURRENT_DATE - INTERVAL '30 days'
        GROUP BY dl.user_id, u.display_name, u.avatar_emoji, u.avatar_color
        ORDER BY points DESC, wins DESC, games_played ASC
        LIMIT ${limit}
      `;
    } else {
      // All-time leaderboard
      leaderboardData = await sql`
        SELECT 
          u.user_id,
          u.display_name,
          u.avatar_emoji,
          u.avatar_color,
          u.total_wins as wins,
          u.total_points as points,
          COALESCE(
            (SELECT SUM(games_played) FROM daily_leaderboard WHERE user_id = u.user_id), 
            0
          ) as games_played,
          CASE 
            WHEN COALESCE(
              (SELECT SUM(games_played) FROM daily_leaderboard WHERE user_id = u.user_id), 
              0
            ) > 0 
            THEN ROUND((u.total_wins::decimal / COALESCE(
              (SELECT SUM(games_played) FROM daily_leaderboard WHERE user_id = u.user_id), 
              1
            )::decimal) * 100, 1)
            ELSE 0 
          END as win_rate,
          u.party_level
        FROM users u
        WHERE u.total_points > 0 OR u.total_wins > 0
        ORDER BY u.total_points DESC, u.total_wins DESC, u.party_level DESC
        LIMIT ${limit}
      `;
    }

    return Response.json({
      success: true,
      leaderboard: leaderboardData,
      type: type,
      total_entries: leaderboardData.length
    });

  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}