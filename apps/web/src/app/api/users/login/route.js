import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { userId, pin } = await request.json();
    
    if (!userId || !pin) {
      return Response.json(
        { success: false, error: 'User ID and PIN are required' },
        { status: 400 }
      );
    }
    
    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      return Response.json(
        { success: false, error: 'PIN must be exactly 4 digits' },
        { status: 400 }
      );
    }
    
    // Hash the PIN to compare
    const pinHash = Buffer.from(pin).toString('base64');
    
    // Find user with matching ID and PIN
    const users = await sql`
      SELECT user_id, display_name, party_level, total_wins, total_points, avatar_color, created_at
      FROM users 
      WHERE user_id = ${userId} AND pin_hash = ${pinHash}
    `;
    
    if (users.length === 0) {
      return Response.json(
        { success: false, error: 'Invalid User ID or PIN' },
        { status: 401 }
      );
    }
    
    const user = users[0];
    
    return Response.json({ 
      success: true, 
      user,
      message: 'Login successful!' 
    });
  } catch (error) {
    console.error('Error logging in user:', error);
    return Response.json(
      { success: false, error: 'Failed to login' },
      { status: 500 }
    );
  }
}