import sql from "@/app/api/utils/sql";

function canPlayCard(card, topCard, wildColor) {
  if (!card || !topCard) return false;

  // Wild cards can always be played
  if (card.type === 'wild') return true;

  // If there's a wild color set, match that
  if (wildColor) {
    return card.color === wildColor;
  }

  // Match color or value
  return card.color === topCard.color || 
         (card.type === 'number' && topCard.type === 'number' && card.value === topCard.value) ||
         (card.type === 'action' && topCard.type === 'action' && card.value === topCard.value);
}

function getNextPlayer(currentPlayer, direction, totalPlayers) {
  if (direction === 1) {
    return (currentPlayer + 1) % totalPlayers;
  } else {
    return (currentPlayer - 1 + totalPlayers) % totalPlayers;
  }
}

function executeCardAction(card, gameState, members, selectedColor = null) {
  let { current_player, direction, players, hands, deck, discard_pile, wild_color } = gameState;
  let lastAction = '';
  let skipNext = false;
  let drawCards = 0;

  switch (card.value) {
    case 'skip':
      skipNext = true;
      lastAction = `${members[current_player].display_name} played Skip! Next player skipped.`;
      break;
    
    case 'reverse':
      direction *= -1;
      lastAction = `${members[current_player].display_name} played Reverse! Direction changed.`;
      break;
    
    case 'draw_two':
      drawCards = 2;
      lastAction = `${members[current_player].display_name} played Draw Two! Next player draws 2 cards.`;
      break;
    
    case 'wild':
      wild_color = selectedColor;
      lastAction = `${members[current_player].display_name} played Wild! Color is now ${selectedColor}.`;
      break;
    
    case 'wild_draw_four':
      wild_color = selectedColor;
      drawCards = 4;
      lastAction = `${members[current_player].display_name} played Wild Draw Four! Color is now ${selectedColor}. Next player draws 4 cards.`;
      break;
    
    default:
      if (card.type === 'number') {
        lastAction = `${members[current_player].display_name} played ${card.color} ${card.value}.`;
      } else {
        lastAction = `${members[current_player].display_name} played ${card.color} ${card.value}.`;
      }
      wild_color = null; // Clear wild color for regular cards
  }

  // Move to next player
  let nextPlayer = getNextPlayer(current_player, direction, players.length);
  
  // Handle skip
  if (skipNext) {
    nextPlayer = getNextPlayer(nextPlayer, direction, players.length);
  }

  // Handle draw cards
  if (drawCards > 0) {
    const targetPlayer = nextPlayer;
    for (let i = 0; i < drawCards && deck.length > 0; i++) {
      hands[players[targetPlayer]].push(deck.pop());
    }
    // Skip the player who drew cards
    nextPlayer = getNextPlayer(nextPlayer, direction, players.length);
  }

  return {
    ...gameState,
    current_player: nextPlayer,
    direction,
    hands,
    deck,
    wild_color,
    last_action: lastAction,
    turn_start_time: Date.now(),
  };
}

export async function POST(request) {
  try {
    const { sessionId, userId, cardId, selectedColor } = await request.json();

    if (!sessionId || !userId || !cardId) {
      return Response.json(
        { success: false, error: 'Session ID, user ID, and card ID are required' },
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

    // Find the card in player's hand
    const playerHand = roundData.hands[userId];
    const cardIndex = playerHand.findIndex(card => card.id === cardId);
    if (cardIndex === -1) {
      return Response.json(
        { success: false, error: 'Card not found in your hand' },
        { status: 400 }
      );
    }

    const card = playerHand[cardIndex];
    const topCard = roundData.discard_pile[roundData.discard_pile.length - 1];

    // Check if card can be played
    if (!canPlayCard(card, topCard, roundData.wild_color)) {
      return Response.json(
        { success: false, error: 'Cannot play this card' },
        { status: 400 }
      );
    }

    // Check if wild card color is selected when needed
    if (card.type === 'wild' && !selectedColor) {
      return Response.json(
        { success: false, error: 'Must select a color for wild cards' },
        { status: 400 }
      );
    }

    // Remove card from player's hand
    const updatedHand = [...playerHand];
    updatedHand.splice(cardIndex, 1);
    
    // Add card to discard pile
    const updatedDiscardPile = [...roundData.discard_pile, card];

    // Update game state
    let updatedRoundData = {
      ...roundData,
      hands: {
        ...roundData.hands,
        [userId]: updatedHand
      },
      discard_pile: updatedDiscardPile,
      drawn_card: null, // Clear any drawn card
    };

    // Execute card action and get next player
    updatedRoundData = executeCardAction(card, updatedRoundData, members, selectedColor);

    // Check for win condition
    if (updatedHand.length === 0) {
      updatedRoundData.phase = 'finished';
      updatedRoundData.winner = userId;
      updatedRoundData.last_action = `${members.find(m => m.user_id === userId).display_name} wins!`;
    }

    // Save updated game state
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(updatedRoundData)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({
      success: true,
      message: 'Card played successfully',
      gameState: updatedRoundData
    });

  } catch (error) {
    console.error('Error playing card:', error);
    return Response.json(
      { success: false, error: 'Failed to play card' },
      { status: 500 }
    );
  }
}