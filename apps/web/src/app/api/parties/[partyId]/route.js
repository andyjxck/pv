import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const { partyId } = params;

    // Get party details
    const parties = await sql`
      SELECT p.party_id, p.join_code, p.status, p.current_game, p.created_at,
             u.display_name as host_name
      FROM parties p
      JOIN users u ON p.host_user_id = u.user_id
      WHERE p.party_id = ${partyId}
    `;

    if (parties.length === 0) {
      return Response.json(
        { success: false, error: "Party not found" },
        { status: 404 },
      );
    }

    const party = parties[0];

    // Get party members
    const members = await sql`
      SELECT u.user_id, u.display_name, u.avatar_color, u.avatar_emoji, u.party_level, 
             pm.is_host, pm.is_ready, pm.is_bot
      FROM party_members pm
      JOIN users u ON pm.user_id = u.user_id
      WHERE pm.party_id = ${partyId}
      ORDER BY pm.joined_at
    `;

    // Get recent chat messages (last 20)
    const chatMessages = await sql`
      SELECT pc.message_id, pc.message, pc.message_type, pc.created_at,
             u.display_name, u.avatar_color
      FROM party_chat pc
      JOIN users u ON pc.user_id = u.user_id
      WHERE pc.party_id = ${partyId}
      ORDER BY pc.created_at DESC
      LIMIT 20
    `;

    return Response.json({
      success: true,
      party: {
        ...party,
        members,
        chatMessages: chatMessages.reverse(), // Reverse to show oldest first
      },
    });
  } catch (error) {
    console.error("Error getting party details:", error);
    return Response.json(
      { success: false, error: "Failed to get party details" },
      { status: 500 },
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const { partyId } = params;
    const { userId, action, isReady } = await request.json();

    if (!userId || !action) {
      return Response.json(
        { success: false, error: "User ID and action are required" },
        { status: 400 },
      );
    }

    // Verify user is in the party
    const member = await sql`
      SELECT is_host FROM party_members 
      WHERE party_id = ${partyId} AND user_id = ${userId}
    `;

    if (member.length === 0) {
      return Response.json(
        { success: false, error: "User is not in this party" },
        { status: 403 },
      );
    }

    if (action === "toggle_ready") {
      // Toggle ready status
      await sql`
        UPDATE party_members 
        SET is_ready = ${isReady}
        WHERE party_id = ${partyId} AND user_id = ${userId}
      `;

      return Response.json({
        success: true,
        message: "Ready status updated",
      });
    }

    if (action === "leave_party") {
      // Remove user from party
      await sql`
        DELETE FROM party_members 
        WHERE party_id = ${partyId} AND user_id = ${userId}
      `;

      // If host left, assign new host or delete party
      if (member[0].is_host) {
        const remainingMembers = await sql`
          SELECT user_id FROM party_members 
          WHERE party_id = ${partyId}
          ORDER BY joined_at
          LIMIT 1
        `;

        if (remainingMembers.length > 0) {
          // Make oldest member the new host
          await sql`
            UPDATE party_members 
            SET is_host = true, is_ready = true
            WHERE party_id = ${partyId} AND user_id = ${remainingMembers[0].user_id}
          `;

          await sql`
            UPDATE parties 
            SET host_user_id = ${remainingMembers[0].user_id}
            WHERE party_id = ${partyId}
          `;
        } else {
          // No members left, delete party
          await sql`DELETE FROM parties WHERE party_id = ${partyId}`;
        }
      }

      return Response.json({
        success: true,
        message: "Left party successfully",
      });
    }

    return Response.json(
      { success: false, error: "Invalid action" },
      { status: 400 },
    );
  } catch (error) {
    console.error("Error updating party:", error);
    return Response.json(
      { success: false, error: "Failed to update party" },
      { status: 500 },
    );
  }
}
