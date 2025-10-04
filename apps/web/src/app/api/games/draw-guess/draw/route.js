import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { sessionId, userId, drawingData } = await request.json();

    if (!sessionId || !userId || !drawingData) {
      return Response.json(
        { success: false, error: 'Session ID, user ID, and drawing data are required' },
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

    const roundData = gameSession.round_data;
    
    // Check if user is the current drawer
    if (roundData.drawer_user_id !== userId) {
      return Response.json(
        { success: false, error: 'Only the current drawer can submit drawing data' },
        { status: 400 }
      );
    }

    // Check if we're in drawing phase
    if (roundData.phase !== 'drawing') {
      return Response.json(
        { success: false, error: 'Not currently in drawing phase' },
        { status: 400 }
      );
    }

    // Update drawing data
    const updatedRoundData = {
      ...roundData,
      drawing_data: drawingData
    };

    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(updatedRoundData)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({
      success: true,
      message: 'Drawing data updated'
    });

  } catch (error) {
    console.error('Error updating drawing:', error);
    return Response.json(
      { success: false, error: 'Failed to update drawing' },
      { status: 500 }
    );
  }
}