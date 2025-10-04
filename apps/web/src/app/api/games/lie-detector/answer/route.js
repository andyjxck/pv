import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { sessionId, userId, answer } = await request.json();
    
    if (!sessionId || !userId || !answer) {
      return Response.json(
        { success: false, error: 'Session ID, user ID, and answer are required' },
        { status: 400 }
      );
    }
    
    // Get current game session
    const gameSession = await sql`
      SELECT session_id, round_data, party_id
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
    
    // Check if we're in the answering phase
    if (roundData.phase !== 'answering') {
      return Response.json(
        { success: false, error: 'Not in answering phase' },
        { status: 400 }
      );
    }
    
    // Update answers
    roundData.answers[userId] = answer.trim();
    
    // Check if all players have answered
    const totalPlayers = await sql`
      SELECT COUNT(*) as count FROM party_members WHERE party_id = ${gameSession[0].party_id}
    `;
    
    const answersCount = Object.keys(roundData.answers).length;
    
    // If everyone has answered, move to debating phase
    if (answersCount === totalPlayers[0].count) {
      roundData.phase = 'debating';
      roundData.debate_start_time = Date.now();
    }
    
    // Update game session
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(roundData)}
      WHERE session_id = ${sessionId}
    `;
    
    return Response.json({
      success: true,
      roundData,
      message: answersCount === totalPlayers[0].count ? 'All answers submitted! Time to debate!' : 'Answer submitted successfully'
    });
  } catch (error) {
    console.error('Error submitting answer:', error);
    return Response.json(
      { success: false, error: 'Failed to submit answer' },
      { status: 500 }
    );
  }
}