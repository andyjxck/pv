// AI Bot logic for different game types

export class BotAI {
  static async makeMove(gameType, gameData, botUserId) {
    switch (gameType) {
      case 'lie-detector':
        return this.makeLieDetectorMove(gameData, botUserId);
      case 'draw-guess':
        return this.makeDrawGuessMove(gameData, botUserId);
      case 'uno':
        return this.makeUnoMove(gameData, botUserId);
      case 'ludo':
        return this.makeLudoMove(gameData, botUserId);
      case 'word-chain':
        return this.makeWordChainMove(gameData, botUserId);
      case 'rps-tournament':
        return this.makeRPSMove(gameData, botUserId);
      case 'story-builder':
        return this.makeStoryBuilderMove(gameData, botUserId);
      default:
        return null;
    }
  }

  static makeLieDetectorMove(gameData, botUserId) {
    const player = gameData.players[botUserId];
    
    if (gameData.phase === 'answering' && !player.hasAnswered) {
      // Generate answer based on whether this bot is the liar
      if (player.isLiar) {
        // Bot is the liar - generate a plausible but false answer
        const lies = [
          "I went skydiving last weekend",
          "I once met a celebrity at a coffee shop",
          "I can speak 5 languages fluently",
          "I won a marathon last year",
          "I used to be a professional chef",
          "I have a pet snake named Charlie",
          "I lived in Japan for 3 years",
          "I can play 4 musical instruments"
        ];
        return {
          action: 'answer',
          answer: lies[Math.floor(Math.random() * lies.length)]
        };
      } else {
        // Bot tells the truth
        const truths = [
          "I love watching movies on weekends",
          "I have two siblings",
          "I enjoy cooking simple meals",
          "I like listening to music while working",
          "I have a favorite coffee shop I visit regularly",
          "I enjoy reading mystery novels",
          "I like taking walks in the park",
          "I have a collection of board games"
        ];
        return {
          action: 'answer',
          answer: truths[Math.floor(Math.random() * truths.length)]
        };
      }
    }
    
    if (gameData.phase === 'voting' && !player.hasVoted) {
      // Vote for someone (avoid voting for self)
      const otherPlayers = Object.keys(gameData.players).filter(id => 
        id !== botUserId && id !== gameData.narrator
      );
      
      if (otherPlayers.length > 0) {
        // Simple strategy: vote for a random other player
        const target = otherPlayers[Math.floor(Math.random() * otherPlayers.length)];
        return {
          action: 'vote',
          suspectId: parseInt(target)
        };
      }
    }
    
    return null;
  }

  static makeDrawGuessMove(gameData, botUserId) {
    if (gameData.phase === 'guessing' && gameData.currentDrawer !== botUserId) {
      const player = gameData.players[botUserId];
      if (!player.hasGuessed) {
        // Generate guesses based on common drawing words
        const commonGuesses = [
          "cat", "dog", "house", "car", "tree", "flower", "sun", "moon",
          "fish", "bird", "book", "phone", "computer", "chair", "table",
          "apple", "banana", "pizza", "cake", "ball", "star", "heart"
        ];
        
        return {
          action: 'guess',
          guess: commonGuesses[Math.floor(Math.random() * commonGuesses.length)]
        };
      }
    }
    
    return null;
  }

  static makeUnoMove(gameData, botUserId) {
    const player = gameData.players[botUserId];
    if (gameData.currentPlayer !== botUserId || !player) return null;

    const hand = player.hand;
    const topCard = gameData.discardPile[gameData.discardPile.length - 1];
    
    // Find playable cards
    const playableCards = hand.filter(card => {
      return card.color === topCard.color || 
             card.value === topCard.value || 
             card.color === 'wild' ||
             (gameData.currentColor && card.color === gameData.currentColor);
    });

    if (playableCards.length > 0) {
      // Simple strategy: play the first playable card
      const cardToPlay = playableCards[0];
      
      if (cardToPlay.color === 'wild') {
        // Choose a random color for wild cards
        const colors = ['red', 'blue', 'green', 'yellow'];
        const selectedColor = colors[Math.floor(Math.random() * colors.length)];
        
        return {
          action: 'play_card',
          cardId: cardToPlay.id,
          selectedColor
        };
      }
      
      return {
        action: 'play_card',
        cardId: cardToPlay.id
      };
    } else {
      // Draw a card
      return {
        action: 'draw_card'
      };
    }
  }

  static makeLudoMove(gameData, botUserId) {
    const player = gameData.players[botUserId];
    if (gameData.currentPlayerId !== botUserId || !player) return null;

    if (gameData.gameState === 'waiting_for_roll') {
      return {
        action: 'roll_dice'
      };
    }

    if (gameData.gameState === 'waiting_for_move' && gameData.moveOptions) {
      // Simple strategy: pick the first available move
      const move = gameData.moveOptions[0];
      if (move) {
        return {
          action: 'move_piece',
          pieceIndex: move.pieceIndex,
          toPosition: move.toPosition
        };
      }
    }

    return null;
  }

