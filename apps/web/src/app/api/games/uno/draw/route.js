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

    // Check if deck is empty
    if (roundData.deck.length === 0) {
      return Response.json(
        { success: false, error: 'Deck is empty' },
        { status: 400 }
      );
    }

    // Check if player already drew a card this turn
    if (roundData.drawn_card) {
      return Response.json(
        { success: false, error: 'Already drew a card this turn' },
        { status: 400 }
      );
    }

    // Draw a card
    const drawnCard = roundData.deck[roundData.deck.length - 1];
    const updatedDeck = roundData.deck.slice(0, -1);
    const updatedHand = [...roundData.hands[userId], drawnCard];

    const updatedRoundData = {
      ...roundData,
      hands: {
        ...roundData.hands,
        [userId]: updatedHand
      },
      deck: updatedDeck,
      drawn_card: drawnCard,
      last_action: `${members.find(m => m.user_id === userId).display_name} drew a card.`,
    };

    // Save updated game state
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(updatedRoundData)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({
      success: true,
      message: 'Card drawn successfully',
      drawnCard: drawnCard,
      gameState: updatedRoundData
    });

  } catch (error) {
    console.error('Error drawing card:', error);
    return Response.json(
      { success: false, error: 'Failed to draw card' },
      { status: 500 }
    );
  }
}