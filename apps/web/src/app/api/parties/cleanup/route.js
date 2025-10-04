import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { userId } = await request.json();

    if (!userId) {
      return Response.json(
        { success: false, error: "User ID is required" },
        { status: 400 },
      );
    }

    // Remove user from all parties they're a member of
    await sql`
      DELETE FROM party_members 
      WHERE user_id = ${userId}
    `;

    // Clean up any empty parties (parties with no members left)
    await sql`
      DELETE FROM parties 
      WHERE party_id NOT IN (
        SELECT DISTINCT party_id FROM party_members
      )
    `;

    // Also clean up any game sessions for empty parties
    await sql`
      DELETE FROM game_sessions 
      WHERE party_id NOT IN (
        SELECT DISTINCT party_id FROM parties
      )
    `;

    return Response.json({
      success: true,
      message: "Successfully removed from all parties",
    });
  } catch (error) {
    console.error("Error cleaning up parties:", error);
    return Response.json(
      { success: false, error: "Failed to cleanup parties" },
      { status: 500 },
    );
  }
}
