export function CheckpointMarker({ position, id }) {
  // Chỉ hiển thị start/finish line
  if (id !== 0) return null;

  return (
    <>
      {/* Start/Finish line - xoay ngang vuông góc với hướng xe */}
      <mesh 
        position={[position[0], position[1] + 0.15, position[2]]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <boxGeometry args={[1, 0.15, 0.15]} />
        <meshBasicMaterial color="#00ff00" transparent opacity={0.7} />
      </mesh>
      {/* Cột cờ để dễ nhìn - đặt ở 2 bên vạch */}
      <mesh position={[position[0], position[1] + 0.8, position[2] - 0.5]}>
        <boxGeometry args={[0.08, 1.5, 0.08]} />
        <meshBasicMaterial color="#ff0000" />
      </mesh>
      <mesh position={[position[0], position[1] + 0.8, position[2] + 0.5]}>
        <boxGeometry args={[0.08, 1.5, 0.08]} />
        <meshBasicMaterial color="#ff0000" />
      </mesh>
    </>
  );
}

