import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { sessionId } = await request.json();
    
    if (!sessionId) {
      return Response.json(
        { success: false, error: 'Session ID is required' },
        { status: 400 }
      );
    }
    
    // Get current game session
    const gameSession = await sql`
      SELECT session_id, round_data
      FROM game_sessions 
      WHERE session_id = ${sessionId} AND status = 'active'
    `;
    
    if (gameSession.length === 0) {
      return Response.json(
        { success: false, error: 'Game session not found or inactive' },
        { status: 404 }
      );
    }
    
    const roundData = gameSession[0].round_data;
    
    // Check if we're in the debating phase
    if (roundData.phase !== 'debating') {
      return Response.json(
        { success: false, error: 'Not in debating phase' },
        { status: 400 }
      );
    }
    
    // Move to voting phase
    roundData.phase = 'voting';
    roundData.voting_start_time = Date.now();
    
    // Update game session
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(roundData)}
      WHERE session_id = ${sessionId}
    `;
    
    return Response.json({
      success: true,
      roundData,
      message: 'Voting phase started!'
    });
  } catch (error) {
    console.error('Error starting voting:', error);
    return Response.json(
      { success: false, error: 'Failed to start voting' },
      { status: 500 }
    );
  }
}