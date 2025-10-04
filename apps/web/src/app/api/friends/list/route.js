import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');

    if (!userId) {
      return Response.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get accepted friends
    const friends = await sql`
      SELECT 
        u.user_id,
        u.display_name,
        u.avatar_color,
        u.party_level,
        u.total_wins,
        u.total_points
      FROM friendships f
      JOIN users u ON (
        CASE 
          WHEN f.user_id = ${userId} THEN u.user_id = f.friend_user_id
          ELSE u.user_id = f.user_id
        END
      )
      WHERE f.status = 'accepted'
        AND (f.user_id = ${userId} OR f.friend_user_id = ${userId})
      ORDER BY u.display_name
    `;

    // Get pending friend requests (sent to me)
    const pendingRequests = await sql`
      SELECT 
        u.user_id,
        u.display_name,
        u.avatar_color,
        u.party_level,
        f.created_at
      FROM friendships f
      JOIN users u ON u.user_id = f.user_id
      WHERE f.friend_user_id = ${userId} AND f.status = 'pending'
      ORDER BY f.created_at DESC
    `;

    // Get sent requests (that I sent)
    const sentRequests = await sql`
      SELECT 
        u.user_id,
        u.display_name,
        u.avatar_color,
        u.party_level,
        f.created_at
      FROM friendships f
      JOIN users u ON u.user_id = f.friend_user_id
      WHERE f.user_id = ${userId} AND f.status = 'pending'
      ORDER BY f.created_at DESC
    `;

    return Response.json({
      success: true,
      friends: friends,
      pendingRequests: pendingRequests,
      sentRequests: sentRequests
    });

  } catch (error) {
    console.error('Error fetching friends:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch friends' },
      { status: 500 }
    );
  }
}