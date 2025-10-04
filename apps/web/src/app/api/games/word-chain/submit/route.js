import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { sessionId, userId, word } = await request.json();

    if (!sessionId || !userId || !word) {
      return Response.json({ success: false, error: "Missing required parameters" });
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

    // Convert Set back from JSON
    if (Array.isArray(gameData.usedWords)) {
      gameData.usedWords = new Set(gameData.usedWords);
    }

    // Verify it's the player's turn
    if (gameData.currentPlayerId !== userId) {
      return Response.json({ success: false, error: "Not your turn" });
    }

    if (gameData.gameState !== 'active') {
      return Response.json({ success: false, error: "Game is not active" });
    }

    const submittedWord = word.trim().toLowerCase();
    const currentWord = gameData.currentWord.toLowerCase();

    // Validate the word
    if (submittedWord.length < 2) {
      return Response.json({ success: false, error: "Word must be at least 2 letters long" });
    }

    if (submittedWord[0] !== currentWord[currentWord.length - 1]) {
      return Response.json({ 
        success: false, 
        error: `Word must start with '${currentWord[currentWord.length - 1].toUpperCase()}'` 
      });
    }

    if (gameData.usedWords.has(submittedWord)) {
      return Response.json({ success: false, error: "Word already used" });
    }

    // Basic English word validation (simple check)
    if (!/^[a-z]+$/.test(submittedWord)) {
      return Response.json({ success: false, error: "Word must contain only letters" });
    }

    // Accept the word
    const player = gameData.players[userId];
    player.score += submittedWord.length; // Score based on word length
    player.wordsSubmitted.push(submittedWord);
    
    gameData.wordChain.push(submittedWord);
    gameData.usedWords.add(submittedWord);
    gameData.currentWord = submittedWord;
    gameData.round++;

    // Check if game should end
    if (gameData.round > gameData.totalRounds) {
      // Game over, determine winner
      let highestScore = 0;
      let winnerId = null;

      for (const playerId of gameData.playerOrder) {
        const playerScore = gameData.players[playerId].score;
        if (playerScore > highestScore) {
          highestScore = playerScore;
          winnerId = playerId;
        }
      }

      gameData.winner = winnerId;
      gameData.gameState = 'finished';
    } else {
      // Next player's turn
      gameData.currentPlayerIndex = (gameData.currentPlayerIndex + 1) % gameData.playerOrder.length;
      gameData.currentPlayerId = gameData.playerOrder[gameData.currentPlayerIndex];
      gameData.timeLeft = 30;
      gameData.roundStartTime = Date.now();
    }

    // Convert Set to Array for JSON storage
    const gameDataToStore = {
      ...gameData,
      usedWords: Array.from(gameData.usedWords)
    };

    // Update game session
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(gameDataToStore)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({ 
      success: true, 
      accepted: true,
      score: submittedWord.length,
      totalScore: player.score,
      winner: gameData.winner
    });
  } catch (error) {
    console.error("Error submitting word:", error);
    return Response.json({ 
      success: false, 
      error: "Failed to submit word" 
    });
  }
}