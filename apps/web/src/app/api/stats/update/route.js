import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { sessionId, winnerId, gameType } = await request.json();

    if (!sessionId || !gameType) {
      return Response.json(
        { success: false, error: 'Session ID and game type are required' },
        { status: 400 }
      );
    }

    // Get game session details
    const [gameSession] = await sql`
      SELECT * FROM game_sessions WHERE session_id = ${sessionId}
    `;

    if (!gameSession) {
      return Response.json(
        { success: false, error: 'Game session not found' },
        { status: 404 }
      );
    }

    // Get all players in the game
    const players = await sql`
      SELECT pm.user_id, u.display_name
      FROM party_members pm
      JOIN users u ON pm.user_id = u.user_id
      WHERE pm.party_id = ${gameSession.party_id}
    `;

    // Calculate points based on game type and result
    const pointsForWin = {
      'lie-detector': 50,
      'draw-guess': 30,
      'uno': 40
    };

    const pointsForPlay = {
      'lie-detector': 10,
      'draw-guess': 15,
      'uno': 5
    };

    const winPoints = pointsForWin[gameType] || 25;
    const playPoints = pointsForPlay[gameType] || 10;

    await sql.transaction(async (txn) => {
      for (const player of players) {
        const isWinner = winnerId && player.user_id === winnerId;
        const pointsEarned = isWinner ? winPoints : playPoints;

        // Update user's total stats
        await txn`
          UPDATE users 
          SET 
            total_wins = total_wins + ${isWinner ? 1 : 0},
            total_points = total_points + ${pointsEarned},
            party_level = CASE 
              WHEN (total_points + ${pointsEarned}) >= (party_level * 100) 
              THEN party_level + 1 
              ELSE party_level 
            END
          WHERE user_id = ${player.user_id}
        `;

        // Update or insert daily stats
        await txn`
          INSERT INTO daily_leaderboard (user_id, wins, points, games_played, leaderboard_date)
          VALUES (${player.user_id}, ${isWinner ? 1 : 0}, ${pointsEarned}, 1, CURRENT_DATE)
          ON CONFLICT (user_id, leaderboard_date)
          DO UPDATE SET
            wins = daily_leaderboard.wins + ${isWinner ? 1 : 0},
            points = daily_leaderboard.points + ${pointsEarned},
            games_played = daily_leaderboard.games_played + 1
        `;
      }

      // Mark game session as completed
      await txn`
        UPDATE game_sessions 
        SET status = 'completed'
        WHERE session_id = ${sessionId}
      `;
    });

    return Response.json({
      success: true,
      message: 'Stats updated successfully',
      pointsAwarded: {
        winner: winnerId ? winPoints : null,
        participants: playPoints
      }
    });

  } catch (error) {
    console.error('Error updating stats:', error);
    return Response.json(
      { success: false, error: 'Failed to update stats' },
      { status: 500 }
    );
  }
}