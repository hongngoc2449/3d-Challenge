import "./index.css";
import { createRoot } from "react-dom/client";
import { Canvas } from "@react-three/fiber";
import { App } from "./App";
import { Physics } from "@react-three/cannon";
import { ControlsGuide } from "./ControlsGuide";
import { SoundProvider } from "./SoundContext";
import { GameProvider } from "./GameContext";
import { GameHUD } from "./GameHUD";

// Kiểm tra WebGL support
function checkWebGLSupport() {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) {
      return false;
    }
    return true;
  } catch (e) {
    return false;
  }
}

const root = createRoot(document.getElementById("root"));

if (!checkWebGLSupport()) {
  root.render(
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        flexDirection: "column",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1>WebGL không được hỗ trợ</h1>
      <p>
        Trình duyệt của bạn không hỗ trợ WebGL. Vui lòng cập nhật trình duyệt
        hoặc bật WebGL.
      </p>
    </div>
  );
} else {
  root.render(
    <SoundProvider>
      <GameProvider>
        <ControlsGuide />
        <GameHUD />
        <Canvas
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
            failIfMajorPerformanceCaveat: false,
          }}
          onCreated={({ gl }) => {
            gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          }}
        >
          <Physics broadphase="SAP" gravity={[0, -6.8, 0]}>
            <App />
          </Physics>
        </Canvas>
      </GameProvider>
    </SoundProvider>
  );
}
