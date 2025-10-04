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
  "A chicken playing guitar"
];

export async function POST(request) {
  try {
    const { sessionId, action } = await request.json();

    if (!sessionId || !action) {
      return Response.json(
        { success: false, error: 'Session ID and action are required' },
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

    // Get party members for drawer selection
    const members = await sql`
      SELECT pm.user_id, u.display_name, u.avatar_color
      FROM party_members pm
      JOIN users u ON pm.user_id = u.user_id
      WHERE pm.party_id = ${gameSession.party_id}
      ORDER BY pm.joined_at
    `;

    const roundData = gameSession.round_data;
    let updatedRoundData;

    if (action === 'start_guessing') {
      // Transition from drawing to guessing phase
      if (roundData.phase !== 'drawing') {
        return Response.json(
          { success: false, error: 'Can only start guessing from drawing phase' },
          { status: 400 }
        );
      }

      updatedRoundData = {
        ...roundData,
        phase: 'guessing',
        guessing_start_time: Date.now(),
        guesses: {},
        correct_guesses: []
      };

    } else if (action === 'show_results') {
      // Transition from guessing to results phase
      if (roundData.phase !== 'guessing') {
        return Response.json(
          { success: false, error: 'Can only show results from guessing phase' },
          { status: 400 }
        );
      }

      // Calculate final results
      const allGuesses = Object.values(roundData.guesses).flat();
      const correctGuessCount = roundData.correct_guesses.length;
      const totalGuessers = members.length - 1; // Exclude drawer

      updatedRoundData = {
        ...roundData,
        phase: 'results',
        results: {
          prompt: roundData.prompt,
          drawer_user_id: roundData.drawer_user_id,
          correct_guesses: roundData.correct_guesses,
          total_guesses: allGuesses.length,
          success_rate: totalGuessers > 0 ? (correctGuessCount / totalGuessers) : 0
        }
      };

    } else if (action === 'next_round') {
      // Start next round or end game
      if (roundData.phase !== 'results') {
        return Response.json(
          { success: false, error: 'Can only advance to next round from results phase' },
          { status: 400 }
        );
      }

      if (gameSession.current_round >= gameSession.total_rounds) {
        // Game is complete
        await sql`
          UPDATE game_sessions 
          SET status = 'completed'
          WHERE session_id = ${sessionId}
        `;

        await sql`
          UPDATE parties 
          SET current_game = NULL, status = 'waiting'
          WHERE party_id = ${gameSession.party_id}
        `;

        return Response.json({
          success: true,
          gameComplete: true,
          finalScores: gameSession.scores
        });
      }

      // Start next round
      const nextRound = gameSession.current_round + 1;
      
      // Select new drawer (rotate through players)
      const currentDrawerIndex = members.findIndex(m => m.user_id === roundData.drawer_user_id);
      const nextDrawerIndex = (currentDrawerIndex + 1) % members.length;
      const nextDrawer = members[nextDrawerIndex];
      
      // Select new prompt
      const newPrompt = DRAWING_PROMPTS[Math.floor(Math.random() * DRAWING_PROMPTS.length)];

      updatedRoundData = {
        phase: 'drawing',
        drawer_user_id: nextDrawer.user_id,
        prompt: newPrompt,
        drawing_data: [],
        guesses: {},
        correct_guesses: [],
        round_start_time: Date.now(),
        drawing_time_limit: 90000,
        guessing_time_limit: 60000
      };

      await sql`
        UPDATE game_sessions 
        SET current_round = ${nextRound}, round_data = ${JSON.stringify(updatedRoundData)}
        WHERE session_id = ${sessionId}
      `;

      return Response.json({
        success: true,
        newRound: nextRound,
        newDrawer: nextDrawer,
        newPrompt: newPrompt
      });

    } else {
      return Response.json(
        { success: false, error: 'Invalid action' },
        { status: 400 }
      );
    }

    // Update the game session
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(updatedRoundData)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({
      success: true,
      updatedPhase: updatedRoundData.phase
    });

  } catch (error) {
    console.error('Error advancing game phase:', error);
    return Response.json(
      { success: false, error: 'Failed to advance game phase' },
      { status: 500 }
    );
  }
}