import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { sessionId, userId } = await request.json();

    if (!sessionId || !userId) {
      return Response.json({ success: false, error: "Session ID and User ID are required" });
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

    if (gameData.gameState !== 'waiting_for_roll') {
      return Response.json({ success: false, error: "Cannot roll dice now" });
    }

    // Roll dice (1-6)
    const diceValue = Math.floor(Math.random() * 6) + 1;
    gameData.diceValue = diceValue;

    // Calculate possible moves
    const player = gameData.players[userId];
    const moveOptions = [];

    player.pieces.forEach((piece, index) => {
      if (piece.isHome) return; // Can't move pieces that are already home

      if (!piece.isInPlay) {
        // Piece is in starting area
        if (diceValue === 6) {
          moveOptions.push({
            pieceIndex: index,
            fromPosition: 'home',
            toPosition: getStartPosition(player.color),
            type: 'enter'
          });
        }
      } else {
        // Piece is on the board
        const newPosition = calculateNewPosition(piece.position, diceValue, player.color);
        if (newPosition !== null) {
          moveOptions.push({
            pieceIndex: index,
            fromPosition: piece.position,
            toPosition: newPosition,
            type: 'move'
          });
        }
      }
    });

    gameData.moveOptions = moveOptions;

    if (moveOptions.length === 0) {
      // No valid moves, skip turn
      gameData.gameState = 'waiting_for_roll';
      gameData.currentPlayerIndex = (gameData.currentPlayerIndex + 1) % gameData.playerOrder.length;
      gameData.currentPlayerId = gameData.playerOrder[gameData.currentPlayerIndex];
      gameData.diceValue = null;
    } else {
      gameData.gameState = 'waiting_for_move';
    }

    // Update game session
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(gameData)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({ success: true, diceValue, moveOptions });
  } catch (error) {
    console.error("Error rolling dice:", error);
    return Response.json({ 
      success: false, 
      error: "Failed to roll dice" 
    });
  }
}

function getStartPosition(color) {
  const startPositions = {
    red: 0,
    blue: 13,
    green: 26,
    yellow: 39
  };
  return startPositions[color];
}

function calculateNewPosition(currentPos, diceValue, playerColor) {
  if (typeof currentPos === 'string' && currentPos.startsWith('home_')) {
    // Piece is in home stretch
    const homeIndex = parseInt(currentPos.split('_')[1]);
    const newHomeIndex = homeIndex + diceValue;
    
    if (newHomeIndex === 6) {
      return 'finished'; // Piece reaches finish
    } else if (newHomeIndex < 6) {
      return `home_${newHomeIndex}`;
    } else {
      return null; // Can't overshoot finish
    }
  }

  // Regular board movement
  let newPos = (currentPos + diceValue) % 52;
  
  // Check if entering home stretch
  const homeEntries = {
    red: 51,
    blue: 12,
    green: 25,
    yellow: 38
  };
  
  const homeEntry = homeEntries[playerColor];
  if (currentPos < homeEntry && newPos >= homeEntry) {
    // Entering home stretch
    const stepsIntoHome = newPos - homeEntry;
    if (stepsIntoHome <= 5) {
      return `home_${stepsIntoHome}`;
    } else {
      return null; // Can't overshoot home
    }
  }
  
  return newPos;
}