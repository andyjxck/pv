import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { sessionId, userId, choice } = await request.json();

    if (!sessionId || !userId || !choice) {
      return Response.json({ success: false, error: "Missing required parameters" });
    }

    if (!['rock', 'paper', 'scissors'].includes(choice)) {
      return Response.json({ success: false, error: "Invalid choice" });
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

    if (gameData.gameState !== 'playing') {
      return Response.json({ success: false, error: "Not in playing phase" });
    }

    // Find the user's matchup
    const userMatchup = gameData.currentMatchups.find(matchup => 
      matchup.player1 === userId || matchup.player2 === userId
    );

    if (!userMatchup) {
      return Response.json({ success: false, error: "Player not in current round" });
    }

    if (userMatchup.choices[userId]) {
      return Response.json({ success: false, error: "Choice already made" });
    }

    // Record the choice
    userMatchup.choices[userId] = choice;
    gameData.players[userId].currentChoice = choice;

    // Check if all active players have made their choices
    const allChoicesMade = gameData.currentMatchups.every(matchup => {
      if (matchup.player2 === null) return true; // Bye matchup
      return matchup.choices[matchup.player1] && matchup.choices[matchup.player2];
    });

    if (allChoicesMade) {
      // Resolve all matchups
      gameData.roundResults = [];
      const winners = [];

      for (const matchup of gameData.currentMatchups) {
        if (matchup.player2 === null) {
          // Bye - player automatically advances
          winners.push(matchup.player1);
          gameData.roundResults.push({
            ...matchup,
            result: 'bye'
          });
        } else {
          const choice1 = matchup.choices[matchup.player1];
          const choice2 = matchup.choices[matchup.player2];
          const winner = determineWinner(choice1, choice2);
          
          let winnerId;
          if (winner === 'tie') {
            // For simplicity in tournament, we'll randomly pick a winner in case of tie
            winnerId = Math.random() < 0.5 ? matchup.player1 : matchup.player2;
          } else if (winner === 'player1') {
            winnerId = matchup.player1;
          } else {
            winnerId = matchup.player2;
          }

          matchup.winner = winnerId;
          winners.push(winnerId);
          
          // Update player stats
          gameData.players[winnerId].wins++;
          const loserId = winnerId === matchup.player1 ? matchup.player2 : matchup.player1;
          gameData.players[loserId].losses++;
          gameData.players[loserId].isActive = false;
          gameData.eliminatedPlayers.push(loserId);

          gameData.roundResults.push({
            ...matchup,
            result: winner === 'tie' ? 'tiebreaker' : winner
          });
        }
      }

      // Remove eliminated players from active list
      gameData.activePlayers = winners;

      // Check if tournament is over
      if (gameData.activePlayers.length === 1) {
        gameData.winner = gameData.activePlayers[0];
        gameData.gameState = 'finished';
      } else {
        // Prepare next round
        gameData.currentRound++;
        gameData.gameState = 'results';
        // Will transition to next round after showing results
      }

      // Clear choices for next round
      Object.values(gameData.players).forEach(player => {
        player.currentChoice = null;
      });
    }

    // Update game session
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(gameData)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({ 
      success: true,
      allChoicesMade,
      winner: gameData.winner
    });
  } catch (error) {
    console.error("Error making RPS choice:", error);
    return Response.json({ 
      success: false, 
      error: "Failed to make choice" 
    });
  }
}

function determineWinner(choice1, choice2) {
  if (choice1 === choice2) return 'tie';
  
  if (
    (choice1 === 'rock' && choice2 === 'scissors') ||
    (choice1 === 'paper' && choice2 === 'rock') ||
    (choice1 === 'scissors' && choice2 === 'paper')
  ) {
    return 'player1';
  }
  
  return 'player2';
}