import sql from "@/app/api/utils/sql";
import { BotAI } from "@/app/api/utils/botAI";

export async function POST(request) {
  try {
    const { sessionId } = await request.json();

    if (!sessionId) {
      return Response.json({ success: false, error: "Session ID is required" });
    }

    // Get game session
    const gameResult = await sql`
      SELECT gs.*, p.party_id 
      FROM game_sessions gs
      JOIN parties p ON gs.party_id = p.party_id
      WHERE gs.session_id = ${sessionId}
    `;

    if (gameResult.length === 0) {
      return Response.json({ success: false, error: "Game session not found" });
    }

    const gameSession = gameResult[0];
    const gameData = gameSession.round_data;

    // Get all bots in this party
    const botsResult = await sql`
      SELECT pm.user_id, u.display_name
      FROM party_members pm
      JOIN users u ON pm.user_id = u.user_id
      WHERE pm.party_id = ${gameSession.party_id} AND pm.is_bot = true
    `;

    const botMoves = [];

    // Process each bot
    for (const bot of botsResult) {
      const botUserId = bot.user_id;
      
      // Get the move this bot should make
      const move = await BotAI.makeMove(gameSession.game_type, gameData, botUserId);
      
      if (move) {
        // Add a realistic delay
        const delay = BotAI.getRandomDelay();
        
        botMoves.push({
          botUserId,
          botName: bot.display_name,
          move,
          delay
        });
      }
    }

    // Execute bot moves with delays
    if (botMoves.length > 0) {
      // Process moves sequentially with delays
      setTimeout(async () => {
        for (const botMove of botMoves) {
          setTimeout(async () => {
            await executeBotMove(sessionId, gameSession.game_type, botMove.botUserId, botMove.move);
          }, botMove.delay);
        }
      }, 500); // Initial small delay
    }

    return Response.json({ 
      success: true, 
      botsProcessed: botMoves.length,
      moves: botMoves.map(bm => ({ 
        bot: bm.botName, 
        action: bm.move.action 
      }))
    });
  } catch (error) {
    console.error("Error in bot controller:", error);
    return Response.json({ success: false, error: "Failed to process bot moves" });
  }
}

async function executeBotMove(sessionId, gameType, botUserId, move) {
  try {
    let endpoint;
    let body = { sessionId, userId: botUserId };

    switch (gameType) {
      case 'lie-detector':
        if (move.action === 'answer') {
          endpoint = '/api/games/lie-detector/answer';
          body.answer = move.answer;
        } else if (move.action === 'vote') {
          endpoint = '/api/games/lie-detector/vote';
          body.voterId = botUserId;
          body.suspectId = move.suspectId;
        }
        break;

      case 'draw-guess':
        if (move.action === 'guess') {
          endpoint = '/api/games/draw-guess/guess';
          body.guess = move.guess;
        }
        break;

      case 'uno':
        if (move.action === 'play_card') {
          endpoint = '/api/games/uno/play';
          body.cardId = move.cardId;
          if (move.selectedColor) body.selectedColor = move.selectedColor;
        } else if (move.action === 'draw_card') {
          endpoint = '/api/games/uno/draw';
        }
        break;

      case 'ludo':
        if (move.action === 'roll_dice') {
          endpoint = '/api/games/ludo/roll';
        } else if (move.action === 'move_piece') {
          endpoint = '/api/games/ludo/move';
          body.pieceIndex = move.pieceIndex;
          body.toPosition = move.toPosition;
        }
        break;

      case 'word-chain':
        if (move.action === 'submit_word') {
          endpoint = '/api/games/word-chain/submit';
          body.word = move.word;
        }
        break;

      case 'rps-tournament':
        if (move.action === 'play_choice') {
          endpoint = '/api/games/rps-tournament/play';
          body.choice = move.choice;
        }
        break;

      case 'story-builder':
        if (move.action === 'submit_sentence') {
          endpoint = '/api/games/story-builder/submit';
          body.sentence = move.sentence;
        }
        break;

      default:
        console.log(`Unknown game type: ${gameType}`);
        return;
    }

    if (endpoint) {
      // Make internal API call
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const result = await response.json();
      
      if (!result.success) {
        console.error(`Bot move failed for ${botUserId}:`, result.error);
      }
    }
  } catch (error) {
    console.error(`Error executing bot move:`, error);
  }
}