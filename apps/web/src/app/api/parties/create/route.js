import sql from "@/app/api/utils/sql";

function generateJoinCode() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 4; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

export async function POST(request) {
  try {
    const { hostUserId } = await request.json();
    
    if (!hostUserId) {
      return Response.json(
        { success: false, error: 'Host user ID is required' },
        { status: 400 }
      );
    }
    
    // Verify user exists
    const user = await sql`SELECT user_id FROM users WHERE user_id = ${hostUserId}`;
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
      WHERE pm.user_id = ${hostUserId} AND p.status = 'waiting'
    `;
    
    if (existingParty.length > 0) {
      return Response.json(
        { success: false, error: 'You are already in an active party' },
        { status: 409 }
      );
    }
    
    // Generate unique join code
    let joinCode;
    let attempts = 0;
    do {
      joinCode = generateJoinCode();
      attempts++;
      if (attempts > 10) {
        throw new Error('Could not generate unique join code');
      }
      const existing = await sql`SELECT party_id FROM parties WHERE join_code = ${joinCode} AND status = 'waiting'`;
      if (existing.length === 0) break;
    } while (true);
    
    // Create party
    const party = await sql`
      INSERT INTO parties (host_user_id, join_code) 
      VALUES (${hostUserId}, ${joinCode})
      RETURNING party_id, join_code, status, created_at
    `;
    
    // Add host as member
    await sql`
      INSERT INTO party_members (party_id, user_id, is_host, is_ready) 
      VALUES (${party[0].party_id}, ${hostUserId}, true, true)
    `;
    
    return Response.json({ 
      success: true, 
      party: party[0],
      message: 'Party created successfully!' 
    });
  } catch (error) {
    console.error('Error creating party:', error);
    return Response.json(
      { success: false, error: 'Failed to create party' },
      { status: 500 }
    );
  }
}