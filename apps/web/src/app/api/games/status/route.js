import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    
    if (!sessionId) {
      return Response.json(
        { success: false, error: 'Session ID is required' },
        { status: 400 }
      );
    }
    
    // Get game session
    const gameSession = await sql`
      SELECT session_id, party_id, game_type, status, current_round, 
             total_rounds, round_data, scores, created_at
      FROM game_sessions 
      WHERE session_id = ${sessionId}
    `;
    
    if (gameSession.length === 0) {
      return Response.json(
        { success: false, error: 'Game session not found' },
        { status: 404 }
      );
    }
    
    // Get party members
    const members = await sql`
      SELECT pm.user_id, pm.is_ready, pm.is_host, pm.joined_at,
             u.display_name, u.avatar_color, u.party_level
      FROM party_members pm
      JOIN users u ON pm.user_id = u.user_id
      WHERE pm.party_id = ${gameSession[0].party_id}
      ORDER BY pm.joined_at
    `;
    
    return Response.json({
      success: true,
      gameSession: gameSession[0],
      members
    });
  } catch (error) {
    console.error('Error getting game status:', error);
    return Response.json(
      { success: false, error: 'Failed to get game status' },
      { status: 500 }
    );
  }
}