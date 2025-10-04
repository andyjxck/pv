import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { sessionId } = await request.json();

    if (!sessionId) {
      return Response.json({ success: false, error: "Session ID is required" });
    }

    // Get current game state
    const gameResult = await sql`
      SELECT round_data FROM game_sessions 
      WHERE session_id = ${sessionId}
    `;

    if (gameResult.length === 0) {
      return Response.json({ success: false, error: "Game not found" });
    }

    const gameData = gameResult[0].round_data;

    if (gameData.gameState !== 'results') {
      return Response.json({ success: false, error: "Not in results phase" });
    }

    if (gameData.activePlayers.length <= 1) {
      return Response.json({ success: false, error: "Tournament already finished" });
    }

    // Create next round matchups
    gameData.currentMatchups = createMatchups(gameData.activePlayers);
    gameData.gameState = 'matchup';
    gameData.timeLeft = 10;
    gameData.roundStartTime = Date.now();

    // Update game session
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(gameData)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({ success: true });
  } catch (error) {
    console.error("Error advancing to next round:", error);
    return Response.json({ 
      success: false, 
      error: "Failed to advance round" 
    });
  }
}

function createMatchups(players) {
  const matchups = [];
  const shuffled = [...players];
  
  // Shuffle for random matchups
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  for (let i = 0; i < shuffled.length; i += 2) {
    if (i + 1 < shuffled.length) {
      matchups.push({
        player1: shuffled[i],
        player2: shuffled[i + 1],
        winner: null,
        choices: {}
      });
    } else {
      // Odd number of players, this player gets a bye
      matchups.push({
        player1: shuffled[i],
        player2: null,
        winner: shuffled[i], // Automatic win
        choices: { [shuffled[i]]: 'bye' }
      });
    }
  }
  
  return matchups;
}