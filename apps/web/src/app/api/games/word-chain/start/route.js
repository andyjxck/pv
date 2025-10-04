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

    if (membersResult.length < 2) {
      return Response.json({
        success: false,
        error: "Word Chain requires at least 2 players",
      });
    }

    // Initialize game state
    const players = {};
    const playerOrder = [];

    membersResult.forEach((member) => {
      players[member.user_id] = {
        user_id: member.user_id,
        display_name: member.display_name,
        avatar_color: member.avatar_color,
        avatar_emoji: member.avatar_emoji,
        is_bot: member.is_bot,
        score: 0,
        wordsSubmitted: [],
      };
      playerOrder.push(member.user_id);
    });

    // Starting word
    const startingWords = [
      "apple",
      "house",
      "music",
      "ocean",
      "happy",
      "flower",
      "mountain",
      "rainbow",
      "castle",
      "forest",
    ];
    const startingWord =
      startingWords[Math.floor(Math.random() * startingWords.length)];

    const gameData = {
      players,
      playerOrder,
      currentPlayerIndex: 0,
      currentPlayerId: playerOrder[0],
      round: 1,
      totalRounds: 10,
      wordChain: [startingWord],
      usedWords: [startingWord.toLowerCase()],
      currentWord: startingWord,
      gameState: "active",
      timeLeft: 30,
      winner: null,
      roundStartTime: Date.now(),
    };

    // Create game session
    const gameSession = await sql`
      INSERT INTO game_sessions (party_id, game_type, round_data, status)
      VALUES (${partyId}, 'word-chain', ${JSON.stringify(gameData)}, 'active')
      RETURNING session_id, round_data
    `;

    // Update party status
    await sql`
      UPDATE parties 
      SET status = 'playing', current_game = 'word-chain'
      WHERE party_id = ${partyId}
    `;

    return Response.json({
      success: true,
      gameSession: gameSession[0],
    });
  } catch (error) {
    console.error("Error starting Word Chain game:", error);
    return Response.json({
      success: false,
      error: "Failed to start game",
    });
  }
}
