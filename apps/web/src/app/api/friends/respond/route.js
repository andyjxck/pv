import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { userId, friendUserId, action } = await request.json();

    if (!userId || !friendUserId || !action) {
      return Response.json(
        { success: false, error: 'User ID, friend ID, and action are required' },
        { status: 400 }
      );
    }

    if (!['accept', 'decline'].includes(action)) {
      return Response.json(
        { success: false, error: 'Action must be "accept" or "decline"' },
        { status: 400 }
      );
    }

    // Find the pending friend request
    const friendship = await sql`
      SELECT * FROM friendships 
      WHERE user_id = ${friendUserId} AND friend_user_id = ${userId} AND status = 'pending'
    `;

    if (friendship.length === 0) {
      return Response.json(
        { success: false, error: 'No pending friend request found' },
        { status: 404 }
      );
    }

    if (action === 'accept') {
      // Update the original request to accepted
      await sql`
        UPDATE friendships 
        SET status = 'accepted'
        WHERE user_id = ${friendUserId} AND friend_user_id = ${userId}
      `;

      // Create the reciprocal friendship
      await sql`
        INSERT INTO friendships (user_id, friend_user_id, status)
        VALUES (${userId}, ${friendUserId}, 'accepted')
        ON CONFLICT (user_id, friend_user_id) 
        DO UPDATE SET status = 'accepted'
      `;

      return Response.json({
        success: true,
        message: 'Friend request accepted!'
      });
    } else {
      // Decline - just delete the request
      await sql`
        DELETE FROM friendships 
        WHERE user_id = ${friendUserId} AND friend_user_id = ${userId} AND status = 'pending'
      `;

      return Response.json({
        success: true,
        message: 'Friend request declined'
      });
    }

  } catch (error) {
    console.error('Error responding to friend request:', error);
    return Response.json(
      { success: false, error: 'Failed to respond to friend request' },
      { status: 500 }
    );
  }
}