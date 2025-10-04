import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { userId, displayName, avatarColor, avatarEmoji } =
      await request.json();

    if (!userId) {
      return Response.json(
        { success: false, error: "User ID is required" },
        { status: 400 },
      );
    }

    // Validate inputs
    if (displayName && (displayName.length < 2 || displayName.length > 20)) {
      return Response.json(
        { success: false, error: "Display name must be 2-20 characters" },
        { status: 400 },
      );
    }

    // Build update query dynamically
    const updates = [];
    const values = [];

    if (displayName !== undefined) {
      updates.push("display_name = $" + (values.length + 1));
      values.push(displayName);
    }

    if (avatarColor !== undefined) {
      updates.push("avatar_color = $" + (values.length + 1));
      values.push(avatarColor);
    }

    if (avatarEmoji !== undefined) {
      updates.push("avatar_emoji = $" + (values.length + 1));
      values.push(avatarEmoji);
    }

    if (updates.length === 0) {
      return Response.json(
        { success: false, error: "No updates provided" },
        { status: 400 },
      );
    }

    // Add userId as the last parameter
    values.push(userId);
    const whereClause = "$" + values.length;

    const query = `UPDATE users SET ${updates.join(", ")} WHERE user_id = ${whereClause} RETURNING *`;

    const [updatedUser] = await sql(query, values);

    if (!updatedUser) {
      return Response.json(
        { success: false, error: "User not found" },
        { status: 404 },
      );
    }

    return Response.json({
      success: true,
      user: updatedUser,
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return Response.json(
      { success: false, error: "Failed to update profile" },
      { status: 500 },
    );
  }
}
