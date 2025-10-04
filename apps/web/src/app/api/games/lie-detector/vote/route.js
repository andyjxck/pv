import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { sessionId, voterId, suspectId } = await request.json();
    
    if (!sessionId || !voterId || !suspectId) {
      return Response.json(
        { success: false, error: 'Session ID, voter ID, and suspect ID are required' },
        { status: 400 }
      );
    }
    
    // Get current game session
    const gameSession = await sql`
      SELECT session_id, round_data, party_id, scores
      FROM game_sessions 
      WHERE session_id = ${sessionId} AND status = 'active'
    `;
    
    if (gameSession.length === 0) {
      return Response.json(
        { success: false, error: 'Game session not found or inactive' },
        { status: 404 }
      );
    }
    
    const roundData = gameSession[0].round_data;
    let scores = gameSession[0].scores || {};
    
    // Check if we're in the voting phase
    if (roundData.phase !== 'voting') {
      return Response.json(
        { success: false, error: 'Not in voting phase' },
        { status: 400 }
      );
    }
    
    // Record vote
    roundData.votes[voterId] = suspectId;
    
    // Check if all players have voted
    const totalPlayers = await sql`
      SELECT COUNT(*) as count FROM party_members WHERE party_id = ${gameSession[0].party_id}
    `;
    
    const votesCount = Object.keys(roundData.votes).length;
    
    // If everyone has voted, calculate results
    if (votesCount === totalPlayers[0].count) {
      roundData.phase = 'results';
      
      // Count votes for each player
      const voteCount = {};
      Object.values(roundData.votes).forEach(suspect => {
        voteCount[suspect] = (voteCount[suspect] || 0) + 1;
      });
      
      // Find who got the most votes
      let mostVotedPlayer = null;
      let maxVotes = 0;
      Object.entries(voteCount).forEach(([playerId, votes]) => {
        if (votes > maxVotes) {
          mostVotedPlayer = playerId;
          maxVotes = votes;
        }
      });
      
      const actualLiar = roundData.liar_user_id;
      const liarCaught = mostVotedPlayer === actualLiar;
      
      roundData.results = {
        most_voted_player: mostVotedPlayer,
        vote_count: voteCount,
        actual_liar: actualLiar,
        liar_caught: liarCaught,
        results_time: Date.now()
      };
      
      // Calculate points
      // If liar caught: everyone gets 100 points except liar
      // If liar escaped: liar gets 200 points, everyone else gets 0
      // Bonus points for correct votes: +50 points
      
      // Initialize scores if not exists
      const memberIds = await sql`
        SELECT user_id FROM party_members WHERE party_id = ${gameSession[0].party_id}
      `;
      
      memberIds.forEach(member => {
        if (!scores[member.user_id]) {
          scores[member.user_id] = 0;
        }
      });
      
      if (liarCaught) {
        // Everyone except liar gets base points
        memberIds.forEach(member => {
          if (member.user_id !== actualLiar) {
            scores[member.user_id] += 100;
            // Bonus for voting correctly
            if (roundData.votes[member.user_id] === actualLiar) {
              scores[member.user_id] += 50;
            }
          }
        });
      } else {
        // Liar escaped, gets big bonus
        scores[actualLiar] = (scores[actualLiar] || 0) + 200;
      }
      
      // Update user stats
      if (liarCaught) {
        // Update achievement progress for correct voters
        for (const [voterId, vote] of Object.entries(roundData.votes)) {
          if (vote === actualLiar) {
            await sql`
              UPDATE user_achievements 
              SET progress = progress + 1
              WHERE user_id = ${voterId} AND achievement_id = 'master_of_deception'
            `;
          }
        }
      } else {
        // Liar gets achievement progress
        await sql`
          UPDATE user_achievements 
          SET progress = progress + 1
          WHERE user_id = ${actualLiar} AND achievement_id = 'master_of_deception'
        `;
      }
    }
    
    // Update game session
    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(roundData)}, scores = ${JSON.stringify(scores)}
      WHERE session_id = ${sessionId}
    `;
    
    return Response.json({
      success: true,
      roundData,
      scores,
      message: votesCount === totalPlayers[0].count ? 'All votes submitted! Results revealed!' : 'Vote submitted successfully'
    });
  } catch (error) {
    console.error('Error submitting vote:', error);
    return Response.json(
      { success: false, error: 'Failed to submit vote' },
      { status: 500 }
    );
  }
}