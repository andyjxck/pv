import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { sessionId, userId, sentence } = await request.json();

    if (!sessionId || !userId || !sentence) {
      return Response.json({ 
        success: false, 
        error: "Session ID, User ID, and sentence are required" 
      });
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

    // Verify it's the player's turn
    if (gameData.currentPlayerId !== userId) {
      return Response.json({ success: false, error: "Not your turn" });
    }

    if (gameData.gameState !== 'active') {
      return Response.json({ success: false, error: "Game is not active" });
    }

    // Validate sentence
    const cleanSentence = sentence.trim();
    if (cleanSentence.length < 5) {
      return Response.json({ 
        success: false, 
        error: "Sentence must be at least 5 characters long" 
      });
    }

    if (cleanSentence.length > 200) {
      return Response.json({ 
        success: false, 
        error: "Sentence is too long (max 200 characters)" 
      });
    }

    // Add sentence to story
    gameData.story.push(cleanSentence);
    gameData.players[userId].sentencesAdded++;
    gameData.players[userId].hasSubmitted = true;

    // Move to next player
    gameData.currentPlayerIndex = (gameData.currentPlayerIndex + 1) % gameData.playerOrder.length;
    gameData.currentPlayerId = gameData.playerOrder[gameData.currentPlayerIndex];
    gameData.round++;

    // Reset submission status for all players
    Object.keys(gameData.players).forEach(playerId => {
      gameData.players[playerId].hasSubmitted = false;
    });

    // Check if game should end
    if (gameData.round > gameData.maxRounds) {
      gameData.gameState = 'finished';
      gameData.finalStory = gameData.story.join(' ');
    } else {
      // Reset timer for next player
      gameData.roundStartTime = Date.now();
      gameData.timeLeft = 45;
    }

    // Update game session
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(gameData)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({ 
      success: true, 
      story: gameData.story,
      nextPlayer: gameData.gameState === 'active' ? gameData.currentPlayerId : null
    });
  } catch (error) {
    console.error("Error submitting sentence:", error);
    return Response.json({ 
      success: false, 
      error: "Failed to submit sentence" 
    });
  }
}