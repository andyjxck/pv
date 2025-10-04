import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { sessionId, userId, pieceIndex, toPosition } = await request.json();

    if (!sessionId || !userId || pieceIndex === undefined || !toPosition) {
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

    // Verify it's the player's turn
    if (gameData.currentPlayerId !== userId) {
      return Response.json({ success: false, error: "Not your turn" });
    }

    if (gameData.gameState !== 'waiting_for_move') {
      return Response.json({ success: false, error: "Cannot move now" });
    }

    // Validate the move
    const validMove = gameData.moveOptions.find(move => 
      move.pieceIndex === pieceIndex && move.toPosition === toPosition
    );

    if (!validMove) {
      return Response.json({ success: false, error: "Invalid move" });
    }

    // Execute the move
    const player = gameData.players[userId];
    const piece = player.pieces[pieceIndex];

    // Check for captures
    let capturedPiece = null;
    if (typeof toPosition === 'number') {
      // Check if another player's piece is on this position
      for (const playerId of gameData.playerOrder) {
        if (playerId === userId) continue;
        
        const otherPlayer = gameData.players[playerId];
        for (let i = 0; i < otherPlayer.pieces.length; i++) {
          const otherPiece = otherPlayer.pieces[i];
          if (otherPiece.position === toPosition && otherPiece.isInPlay) {
            // Capture the piece
            otherPiece.position = 'home';
            otherPiece.isInPlay = false;
            capturedPiece = {
              playerId,
              pieceIndex: i,
              playerName: otherPlayer.display_name
            };
            break;
          }
        }
      }
    }

    // Update piece position
    if (validMove.type === 'enter') {
      piece.isInPlay = true;
    }
    
    piece.position = toPosition;
    
    if (toPosition === 'finished') {
      piece.isHome = true;
      piece.isInPlay = false;
    }

    // Check for win condition
    const finishedPieces = player.pieces.filter(p => p.isHome).length;
    if (finishedPieces === 4) {
      player.hasWon = true;
      gameData.winner = userId;
      gameData.gameState = 'finished';
    }

    // Record the move
    gameData.lastMove = {
      playerId: userId,
      playerName: player.display_name,
      pieceIndex,
      fromPosition: validMove.fromPosition,
      toPosition,
      diceValue: gameData.diceValue,
      captured: capturedPiece,
      timestamp: Date.now()
    };

    // Determine next turn
    if (gameData.gameState !== 'finished') {
      // If rolled a 6 or captured a piece, player gets another turn
      if (gameData.diceValue === 6 || capturedPiece) {
        gameData.gameState = 'waiting_for_roll';
        // Same player continues
      } else {
        // Next player's turn
        gameData.currentPlayerIndex = (gameData.currentPlayerIndex + 1) % gameData.playerOrder.length;
        gameData.currentPlayerId = gameData.playerOrder[gameData.currentPlayerIndex];
        gameData.gameState = 'waiting_for_roll';
      }
      
      gameData.diceValue = null;
      gameData.moveOptions = [];
    }

    // Update game session
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(gameData)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({ 
      success: true, 
      captured: capturedPiece,
      winner: gameData.winner 
    });
  } catch (error) {
    console.error("Error making move:", error);
    return Response.json({ 
      success: false, 
      error: "Failed to make move" 
    });
  }
}