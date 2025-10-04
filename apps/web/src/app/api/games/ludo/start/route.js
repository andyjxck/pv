import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { partyId } = await request.json();

    if (!partyId) {
      return Response.json({ success: false, error: "Party ID is required" });
    }

    // Get party members
    const membersResult = await sql`
      SELECT pm.user_id, u.display_name, u.avatar_color, u.avatar_emoji, pm.is_bot
      FROM party_members pm
      JOIN users u ON pm.user_id = u.user_id
      WHERE pm.party_id = ${partyId}
      ORDER BY pm.joined_at
    `;

    if (membersResult.length < 2 || membersResult.length > 4) {
      return Response.json({
        success: false,
        error: "Ludo requires 2-4 players",
      });
    }

    // Initialize Ludo board state
    const colors = ["red", "blue", "green", "yellow"];
    const players = {};
    const playerOrder = [];

    membersResult.forEach((member, index) => {
      const playerColor = colors[index];
      players[member.user_id] = {
        user_id: member.user_id,
        display_name: member.display_name,
        avatar_color: member.avatar_color,
        avatar_emoji: member.avatar_emoji,
        color: playerColor,
        is_bot: member.is_bot,
        pieces: [
          { id: 0, position: "home", isInPlay: false, isHome: false },
          { id: 1, position: "home", isInPlay: false, isHome: false },
          { id: 2, position: "home", isInPlay: false, isHome: false },
          { id: 3, position: "home", isInPlay: false, isHome: false },
        ],
        hasWon: false,
      };
      playerOrder.push(member.user_id);
    });

    const gameData = {
      players,
      playerOrder,
      currentPlayerIndex: 0,
      currentPlayerId: playerOrder[0],
      diceValue: null,
      gameState: "waiting_for_roll",
      winner: null,
      moveOptions: [],
      lastMove: null,
    };

    // Create game session
    const gameSession = await sql`
      INSERT INTO game_sessions (party_id, game_type, round_data, status)
      VALUES (${partyId}, 'ludo', ${JSON.stringify(gameData)}, 'active')
      RETURNING session_id, round_data
    `;

    // Update party status
    await sql`
      UPDATE parties 
      SET status = 'playing', current_game = 'ludo'
      WHERE party_id = ${partyId}
    `;

    return Response.json({
      success: true,
      gameSession: gameSession[0],
    });
  } catch (error) {
    console.error("Error starting Ludo game:", error);
    return Response.json({
      success: false,
      error: "Failed to start game",
    });
  }
}
