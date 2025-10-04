import sql from "@/app/api/utils/sql";

function calculateSimilarity(guess, target) {
  const normalizeString = (str) => 
    str.toLowerCase().replace(/[^\w\s]/g, '').trim();
  
  const normalizedGuess = normalizeString(guess);
  const normalizedTarget = normalizeString(target);
  
  // Exact match
  if (normalizedGuess === normalizedTarget) return 1.0;
  
  // Check if guess contains target or vice versa
  if (normalizedGuess.includes(normalizedTarget) || normalizedTarget.includes(normalizedGuess)) {
    return 0.9;
  }
  
  // Check individual words
  const guessWords = normalizedGuess.split(/\s+/);
  const targetWords = normalizedTarget.split(/\s+/);
  
  let matchingWords = 0;
  for (const word of guessWords) {
    if (targetWords.some(targetWord => 
      word === targetWord || 
      word.includes(targetWord) || 
      targetWord.includes(word)
    )) {
      matchingWords++;
    }
  }
  
  const wordSimilarity = matchingWords / Math.max(guessWords.length, targetWords.length);
  return wordSimilarity;
}

export async function POST(request) {
  try {
    const { sessionId, userId, guess } = await request.json();

    if (!sessionId || !userId || !guess) {
      return Response.json(
        { success: false, error: 'Session ID, user ID, and guess are required' },
        { status: 400 }
      );
    }

    // Get current game session
    const [gameSession] = await sql`
      SELECT * FROM game_sessions WHERE session_id = ${sessionId}
    `;

    if (!gameSession) {
      return Response.json(
        { success: false, error: 'Game session not found' },
        { status: 404 }
      );
    }

    const roundData = gameSession.round_data;
    
    // Check if user is not the drawer
    if (roundData.drawer_user_id === userId) {
      return Response.json(
        { success: false, error: 'The drawer cannot submit guesses' },
        { status: 400 }
      );
    }

    // Check if we're in guessing phase
    if (roundData.phase !== 'guessing') {
      return Response.json(
        { success: false, error: 'Not currently in guessing phase' },
        { status: 400 }
      );
    }

    // Check if user already made a correct guess
    if (roundData.correct_guesses.includes(userId)) {
      return Response.json(
        { success: false, error: 'You already guessed correctly!' },
        { status: 400 }
      );
    }

    // Calculate similarity
    const similarity = calculateSimilarity(guess, roundData.prompt);
    const isCorrect = similarity >= 0.8;

    // Update guesses
    const updatedGuesses = {
      ...roundData.guesses,
      [userId]: [...(roundData.guesses[userId] || []), {
        guess: guess.trim(),
        timestamp: Date.now(),
        similarity,
        isCorrect
      }]
    };

    // Update correct guesses if this guess is correct
    const updatedCorrectGuesses = isCorrect 
      ? [...roundData.correct_guesses, userId]
      : roundData.correct_guesses;

    const updatedRoundData = {
      ...roundData,
      guesses: updatedGuesses,
      correct_guesses: updatedCorrectGuesses
    };

    // Update scores if correct
    let updatedScores = gameSession.scores;
    if (isCorrect) {
      const basePoints = 100;
      const timeBonus = Math.max(0, 50 - Math.floor((Date.now() - roundData.guessing_start_time) / 1000));
      const orderBonus = Math.max(0, 50 - (updatedCorrectGuesses.length - 1) * 10);
      const totalPoints = basePoints + timeBonus + orderBonus;
      
      updatedScores = {
        ...updatedScores,
        [userId]: (updatedScores[userId] || 0) + totalPoints
      };
      
      // Give drawer points for successful communication
      updatedScores = {
        ...updatedScores,
        [roundData.drawer_user_id]: (updatedScores[roundData.drawer_user_id] || 0) + 50
      };
    }

    await sql`
      UPDATE game_sessions 
      SET round_data = ${JSON.stringify(updatedRoundData)}, scores = ${JSON.stringify(updatedScores)}
      WHERE session_id = ${sessionId}
    `;

    return Response.json({
      success: true,
      isCorrect,
      similarity,
      message: isCorrect ? 'Correct guess!' : 'Keep trying!',
      pointsEarned: isCorrect ? (updatedScores[userId] - (gameSession.scores[userId] || 0)) : 0
    });

  } catch (error) {
    console.error('Error submitting guess:', error);
    return Response.json(
      { success: false, error: 'Failed to submit guess' },
      { status: 500 }
    );
  }
}