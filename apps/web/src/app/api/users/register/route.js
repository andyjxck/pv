import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { userId, pin, displayName } = await request.json();
    
    if (!userId || !pin || !displayName) {
      return Response.json(
        { success: false, error: 'User ID, PIN, and display name are required' },
        { status: 400 }
      );
    }
    
    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      return Response.json(
        { success: false, error: 'PIN must be exactly 4 digits' },
        { status: 400 }
      );
    }
    
    // Check if user ID is already taken
    const existingUser = await sql`SELECT user_id FROM users WHERE user_id = ${userId}`;
    if (existingUser.length > 0) {
      return Response.json(
        { success: false, error: 'User ID is already taken' },
        { status: 409 }
      );
    }
    
    // Hash the PIN (simple hash for demo - in production use proper hashing)
    const pinHash = Buffer.from(pin).toString('base64');
    
    // Generate random avatar color
    const avatarColors = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4'];
    const avatarColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];
    
    // Create user with specific user_id
    await sql`
      INSERT INTO users (user_id, display_name, pin_hash, avatar_color) 
      VALUES (${userId}, ${displayName}, ${pinHash}, ${avatarColor})
    `;
    
    // Initialize achievements progress
    const achievements = await sql`SELECT achievement_id FROM achievements`;
    for (const achievement of achievements) {
      await sql`
        INSERT INTO user_achievements (user_id, achievement_id, progress) 
        VALUES (${userId}, ${achievement.achievement_id}, 0)
      `;
    }
    
    // Get created user
    const newUser = await sql`
      SELECT user_id, display_name, party_level, total_wins, total_points, avatar_color, created_at
      FROM users WHERE user_id = ${userId}
    `;
    
    return Response.json({ 
      success: true, 
      user: newUser[0],
      message: 'Account created successfully!' 
    });
  } catch (error) {
    console.error('Error creating user:', error);
    return Response.json(
      { success: false, error: 'Failed to create account' },
      { status: 500 }
    );
  }
}