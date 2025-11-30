import { useFrame } from "@react-three/fiber";
import { useRef, useEffect } from "react";
import { Vector3 } from "three";
import { useGameState } from "./GameContext";

export function CheckpointDetector({ carPosition }) {
  const { onCheckpointPassed } = useGameState();
  const passedCheckpoints = useRef(new Map()); // Dùng Map để lưu thời gian
  const lastCarPosition = useRef(null);
  const isInsideCheckpoint = useRef(false);
  
  // Định nghĩa checkpoint start/finish line
  // Di chuyển xuống và ngược về sau thêm nhiều nữa
  const checkpoints = [
    { id: 0, position: [-2.0, 0, 0.03], radius: 0.5 }, // Start/Finish line - thu nhỏ phạm vi chạm
  ];

  useFrame(() => {
    if (!carPosition || carPosition.length < 3) return;

    const carPos = new Vector3(carPosition[0], carPosition[1], carPosition[2]);

    checkpoints.forEach((checkpoint) => {
      const checkpointPos = new Vector3(
        checkpoint.position[0],
        checkpoint.position[1],
        checkpoint.position[2]
      );
      
      const distance = carPos.distanceTo(checkpointPos);
      const wasInside = isInsideCheckpoint.current;

      if (distance < checkpoint.radius) {
        isInsideCheckpoint.current = true;
        
        // Chỉ trigger khi vừa mới vào checkpoint (không phải đang ở trong)
        if (!wasInside && checkpoint.id === 0) {
          // Kiểm tra xem đã đi qua checkpoint này chưa (tránh trigger nhiều lần)
          const lastPassTime = passedCheckpoints.current.get(checkpoint.id) || 0;
          const currentTime = Date.now();
          
          // Chỉ trigger nếu cách lần trước ít nhất 3 giây (tránh trigger liên tục)
          if (currentTime - lastPassTime > 3000) {
            passedCheckpoints.current.set(checkpoint.id, currentTime);
            onCheckpointPassed(checkpoint.id);
          }
        }
      } else {
        isInsideCheckpoint.current = false;
      }
    });

    lastCarPosition.current = carPos.clone();
  });

  return null;
}

