import { useBox } from "@react-three/cannon";
import { useFrame } from "@react-three/fiber";
import { useRef, useState, useEffect } from "react";
import { Vector3 } from "three";

export function MovingObstacle({ 
  path, 
  speed = 1, 
  size = [0.3, 0.5, 0.3],
  color = "#ff4444",
  onCollision 
}) {
  const [ref, api] = useBox(() => ({
    args: size,
    mass: 100,
    position: path[0],
    type: "Dynamic",
  }));

  const currentPathIndex = useRef(0);
  const direction = useRef(1); // 1 for forward, -1 for backward
  const [position, setPosition] = useState(path[0]);
  const currentPosRef = useRef(new Vector3(path[0][0], path[0][1], path[0][2]));

  // Subscribe to position updates
  useEffect(() => {
    if (api) {
      const unsubscribe = api.position.subscribe((pos) => {
        currentPosRef.current.set(pos[0], pos[1], pos[2]);
        setPosition([pos[0], pos[1], pos[2]]);
      });
      return unsubscribe;
    }
  }, [api]);

  useFrame((state, delta) => {
    if (!api || path.length < 2) return;

    const currentTarget = path[currentPathIndex.current];
    const currentPos = currentPosRef.current;
    const targetPos = new Vector3(currentTarget[0], currentTarget[1], currentTarget[2]);
    
    const distance = currentPos.distanceTo(targetPos);

    if (distance < 0.5) {
      // Đã đến target, chuyển sang điểm tiếp theo
      currentPathIndex.current += direction.current;
      
      // Đảo chiều nếu đến cuối hoặc đầu path
      if (currentPathIndex.current >= path.length - 1) {
        direction.current = -1;
        currentPathIndex.current = path.length - 1;
      } else if (currentPathIndex.current <= 0) {
        direction.current = 1;
        currentPathIndex.current = 0;
      }
    } else {
      // Di chuyển về phía target
      const directionVec = targetPos.clone().sub(currentPos).normalize();
      const moveDistance = speed * delta;
      const newPos = currentPos.clone().add(directionVec.multiplyScalar(moveDistance));
      
      api.position.set(newPos.x, newPos.y, newPos.z);
    }
  });

  return (
    <mesh ref={ref} position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

