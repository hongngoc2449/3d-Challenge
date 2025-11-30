import { useBox } from "@react-three/cannon";
import { useRef } from "react";

export function Checkpoint({ position, scale, onCheckpointPassed, checkpointId }) {
  const [ref] = useBox(
    () => ({
      args: scale,
      position,
      type: "Static",
      isTrigger: true,
      sensor: true, // Không có collision, chỉ detect
    }),
    useRef(null)
  );

  return (
    <mesh ref={ref} position={position} visible={false}>
      <boxGeometry args={scale} />
      <meshBasicMaterial transparent opacity={0} />
    </mesh>
  );
}

