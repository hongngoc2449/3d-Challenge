import "./GameHUD.css";
import { useGameState } from "./GameContext";

export function GameHUD() {
  const { speed, lapCount, gameTime, gameState, isDrifting } = useGameState();

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  const formatSpeed = (speed) => {
    return Math.abs(speed).toFixed(1);
  };

  return (
    <div className="game-hud">
      <div className="hud-section speed-section">
        <div className="hud-label">Tốc độ</div>
        <div className="hud-value">{formatSpeed(speed)}</div>
      </div>
      
      <div className="hud-section lap-section">
        <div className="hud-label">Vòng</div>
        <div className="hud-value">{lapCount}</div>
      </div>
      
      <div className="hud-section time-section">
        <div className="hud-label">Thời gian</div>
        <div className="hud-value">{formatTime(gameTime)}</div>
      </div>

      {isDrifting && (
        <div className="drift-indicator">
          <div className="drift-text">DRIFT!</div>
        </div>
      )}

      {gameState === "finished" && (
        <div className="game-overlay">
          <div className="game-message">Hoàn thành!</div>
        </div>
      )}

      {gameState === "ready" && (
        <div className="game-overlay">
          <div className="game-message">Sẵn sàng!</div>
        </div>
      )}
    </div>
  );
}

