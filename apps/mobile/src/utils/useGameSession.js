import { useState, useEffect, useCallback } from "react";

export function useGameSession(sessionId, onDebateTimerEnd) {
  const [gameSession, setGameSession] = useState(null);
  const [members, setMembers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchGameData = useCallback(
    async (isBackground = false) => {
      if (!sessionId) return;

      // Only show loading state on initial load
      if (!isBackground && !gameSession) {
        setLoading(true);
      } else if (isBackground) {
        setSyncing(true);
      }

      try {
        const response = await fetch(
          `/api/games/status?sessionId=${sessionId}`,
        );
        const data = await response.json();

        if (data.success) {
          setGameSession(data.gameSession);
          setMembers(data.members);

          const roundData = data.gameSession.round_data;

          // Handle timing for different phases
          if (roundData.phase === "answering" && roundData.round_start_time) {
            const elapsed = Date.now() - roundData.round_start_time;
            const newTimeLeft = Math.max(0, 60000 - elapsed);
            setTimeLeft(Math.floor(newTimeLeft / 1000));
          } else if (
            roundData.phase === "debating" &&
            roundData.debate_start_time
          ) {
            const elapsed = Date.now() - roundData.debate_start_time;
            const newTimeLeft = Math.max(0, 30000 - elapsed);
            setTimeLeft(Math.floor(newTimeLeft / 1000));
          } else if (
            roundData.phase === "drawing" &&
            roundData.round_start_time &&
            roundData.drawing_time_limit
          ) {
            const elapsed = Date.now() - roundData.round_start_time;
            const newTimeLeft = Math.max(
              0,
              roundData.drawing_time_limit - elapsed,
            );
            setTimeLeft(Math.floor(newTimeLeft / 1000));
          } else if (
            roundData.phase === "guessing" &&
            roundData.guessing_start_time &&
            roundData.guessing_time_limit
          ) {
            const elapsed = Date.now() - roundData.guessing_start_time;
            const newTimeLeft = Math.max(
              0,
              roundData.guessing_time_limit - elapsed,
            );
            setTimeLeft(Math.floor(newTimeLeft / 1000));
          } else {
            setTimeLeft(null);
          }

          // Trigger bot moves after updating game state
          if (isBackground) {
            setTimeout(() => {
              triggerBotMoves();
            }, 1000);
          }
        }
      } catch (error) {
        console.error("Error fetching game data:", error);
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [sessionId, gameSession],
  );

  const triggerBotMoves = useCallback(async () => {
    if (!sessionId) return;

    try {
      const response = await fetch("/api/games/bot-controller", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });

      const data = await response.json();
      if (!data.success) {
        console.error("Bot controller failed:", data.error);
      }
    } catch (error) {
      console.error("Error triggering bot moves:", error);
    }
  }, [sessionId]);

  // Manual fetch for user actions (no loading state)
  const fetchGameDataSilent = useCallback(() => {
    fetchGameData(true);
  }, [fetchGameData]);

  useEffect(() => {
    if (sessionId) {
      fetchGameData(false); // Initial load
      const interval = setInterval(() => fetchGameData(true), 3000); // Background updates
      return () => clearInterval(interval);
    }
  }, [sessionId, fetchGameData]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (
      timeLeft === 0 &&
      gameSession?.round_data?.phase === "debating" &&
      onDebateTimerEnd
    ) {
      onDebateTimerEnd();
    }
  }, [timeLeft, gameSession, onDebateTimerEnd]);

  return {
    gameSession,
    members,
    timeLeft,
    loading,
    syncing,
    fetchGameData: fetchGameDataSilent,
  };
}
