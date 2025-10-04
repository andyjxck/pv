import sql from "@/app/api/utils/sql";

const lieDetectorQuestions = [
  "If you could have any superpower for a day, what would it be?",
  "What's the most embarrassing thing that happened to you in school?",
  "If you were stranded on a desert island, what three items would you want?",
  "What's your biggest fear?",
  "If you could meet any celebrity, who would it be and why?",
  "What's the weirdest food you've ever eaten?",
  "If you could time travel, which era would you visit?",
  "What's your most irrational pet peeve?",
  "If you had to eat the same meal every day for a year, what would it be?",
  "What's the most spontaneous thing you've ever done?",
  "If you could have dinner with any historical figure, who would it be?",
  "What's your guilty pleasure TV show or movie?",
  "If you could instantly become an expert in anything, what would it be?",
  "What's the strangest dream you remember having?",
  "If you could switch lives with anyone for a week, who would it be?",
];

export async function POST(request) {
  try {
    const { partyId } = await request.json();

    if (!partyId) {
      return Response.json(
        { success: false, error: "Party ID is required" },
        { status: 400 },
      );
    }

    // Get all party members
    const members = await sql`
      SELECT pm.user_id, u.display_name, u.avatar_color
      FROM party_members pm
      JOIN users u ON pm.user_id = u.user_id
      WHERE pm.party_id = ${partyId}
      ORDER BY pm.joined_at
    `;

    if (members.length < 1) {
      return Response.json(
        {
          success: false,
          error: "Need at least 1 player to start Lie Detector (testing mode)",
        },
        { status: 400 },
      );
    }

    // Skip ready check for testing mode
    // const readyCount = await sql`
    //   SELECT COUNT(*) as count FROM party_members
    //   WHERE party_id = ${partyId} AND is_ready = true
    // `;

    // if (readyCount[0].count !== members.length) {
    //   return Response.json(
    //     { success: false, error: 'All players must be ready to start the game' },
    //     { status: 400 }
    //   );
    // }

    // Pick a random question
    const randomQuestion =
      lieDetectorQuestions[
        Math.floor(Math.random() * lieDetectorQuestions.length)
      ];

    // Randomly select the liar
    const liarIndex = Math.floor(Math.random() * members.length);
    const liar = members[liarIndex];

    // Create game session
    const gameSession = await sql`
      INSERT INTO game_sessions (party_id, game_type, round_data, scores)
      VALUES (
        ${partyId}, 
        'lie-detector',
        ${JSON.stringify({
          question: randomQuestion,
          liar_user_id: liar.user_id,
          phase: "answering", // answering -> debating -> voting -> results
          answers: {},
          votes: {},
          round_start_time: Date.now(),
        })},
        ${JSON.stringify({})}
      )
      RETURNING session_id, round_data
    `;

    // Update party status
    await sql`
      UPDATE parties 
      SET status = 'playing', current_game = 'lie-detector'
      WHERE party_id = ${partyId}
    `;

    return Response.json({
      success: true,
      gameSession: gameSession[0],
      message: "Lie Detector game started!",
    });
  } catch (error) {
    console.error("Error starting Lie Detector game:", error);
    return Response.json(
      { success: false, error: "Failed to start game" },
      { status: 500 },
    );
  }
}
