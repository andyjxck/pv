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

    if (membersResult.length < 3) {
      return Response.json({
        success: false,
        error: "Story Builder requires at least 3 players",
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
        sentencesAdded: 0,
        hasSubmitted: false,
      };
      playerOrder.push(member.user_id);
    });

    // Story prompts to start with
    const storyPrompts = [
      "It was a dark and stormy night when suddenly...",
      "The detective walked into the mysterious mansion and discovered...",
      "On her 18th birthday, Sarah found a letter under her pillow that said...",
      "The spaceship landed in the middle of the park, and out stepped...",
      "When the old clock struck midnight, the most unusual thing happened...",
      "Deep in the forest, the hikers stumbled upon a hidden door that led to...",
      "The robot butler served breakfast as usual, but today something was different...",
      "As the magician pulled the rabbit from his hat, everyone gasped because...",
      "The time traveler arrived in the year 2050 and couldn't believe...",
      "In the abandoned library, the book began to glow and whispered...",
    ];

    const startingSentence =
      storyPrompts[Math.floor(Math.random() * storyPrompts.length)];

    const gameData = {
      players,
      playerOrder,
      currentPlayerIndex: 0,
      currentPlayerId: playerOrder[0],
      round: 1,
      maxRounds: playerOrder.length * 2, // Each player gets 2 turns
      story: [startingSentence],
      gameState: "active",
      timeLeft: 45,
      roundStartTime: Date.now(),
      finalStory: null,
    };

    // Create game session
    const gameSession = await sql`
      INSERT INTO game_sessions (party_id, game_type, round_data, status)
      VALUES (${partyId}, 'story-builder', ${JSON.stringify(gameData)}, 'active')
      RETURNING session_id, round_data
    `;

    // Update party status
    await sql`
      UPDATE parties 
      SET status = 'playing', current_game = 'story-builder'
      WHERE party_id = ${partyId}
    `;

    return Response.json({
      success: true,
      gameSession: gameSession[0],
    });
  } catch (error) {
    console.error("Error starting Story Builder:", error);
    return Response.json({
      success: false,
      error: "Failed to start game",
    });
  }
}
