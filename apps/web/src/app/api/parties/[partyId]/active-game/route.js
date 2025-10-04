import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const { partyId } = params;
    
    if (!partyId) {
      return Response.json(
        { success: false, error: 'Party ID is required' },
        { status: 400 }
      );
    }
    
    // Get active game session for this party
    const gameSession = await sql`
      SELECT session_id, game_type, status, current_round, 
             total_rounds, round_data, scores, created_at
      FROM game_sessions 
      WHERE party_id = ${partyId} AND status = 'active'
      ORDER BY created_at DESC
      LIMIT 1
    `;
    
    if (gameSession.length === 0) {
      return Response.json(
        { success: false, error: 'No active game session found' },
        { status: 404 }
      );
    }
    
    return Response.json({
      success: true,
      sessionId: gameSession[0].session_id,
      gameSession: gameSession[0]
    });
  } catch (error) {
    console.error('Error getting active game session:', error);
    return Response.json(
      { success: false, error: 'Failed to get active game session' },
      { status: 500 }
    );
  }
}