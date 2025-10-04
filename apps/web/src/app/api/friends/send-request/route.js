import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { fromUserId, toUserId } = await request.json();

    if (!fromUserId || !toUserId) {
      return Response.json(
        { success: false, error: 'Both user IDs are required' },
        { status: 400 }
      );
    }

    if (fromUserId === toUserId) {
      return Response.json(
        { success: false, error: 'Cannot send friend request to yourself' },
        { status: 400 }
      );
    }

    // Check if users exist
    const users = await sql`
      SELECT user_id FROM users 
      WHERE user_id IN (${fromUserId}, ${toUserId})
    `;

    if (users.length !== 2) {
      return Response.json(
        { success: false, error: 'One or both users not found' },
        { status: 404 }
      );
    }

    // Check if friendship already exists (in either direction)
    const existingFriendship = await sql`
      SELECT * FROM friendships 
      WHERE (user_id = ${fromUserId} AND friend_user_id = ${toUserId})
         OR (user_id = ${toUserId} AND friend_user_id = ${fromUserId})
    `;

    if (existingFriendship.length > 0) {
      const status = existingFriendship[0].status;
      if (status === 'accepted') {
        return Response.json(
          { success: false, error: 'Already friends' },
          { status: 400 }
        );
      } else if (status === 'pending') {
        return Response.json(
          { success: false, error: 'Friend request already pending' },
          { status: 400 }
        );
      }
    }

    // Create friend request
    await sql`
      INSERT INTO friendships (user_id, friend_user_id, status)
      VALUES (${fromUserId}, ${toUserId}, 'pending')
    `;

    return Response.json({
      success: true,
      message: 'Friend request sent successfully!'
    });

  } catch (error) {
    console.error('Error sending friend request:', error);
    return Response.json(
      { success: false, error: 'Failed to send friend request' },
      { status: 500 }
    );
  }
}