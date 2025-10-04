import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { partyId } = await request.json();

    if (!partyId) {
      return Response.json({ success: false, error: "Party ID is required" });
    }

    // Get party members
    const membersResult = await sql`
      SELECT pm.user_id, u.display_name, u.avatar_color, u.avatar_emoji, pm.is_bot
      FROM party_members pm
      JOIN users u ON pm.user_id = u.user_id
      WHERE pm.party_id = ${partyId}
      ORDER BY pm.joined_at
    `;

    if (membersResult.length < 3) {
      return Response.json({
        success: false,
        error: "RPS Tournament requires at least 3 players",
      });
    }

    // Initialize tournament
    const players = {};
    const activePlayers = [];

    membersResult.forEach((member) => {
      players[member.user_id] = {
        user_id: member.user_id,
        display_name: member.display_name,
        avatar_color: member.avatar_color,
        avatar_emoji: member.avatar_emoji,
        is_bot: member.is_bot,
        wins: 0,
        losses: 0,
        isActive: true,
        currentChoice: null,
      };
      activePlayers.push(member.user_id);
    });

    // Shuffle players for random matchups
    for (let i = activePlayers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [activePlayers[i], activePlayers[j]] = [
        activePlayers[j],
        activePlayers[i],
      ];
    }

    const gameData = {
      players,
      activePlayers,
      eliminatedPlayers: [],
      currentRound: 1,
      gameState: "playing", // playing, results, finished
      currentMatchups: [],
      roundResults: [],
      winner: null,
      timeLeft: 10,
      roundStartTime: Date.now(),
    };

    // Create first round matchups
    gameData.currentMatchups = createMatchups(activePlayers);

    // Create game session
    const gameSession = await sql`
      INSERT INTO game_sessions (party_id, game_type, round_data, status)
      VALUES (${partyId}, 'rps-tournament', ${JSON.stringify(gameData)}, 'active')
      RETURNING session_id, round_data
    `;

    // Update party status
    await sql`
      UPDATE parties 
      SET status = 'playing', current_game = 'rps-tournament'
      WHERE party_id = ${partyId}
    `;

    return Response.json({
      success: true,
      gameSession: gameSession[0],
    });
  } catch (error) {
    console.error("Error starting RPS Tournament:", error);
    return Response.json({
      success: false,
      error: "Failed to start game",
    });
  }
}

function createMatchups(players) {
  const matchups = [];
  const shuffled = [...players];

  for (let i = 0; i < shuffled.length; i += 2) {
    if (i + 1 < shuffled.length) {
      matchups.push({
        player1: shuffled[i],
        player2: shuffled[i + 1],
        winner: null,
        choices: {},
      });
    } else {
      // Odd number of players, this player gets a bye
      matchups.push({
        player1: shuffled[i],
        player2: null,
        winner: shuffled[i], // Automatic win
        choices: { [shuffled[i]]: "bye" },
      });
    }
  }

  return matchups;
}
