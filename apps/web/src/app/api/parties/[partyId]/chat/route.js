import sql from "@/app/api/utils/sql";

export async function POST(request, { params }) {
  try {
    const { partyId } = params;
    const { userId, message, messageType = 'text' } = await request.json();
    
    if (!userId || !message) {
      return Response.json(
        { success: false, error: 'User ID and message are required' },
        { status: 400 }
      );
    }
    
    // Verify user is in the party
    const member = await sql`
      SELECT user_id FROM party_members 
      WHERE party_id = ${partyId} AND user_id = ${userId}
    `;
    
    if (member.length === 0) {
      return Response.json(
        { success: false, error: 'User is not in this party' },
        { status: 403 }
      );
    }
    
    // Insert message
    const newMessage = await sql`
      INSERT INTO party_chat (party_id, user_id, message, message_type)
      VALUES (${partyId}, ${userId}, ${message}, ${messageType})
      RETURNING message_id, message, message_type, created_at
    `;
    
    // Get user info for the response
    const user = await sql`
      SELECT display_name, avatar_color 
      FROM users 
      WHERE user_id = ${userId}
    `;
    
    return Response.json({
      success: true,
      message: {
        ...newMessage[0],
        display_name: user[0].display_name,
        avatar_color: user[0].avatar_color
      }
    });
  } catch (error) {
    console.error('Error sending message:', error);
    return Response.json(
      { success: false, error: 'Failed to send message' },
      { status: 500 }
    );
  }
}