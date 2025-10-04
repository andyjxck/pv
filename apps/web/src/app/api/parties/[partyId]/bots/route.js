import sql from "@/app/api/utils/sql";

const BOT_NAMES = [
  'AlphaBot', 'BetaBot', 'GammaBot', 'DeltaBot', 'EpsilonBot', 
  'ZetaBot', 'EtaBot', 'ThetaBot', 'IotaBot', 'KappaBot'
];

const BOT_EMOJIS = ['🤖', '🎯', '⚡', '🔥', '💫', '🌟', '🎪', '🎭', '🎨', '🎵'];
const BOT_COLORS = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F97316', '#84CC16', '#06B6D4', '#6366F1'];

export async function POST(request, { params }) {
  try {
    const { partyId } = params;
    const { userId } = await request.json();

    if (!partyId || !userId) {
      return Response.json({ success: false, error: "Party ID and User ID are required" });
    }

    // Verify user is host of the party
    const partyResult = await sql`
      SELECT host_user_id FROM parties WHERE party_id = ${partyId}
    `;

    if (partyResult.length === 0) {
      return Response.json({ success: false, error: "Party not found" });
    }

    if (partyResult[0].host_user_id !== userId) {
      return Response.json({ success: false, error: "Only the host can add bots" });
    }

    // Check current party size
    const membersResult = await sql`
      SELECT COUNT(*) as count FROM party_members WHERE party_id = ${partyId}
    `;

    const currentCount = parseInt(membersResult[0].count);
    if (currentCount >= 7) {
      return Response.json({ success: false, error: "Party is full (7 players maximum)" });
    }

    // Get existing bots to avoid name conflicts
    const existingBotsResult = await sql`
      SELECT u.display_name FROM users u
      JOIN party_members pm ON u.user_id = pm.user_id
      WHERE pm.party_id = ${partyId} AND u.display_name LIKE '%Bot'
    `;

    const existingBotNames = existingBotsResult.map(bot => bot.display_name);
    const availableNames = BOT_NAMES.filter(name => !existingBotNames.includes(name));

    if (availableNames.length === 0) {
      return Response.json({ success: false, error: "Maximum number of bots reached" });
    }

    // Create a new bot user
    const botName = availableNames[0];
    const botEmoji = BOT_EMOJIS[Math.floor(Math.random() * BOT_EMOJIS.length)];
    const botColor = BOT_COLORS[Math.floor(Math.random() * BOT_COLORS.length)];

    // Get next available user ID
    const nextIdResult = await sql`SELECT get_next_user_id() as next_id`;
    const botUserId = nextIdResult[0].next_id;

    // Create bot user (bots don't need real pins, using placeholder)
    await sql`
      INSERT INTO users (user_id, display_name, pin_hash, avatar_emoji, avatar_color)
      VALUES (${botUserId}, ${botName}, 'bot_placeholder', ${botEmoji}, ${botColor})
    `;

    // Add bot to party
    await sql`
      INSERT INTO party_members (party_id, user_id, is_ready, is_host, is_bot)
      VALUES (${partyId}, ${botUserId}, true, false, true)
    `;

    return Response.json({ 
      success: true, 
      bot: {
        user_id: botUserId,
        display_name: botName,
        avatar_emoji: botEmoji,
        avatar_color: botColor
      }
    });
  } catch (error) {
    console.error("Error adding bot:", error);
    return Response.json({ success: false, error: "Failed to add bot" });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { partyId } = params;
    const { searchParams } = new URL(request.url);
    const botId = searchParams.get('botId');
    const userId = searchParams.get('userId');

    if (!partyId || !botId || !userId) {
      return Response.json({ success: false, error: "Party ID, Bot ID, and User ID are required" });
    }

    // Verify user is host of the party
    const partyResult = await sql`
      SELECT host_user_id FROM parties WHERE party_id = ${partyId}
    `;

    if (partyResult.length === 0) {
      return Response.json({ success: false, error: "Party not found" });
    }

    if (partyResult[0].host_user_id !== parseInt(userId)) {
      return Response.json({ success: false, error: "Only the host can remove bots" });
    }

    // Verify the user is actually a bot
    const botResult = await sql`
      SELECT u.display_name FROM users u
      JOIN party_members pm ON u.user_id = pm.user_id
      WHERE pm.party_id = ${partyId} AND u.user_id = ${botId} AND pm.is_bot = true
    `;

    if (botResult.length === 0) {
      return Response.json({ success: false, error: "Bot not found in party" });
    }

    // Remove bot from party
    await sql`
      DELETE FROM party_members 
      WHERE party_id = ${partyId} AND user_id = ${botId}
    `;

    // Delete bot user completely
    await sql`
      DELETE FROM users WHERE user_id = ${botId}
    `;

    return Response.json({ success: true });
  } catch (error) {
    console.error("Error removing bot:", error);
    return Response.json({ success: false, error: "Failed to remove bot" });
  }
}