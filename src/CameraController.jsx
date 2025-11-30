import { useFrame, useThree } from "@react-three/fiber";
import { useRef, useEffect } from "react";
import { Vector3 } from "three";

export function CameraController({ carPosition, cameraMode }) {
  const { camera } = useThree();
  const cameraRef = useRef(camera);
  const targetPosition = useRef(new Vector3());
  const currentPosition = useRef(new Vector3());
  const currentLookAt = useRef(new Vector3());
  const velocity = useRef(new Vector3());
  const lookAtVelocity = useRef(new Vector3());
  const lastDelta = useRef(0.016); // Giả định 60fps

  // Vị trí camera mặc định (nhìn về phía xe từ bên phải)
  const topDownPosition = new Vector3(2, 2, 0.03);
  const topDownTarget = new Vector3(-1, 0.5, 0.03);

  useEffect(() => {
    if (!camera) return;
    
    cameraRef.current = camera;
    currentPosition.current.copy(camera.position);
    if (cameraMode === "top") {
      // Chỉ set vị trí ban đầu một lần khi chuyển sang top mode
      // Sau đó để OrbitControls tự do điều khiển
      camera.position.copy(topDownPosition);
      camera.lookAt(topDownTarget);
      currentPosition.current.copy(camera.position);
      targetPosition.current.copy(topDownPosition);
      currentLookAt.current.copy(topDownTarget);
    }
  }, [camera, cameraMode]);

  useFrame((state, delta) => {
    if (!camera) return;
    
    // Smooth delta time để tránh rung giật
    const smoothDelta = lastDelta.current * 0.8 + Math.min(delta, 0.1) * 0.2;
    lastDelta.current = smoothDelta;
    
    if (cameraMode === "follow" && carPosition && carPosition.length >= 3) {
      // Góc nhìn từ sau xe (third-person) - với smoothing để tránh giật
      const offset = new Vector3(0, 1.5, 3); // Offset phía sau và trên xe
      const carPos = new Vector3(
        carPosition[0],
        carPosition[1],
        carPosition[2]
      );

      // Tính toán vị trí camera dựa trên vị trí và rotation của xe
      const carRotation = carPosition[3] || 0; // Rotation Y
      
      // Áp dụng rotation cho offset
      const rotatedOffset = offset.clone();
      rotatedOffset.applyAxisAngle(new Vector3(0, 1, 0), carRotation);

      // Tính toán target position
      const targetCameraPos = carPos.clone().add(rotatedOffset);
      targetPosition.current.copy(targetCameraPos);
      
      // Sử dụng exponential smoothing với damping để tránh rung giật
      const damping = 0.15; // Hệ số damping (thấp hơn = mượt hơn nhưng chậm hơn)
      const alpha = 1 - Math.exp(-smoothDelta * damping * 20);
      
      // Smooth interpolation với exponential smoothing
      currentPosition.current.lerp(targetPosition.current, alpha);
      camera.position.copy(currentPosition.current);

      // Smooth interpolation cho look at với exponential smoothing
      const lookAtTarget = carPos.clone();
      lookAtTarget.y += 0.3; // Nhìn vào phần trên của xe
      currentLookAt.current.lerp(lookAtTarget, alpha);
      camera.lookAt(currentLookAt.current);
    }
    // Top mode: Không can thiệp vào camera, để OrbitControls tự do điều khiển
  });

  return null;
}