  static makeWordChainMove(gameData, botUserId) {
    if (gameData.currentPlayer !== botUserId) return null;

    const lastWord = gameData.wordChain[gameData.wordChain.length - 1];
    const lastLetter = lastWord ? lastWord.slice(-1).toLowerCase() : 'a';

    // Common words starting with each letter
    const wordBank = {
      'a': ['apple', 'amazing', 'adventure', 'animal', 'always'],
      'b': ['book', 'beautiful', 'building', 'better', 'bright'],
      'c': ['computer', 'creative', 'colorful', 'camera', 'coffee'],
      'd': ['different', 'delicious', 'dancing', 'dragon', 'dream'],
      'e': ['everything', 'exciting', 'elephant', 'energy', 'earth'],
      'f': ['fantastic', 'friendship', 'freedom', 'forest', 'future'],
      'g': ['grateful', 'growing', 'guitar', 'garden', 'golden'],
      'h': ['happiness', 'helpful', 'harmony', 'horizon', 'heart'],
      'i': ['incredible', 'inspiring', 'island', 'imagination', 'important'],
      'j': ['journey', 'joyful', 'jumping', 'jungle', 'justice'],
      'k': ['kindness', 'knowledge', 'keeping', 'keyboard', 'kitchen'],
      'l': ['learning', 'laughter', 'liberty', 'lightning', 'lovely'],
      'm': ['mountain', 'magical', 'memories', 'music', 'mystery'],
      'n': ['nature', 'neighborhood', 'nothing', 'notebook', 'numbers'],
      'o': ['opportunity', 'original', 'outside', 'ocean', 'orange'],
      'p': ['peaceful', 'perfect', 'planet', 'powerful', 'purple'],
      'q': ['question', 'quickly', 'quality', 'quarter', 'quiet'],
      'r': ['rainbow', 'reading', 'respect', 'remember', 'running'],
      's': ['sunshine', 'special', 'stories', 'smiling', 'strong'],
      't': ['thinking', 'together', 'traveling', 'treasure', 'tomorrow'],
      'u': ['understanding', 'unique', 'universe', 'umbrella', 'unlimited'],
      'v': ['victory', 'valuable', 'village', 'virtual', 'vision'],
      'w': ['wonderful', 'wisdom', 'walking', 'writing', 'winning'],
      'x': ['exciting', 'exploring', 'excellent', 'extraordinary', 'extension'],
      'y': ['yesterday', 'yellow', 'yourself', 'younger', 'yearning'],
      'z': ['zebra', 'zone', 'zoom', 'zeal', 'zero']
    };

    const possibleWords = wordBank[lastLetter] || ['amazing'];
    const usedWords = gameData.wordChain.map(w => w.toLowerCase());
    const availableWords = possibleWords.filter(word => !usedWords.includes(word));
    
    const selectedWord = availableWords.length > 0 ? 
      availableWords[Math.floor(Math.random() * availableWords.length)] :
      possibleWords[Math.floor(Math.random() * possibleWords.length)];

    return {
      action: 'submit_word',
      word: selectedWord
    };
  }

  static makeRPSMove(gameData, botUserId) {
    const myMatchup = gameData.currentMatchups?.find(
      m => m.player1 === botUserId || m.player2 === botUserId
    );

    if (myMatchup && !myMatchup.choices[botUserId] && gameData.gameState === 'playing') {
      const choices = ['rock', 'paper', 'scissors'];
      const choice = choices[Math.floor(Math.random() * choices.length)];
      
      return {
        action: 'play_choice',
        choice
      };
    }

    return null;
  }

  static makeStoryBuilderMove(gameData, botUserId) {
    if (gameData.currentPlayerId !== botUserId || gameData.gameState !== 'active') return null;

    const storyStarters = [
      "and suddenly everything changed when",
      "but then a mysterious figure appeared who",
      "which led to an unexpected discovery of",
      "however, nobody expected what happened next:",
      "meanwhile, in another part of town",
      "just as things seemed hopeless,",
      "the next morning brought news that",
      "little did they know that",
      "as fate would have it,",
      "in that moment, everything became clear:",
      "but the real surprise was still coming",
      "against all odds, they decided to",
      "what happened next would change everything",
      "the answer lay hidden in",
      "and that's when they realized"
    ];

    const sentence = storyStarters[Math.floor(Math.random() * storyStarters.length)];

    return {
      action: 'submit_sentence',
      sentence
    };
  }

  // Delay function to make bot moves feel more natural
  static getRandomDelay() {
    return Math.random() * 3000 + 1000; // 1-4 seconds
  }
}