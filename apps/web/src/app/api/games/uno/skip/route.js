import sql from "@/app/api/utils/sql";

function getNextPlayer(currentPlayer, direction, totalPlayers) {
  if (direction === 1) {
    return (currentPlayer + 1) % totalPlayers;
  } else {
    return (currentPlayer - 1 + totalPlayers) % totalPlayers;
  }
}

export async function POST(request) {
  try {
    const { sessionId, userId } = await request.json();

    if (!sessionId || !userId) {
      return Response.json(
        { success: false, error: 'Session ID and user ID are required' },
        { status: 400 }
      );
    }

    // Get current game session
    const [gameSession] = await sql`
      SELECT * FROM game_sessions WHERE session_id = ${sessionId}
    `;

    if (!gameSession) {
      return Response.json(
        { success: false, error: 'Game session not found' },
        { status: 404 }
      );
    }

    // Get party members
    const members = await sql`
      SELECT pm.user_id, u.display_name, u.avatar_color, u.avatar_emoji
      FROM party_members pm
      JOIN users u ON pm.user_id = u.user_id
      WHERE pm.party_id = ${gameSession.party_id}
      ORDER BY pm.joined_at
    `;

    const roundData = gameSession.round_data;
    
    // Check if it's the player's turn
    const currentPlayerId = roundData.players[roundData.current_player];
    if (currentPlayerId !== userId) {
      return Response.json(
        { success: false, error: 'Not your turn' },
        { status: 400 }
      );
    }

    // Check if player drew a card (can only skip after drawing)
    if (!roundData.drawn_card) {
      return Response.json(
        { success: false, error: 'Must draw a card before skipping turn' },
        { status: 400 }
      );
    }

    // Move to next player
    const nextPlayer = getNextPlayer(roundData.current_player, roundData.direction, roundData.players.length);
    
    const updatedRoundData = {
      ...roundData,
      current_player: nextPlayer,
      drawn_card: null, // Clear drawn card
      last_action: `${members.find(m => m.user_id === userId).display_name} skipped their turn.`,
      turn_start_time: Date.now(),
    };

    // Save updated game state
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(updatedRoundData)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({
      success: true,
      message: 'Turn skipped successfully',
      gameState: updatedRoundData
    });

  } catch (error) {
    console.error('Error skipping turn:', error);
    return Response.json(
      { success: false, error: 'Failed to skip turn' },
      { status: 500 }
    );
  }
}