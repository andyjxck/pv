import sql from "@/app/api/utils/sql";

const DRAWING_PROMPTS = [
  "A cat wearing sunglasses",
  "A pizza delivery on Mars",
  "A superhero doing laundry",
  "A dinosaur at a coffee shop",
  "A robot walking a dog",
  "An elephant on a skateboard",
  "A pirate cooking dinner",
  "A unicorn at the beach",
  "A penguin driving a car",
  "A dragon reading a book",
  "A wizard making breakfast",
  "A mermaid at a gas station",
  "A cowboy in space",
  "A vampire at the dentist",
  "A ghost playing soccer",
  "A ninja eating ice cream",
  "A monkey using a computer",
  "A bear riding a bicycle",
  "A fish wearing a hat",
  "A chicken playing guitar",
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

    // Get party members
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
          error: "Need at least 1 player to start Draw & Guess (testing mode)",
        },
        { status: 400 },
      );
    }

    // Select random prompt and drawer
    const prompt =
      DRAWING_PROMPTS[Math.floor(Math.random() * DRAWING_PROMPTS.length)];
    const drawer = members[Math.floor(Math.random() * members.length)];

    // Create game session
    const [gameSession] = await sql`
      INSERT INTO game_sessions (party_id, game_type, status, current_round, total_rounds, round_data, scores)
      VALUES (
        ${partyId}, 
        'draw-guess',
        'active',
        1,
        3,
        ${JSON.stringify({
          phase: "drawing",
          drawer_user_id: drawer.user_id,
          prompt: prompt,
          drawing_data: [],
          guesses: {},
          correct_guesses: [],
          round_start_time: Date.now(),
          drawing_time_limit: 90000, // 90 seconds to draw
          guessing_time_limit: 60000, // 60 seconds to guess
        })},
        ${JSON.stringify({})}
      )
      RETURNING session_id
    `;

    // Update party status
    await sql`
      UPDATE parties 
      SET current_game = 'draw-guess', status = 'playing'
      WHERE party_id = ${partyId}
    `;

    return Response.json({
      success: true,
      gameSession: {
        session_id: gameSession.session_id,
        game_type: "draw-guess",
        current_round: 1,
        total_rounds: 3,
        round_data: {
          phase: "drawing",
          drawer_user_id: drawer.user_id,
          prompt: prompt,
          drawing_data: [],
          guesses: {},
          correct_guesses: [],
          round_start_time: Date.now(),
          drawing_time_limit: 90000,
          guessing_time_limit: 60000,
        },
      },
      members: members,
    });
  } catch (error) {
    console.error("Error starting Draw & Guess game:", error);
    return Response.json(
      { success: false, error: "Failed to start game" },
      { status: 500 },
    );
  }
}
