import sql from "@/app/api/utils/sql";

// Uno card constants
const COLORS = ['red', 'blue', 'green', 'yellow'];
const NUMBERS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ACTION_CARDS = ['skip', 'reverse', 'draw_two'];
const WILD_CARDS = ['wild', 'wild_draw_four'];

function createUnoDeck() {
  const deck = [];
  
  // Add number cards (2 of each except 0)
  COLORS.forEach(color => {
    deck.push({ color, type: 'number', value: 0, id: `${color}_0` });
    NUMBERS.slice(1).forEach(number => {
      deck.push({ color, type: 'number', value: number, id: `${color}_${number}_1` });
      deck.push({ color, type: 'number', value: number, id: `${color}_${number}_2` });
    });
  });

  // Add action cards (2 of each per color)
  COLORS.forEach(color => {
    ACTION_CARDS.forEach(action => {
      deck.push({ color, type: 'action', value: action, id: `${color}_${action}_1` });
      deck.push({ color, type: 'action', value: action, id: `${color}_${action}_2` });
    });
  });

  // Add wild cards (4 of each)
  WILD_CARDS.forEach(wild => {
    for (let i = 1; i <= 4; i++) {
      deck.push({ color: null, type: 'wild', value: wild, id: `${wild}_${i}` });
    }
  });

  return shuffleDeck(deck);
}

function shuffleDeck(deck) {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function dealCards(deck, players, handSize = 7) {
  const hands = {};
  players.forEach(player => {
    hands[player.user_id] = [];
  });

  for (let i = 0; i < handSize; i++) {
    players.forEach(player => {
      if (deck.length > 0) {
        hands[player.user_id].push(deck.pop());
      }
    });
  }

  return { hands, remainingDeck: deck };
}

export async function POST(request) {
  try {
    const { partyId } = await request.json();

    if (!partyId) {
      return Response.json(
        { success: false, error: "Party ID is required" },
        { status: 400 },
      );
    }

    // Get party members
    const members = await sql`
      SELECT pm.user_id, u.display_name, u.avatar_color, u.avatar_emoji
      FROM party_members pm
      JOIN users u ON pm.user_id = u.user_id
      WHERE pm.party_id = ${partyId}
      ORDER BY pm.joined_at
    `;

    if (members.length < 2) {
      return Response.json(
        {
          success: false,
          error: "Need at least 2 players to start Uno",
        },
        { status: 400 },
      );
    }

    if (members.length > 8) {
      return Response.json(
        {
          success: false,
          error: "Maximum 8 players allowed for Uno",
        },
        { status: 400 },
      );
    }

    // Create and shuffle deck
    const deck = createUnoDeck();
    const { hands, remainingDeck } = dealCards(deck, members);

    // Get starting card (can't be a wild card)
    let topCard;
    do {
      topCard = remainingDeck.pop();
    } while (topCard.type === 'wild');

    // Determine starting player and direction
    const currentPlayer = 0; // First player starts
    const direction = 1; // 1 = clockwise, -1 = counterclockwise

    // Create game session
    const [gameSession] = await sql`
      INSERT INTO game_sessions (party_id, game_type, status, current_round, total_rounds, round_data, scores)
      VALUES (
        ${partyId}, 
        'uno',
        'active',
        1,
        1,
        ${JSON.stringify({
          phase: "playing",
          players: members.map(m => m.user_id),
          hands: hands,
          deck: remainingDeck,
          discard_pile: [topCard],
          current_player: currentPlayer,
          direction: direction,
          drawn_card: null,
          wild_color: null,
          last_action: `Game started! ${members[currentPlayer].display_name}'s turn.`,
          game_start_time: Date.now(),
          turn_start_time: Date.now(),
          turn_timeout: 30000, // 30 seconds per turn
        })},
        ${JSON.stringify({})}
      )
      RETURNING session_id
    `;

    // Update party status
    await sql`
      UPDATE parties 
      SET current_game = 'uno', status = 'playing'
      WHERE party_id = ${partyId}
    `;

    return Response.json({
      success: true,
      gameSession: {
        session_id: gameSession.session_id,
        game_type: "uno",
        current_round: 1,
        total_rounds: 1,
        round_data: {
          phase: "playing",
          players: members.map(m => m.user_id),
          hands: hands,
          deck: remainingDeck,
          discard_pile: [topCard],
          current_player: currentPlayer,
          direction: direction,
          drawn_card: null,
          wild_color: null,
          last_action: `Game started! ${members[currentPlayer].display_name}'s turn.`,
          game_start_time: Date.now(),
          turn_start_time: Date.now(),
          turn_timeout: 30000,
        },
      },
      members: members,
    });
  } catch (error) {
    console.error("Error starting Uno game:", error);
    return Response.json(
      { success: false, error: "Failed to start game" },
      { status: 500 },
    );
  }
}