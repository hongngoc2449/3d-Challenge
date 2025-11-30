import {
    Environment,
    OrbitControls,
    PerspectiveCamera,
  } from "@react-three/drei";
  import { Suspense, useState, useEffect } from "react";
  import { Car } from "./Car";
  import { Ground } from "./Ground";
  import { Track } from "./Track";
  import { BackgroundSound } from "./BackgroundSound";
  import { CameraController } from "./CameraController";
  import { useCameraMode } from "./useCameraMode";
  import { useGameState } from "./GameContext";
  import { CheckpointDetector } from "./CheckpointDetector";
  
  export function App() {
    const [cameraMode, setCameraMode] = useCameraMode();
    const [carPosition, setCarPosition] = useState([-1, 0.5, 0.03, Math.PI / 2]);
    const [carData, setCarData] = useState({ velocity: [0, 0, 0], rotation: Math.PI / 2 });
    const { gameState, startGame, speed, setResetCarFunction } = useGameState();

    // Tự động bắt đầu game khi người dùng bắt đầu di chuyển
    useEffect(() => {
      if (gameState === "ready" && speed > 0.1) {
        startGame();
      }
    }, [speed, gameState, startGame]);

    return (
      <Suspense fallback={null}>
        <BackgroundSound />
        
        <Environment
          files={process.env.PUBLIC_URL + "/textures/envmap.hdr"}
          background={"both"}
        />
  
        <PerspectiveCamera makeDefault position={[2, 2, 0.03]} fov={40} />
        {cameraMode === "top" && (
          <OrbitControls 
            target={[-1, 0.5, 0.03]}
            minDistance={0.1}
            maxDistance={Infinity}
            minPolarAngle={0}
            maxPolarAngle={Math.PI}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
          />
        )}
        
        <CameraController carPosition={carPosition} cameraMode={cameraMode} />

        {/* Cải thiện lighting */}
        <ambientLight intensity={1.0} />
        <directionalLight position={[10, 10, 5]} intensity={1.2} castShadow />
        <directionalLight position={[-10, 5, -5]} intensity={0.5} />
        <pointLight position={[0, 10, 0]} intensity={0.3} />
  
        <Track />
        <Ground />
        <Car 
          onPositionUpdate={setCarPosition} 
          onResetCarReady={setResetCarFunction}
          onCarDataUpdate={setCarData}
        />
        <CheckpointDetector carPosition={carPosition} />
      </Suspense>
    );
  }