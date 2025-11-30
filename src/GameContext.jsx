import { createContext, useContext, useState, useRef, useEffect } from "react";

const GameContext = createContext();

export const useGameState = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGameState must be used within GameProvider");
  }
  return context;
};

export const GameProvider = ({ children }) => {
  const [gameState, setGameState] = useState("ready"); // ready, playing, finished
  const [lapCount, setLapCount] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [gameTime, setGameTime] = useState(0);
  const [lastCheckpoint, setLastCheckpoint] = useState(-1);
  const [isDrifting, setIsDrifting] = useState(false);
  const resetCarFnRef = useRef(null);
  const timeRef = useRef(0);
  const intervalRef = useRef(null);

  // Timer
  useEffect(() => {
    if (gameState === "playing") {
      intervalRef.current = setInterval(() => {
        timeRef.current += 0.01;
        setGameTime(timeRef.current);
      }, 10);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [gameState]);

  const startGame = () => {
    setGameState("playing");
    setLapCount(0);
    setGameTime(0);
    timeRef.current = 0;
    setLastCheckpoint(-1);
  };

  const finishGame = () => {
    setGameState("finished");
  };

  const updateSpeed = (newSpeed) => {
    setSpeed(newSpeed);
  };

  const updateDriftState = (drifting, angleDiff) => {
    setIsDrifting(drifting);
  };

  const onCheckpointPassed = (checkpointId) => {
    // Checkpoint 0 là start/finish line
    if (checkpointId === 0) {
      if (lastCheckpoint === -1) {
        // Lần đầu đi qua start line - bắt đầu đếm vòng
        setLastCheckpoint(0);
      } else {
        // Đi qua start/finish line lần thứ 2 trở đi = hoàn thành 1 vòng
        const newLapCount = lapCount + 1;
        setLapCount(newLapCount);
        
        // Kết thúc game sau 3 vòng
        if (newLapCount >= 3) {
          finishGame();
        }
      }
    }
  };

  const resetGame = () => {
    setGameState("ready");
    setLapCount(0);
    setGameTime(0);
    timeRef.current = 0;
    setLastCheckpoint(-1);
    // Reset xe về vị trí ban đầu nếu có function
    if (resetCarFnRef.current) {
      resetCarFnRef.current();
    }
  };

  const setResetCarFunction = (fn) => {
    resetCarFnRef.current = fn;
  };

  return (
    <GameContext.Provider
      value={{
        gameState,
        lapCount,
        speed,
        gameTime,
        startGame,
        finishGame,
        updateSpeed,
        updateDriftState,
        isDrifting,
        onCheckpointPassed,
        resetGame,
        setResetCarFunction,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

