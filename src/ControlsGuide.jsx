import "./ControlsGuide.css";
import { useSound } from "./SoundContext";
import { useGameState } from "./GameContext";

export function ControlsGuide() {
  const { isSoundEnabled, toggleSound } = useSound();
  const { resetGame } = useGameState();

  const handleReset = () => {
    resetGame();
  };

  return (
    <div className="controls-guide">
      <h3>Hướng dẫn điều khiển</h3>
      <div className="controls-list">
        <div className="control-item">
          <span className="key">W</span>
          <span className="action">Tiến</span>
        </div>
        <div className="control-item">
          <span className="key">S</span>
          <span className="action">Lùi</span>
        </div>
        <div className="control-item">
          <span className="key">A</span>
          <span className="action">Rẽ trái</span>
        </div>
        <div className="control-item">
          <span className="key">D</span>
          <span className="action">Rẽ phải</span>
        </div>
        <div className="control-item">
          <span className="key">C</span>
          <span className="action">Đổi góc nhìn</span>
        </div>
        <div className="control-item">
          <span className="key">R</span>
          <span className="action">Lật xe lại</span>
        </div>
        <div className="control-item sound-control">
          <label className="sound-label">
            <input
              type="checkbox"
              checked={isSoundEnabled}
              onChange={toggleSound}
              className="sound-checkbox"
            />
            <span className="action">Nhạc nền</span>
          </label>
        </div>
        <div className="control-item reset-control">
          <button 
            onClick={handleReset}
            className="reset-button"
          >
            Reset Game
          </button>
        </div>
      </div>
    </div>
  );
}

