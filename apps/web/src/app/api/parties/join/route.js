import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { userId, joinCode } = await request.json();
    
    if (!userId || !joinCode) {
      return Response.json(
        { success: false, error: 'User ID and join code are required' },
        { status: 400 }
      );
    }
    
    // Verify user exists
    const user = await sql`SELECT user_id FROM users WHERE user_id = ${userId}`;
    if (user.length === 0) {
      return Response.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }
    
    // Check if user is already in an active party
    const existingParty = await sql`
      SELECT p.party_id 
      FROM parties p 
      JOIN party_members pm ON p.party_id = pm.party_id 
      WHERE pm.user_id = ${userId} AND p.status IN ('waiting', 'playing')
    `;
    
    if (existingParty.length > 0) {
      return Response.json(
        { success: false, error: 'You are already in an active party' },
        { status: 409 }
      );
    }
    
    // Find party with join code
    const parties = await sql`
      SELECT party_id, host_user_id, status 
      FROM parties 
      WHERE join_code = ${joinCode.toUpperCase()} AND status = 'waiting'
    `;
    
    if (parties.length === 0) {
      return Response.json(
        { success: false, error: 'Party not found or no longer accepting players' },
        { status: 404 }
      );
    }
    
    const party = parties[0];
    
    // Check if party is full (max 8 players)
    const memberCount = await sql`
      SELECT COUNT(*) as count 
      FROM party_members 
      WHERE party_id = ${party.party_id}
    `;
    
    if (memberCount[0].count >= 8) {
      return Response.json(
        { success: false, error: 'Party is full (maximum 8 players)' },
        { status: 409 }
      );
    }
    
    // Add user to party
    await sql`
      INSERT INTO party_members (party_id, user_id, is_host, is_ready) 
      VALUES (${party.party_id}, ${userId}, false, false)
    `;
    
    // Get updated party info with members
    const partyMembers = await sql`
      SELECT u.user_id, u.display_name, u.avatar_color, u.party_level, pm.is_host, pm.is_ready
      FROM party_members pm
      JOIN users u ON pm.user_id = u.user_id
      WHERE pm.party_id = ${party.party_id}
      ORDER BY pm.joined_at
    `;
    
    return Response.json({ 
      success: true, 
      party: {
        party_id: party.party_id,
        join_code: joinCode.toUpperCase(),
        status: party.status,
        members: partyMembers
      },
      message: 'Joined party successfully!' 
    });
  } catch (error) {
    console.error('Error joining party:', error);
    return Response.json(
      { success: false, error: 'Failed to join party' },
      { status: 500 }
    );
  }
}