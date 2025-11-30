import { useBox, useRaycastVehicle } from "@react-three/cannon";
import { useFrame, useLoader } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { useControls } from "./useControl";
import { useWheels } from "./useWheels";
import { WheelDebug } from "./WheelDebug";
import { useGameState } from "./GameContext";
import { Vector3 } from "three";

export function Car({ onPositionUpdate, onResetCarReady, onCarDataUpdate }) {
  const { updateSpeed, updateDriftState } = useGameState();

  let mesh = useLoader(
    GLTFLoader,
    process.env.PUBLIC_URL + "/models/car.glb"
  ).scene;
  
  const position = [-1, 0.5, 0.03]; // Vị trí bắt đầu trên đường đua
  const width = 0.15;
  const height = 0.07;
  const front = 0.15;
  const wheelRadius = 0.05;

  const chassisBodyArgs = [width, height, front * 2];
  const initialRotation = Math.PI / 2; // Quay 90 độ sang phải
  const [chassisBody, chassisApi] = useBox(
    () => ({
      args: chassisBodyArgs,
      mass: 250, // Tăng mass để có quán tính lớn hơn, drift dài hơn
      position,
      rotation: [0, initialRotation, 0], // Quay qua phải
    }),
    useRef(null),
  );

  const [wheels, wheelInfos] = useWheels(width, height, front, wheelRadius);

  const [vehicle, vehicleApi] = useRaycastVehicle(
    () => ({
      chassisBody,
      wheelInfos,
      wheels,
    }),
    useRef(null),
  );

  // Lưu vị trí hiện tại của xe
  const currentCarPos = useRef(position);
  const currentVelocity = useRef([0, 0, 0]);
  const currentRotation = useRef(initialRotation);
  
  useEffect(() => {
    if (chassisApi) {
      const unsubscribePos = chassisApi.position.subscribe((pos) => {
        currentCarPos.current = [pos[0], pos[1], pos[2]];
      });
      const unsubscribeVel = chassisApi.velocity.subscribe((vel) => {
        currentVelocity.current = [vel[0], vel[1], vel[2]];
      });
      const unsubscribeRot = chassisApi.rotation.subscribe((rot) => {
        currentRotation.current = rot[1]; // Lấy rotation Y
      });
      return () => {
        unsubscribePos();
        unsubscribeVel();
        unsubscribeRot();
      };
    }
  }, [chassisApi]);
  
  // Function để reset/lật xe lại (phím R)
  const resetCar = () => {
    if (chassisApi) {
      const pos = currentCarPos.current;
      // Reset về vị trí hiện tại nhưng với Y cao hơn một chút để tránh bị kẹt
      chassisApi.position.set(pos[0], pos[1] + 0.5, pos[2]);
      // Reset rotation về đúng hướng (chỉ giữ rotation Y)
      chassisApi.rotation.set(0, initialRotation, 0);
      // Reset velocity để dừng chuyển động
      chassisApi.velocity.set(0, 0, 0);
      chassisApi.angularVelocity.set(0, 0, 0);
    }
  };

  // Function để reset xe về vị trí ban đầu hoàn toàn
  const resetCarToStart = () => {
    if (chassisApi) {
      // Reset về vị trí ban đầu
      chassisApi.position.set(position[0], position[1], position[2]);
      // Reset rotation về đúng hướng
      chassisApi.rotation.set(0, initialRotation, 0);
      // Reset velocity để dừng chuyển động
      chassisApi.velocity.set(0, 0, 0);
      chassisApi.angularVelocity.set(0, 0, 0);
    }
  };

  // Expose reset function cho parent component
  useEffect(() => {
    if (onResetCarReady) {
      onResetCarReady(resetCarToStart);
    }
  }, [chassisApi, onResetCarReady]);

  useControls(vehicleApi, chassisApi, resetCar);

  // Expose car data for drift detection
  const onCarDataUpdateRef = useRef(onCarDataUpdate);
  useEffect(() => {
    onCarDataUpdateRef.current = onCarDataUpdate;
  }, [onCarDataUpdate]);

  // Giới hạn tốc độ của xe, cập nhật speed cho HUD và drift detection
  useFrame(() => {
    if (chassisApi) {
      const velocity = currentVelocity.current;
      const maxSpeed = 5; // Tốc độ tối đa
      const speed = Math.sqrt(velocity[0] ** 2 + velocity[1] ** 2 + velocity[2] ** 2);
      
      // Cập nhật speed cho HUD
      updateSpeed(speed);
      
      // Drift detection - cải thiện logic
      if (speed > 1.5) { // Giảm threshold để dễ detect drift hơn
        const velocityAngle = Math.atan2(velocity[0], velocity[2]);
        const carAngle = currentRotation.current;
        let angleDiff = Math.abs(velocityAngle - carAngle);
        
        // Normalize angle difference to [0, PI]
        if (angleDiff > Math.PI) {
          angleDiff = 2 * Math.PI - angleDiff;
        }
        
        // Xác định đang drift nếu:
        // 1. Góc lệch > 0.2 rad (~11 độ) - giảm threshold
        // 2. Tốc độ đủ cao
        // 3. Có chuyển động ngang (lateral movement)
        const lateralSpeed = Math.sqrt(velocity[0] ** 2 + velocity[2] ** 2);
        const isDrifting = angleDiff > 0.2 && angleDiff < Math.PI - 0.2 && lateralSpeed > 1.0;
        
        if (isDrifting && updateDriftState) {
          updateDriftState(true, angleDiff);
        } else if (updateDriftState) {
          updateDriftState(false, 0);
        }
      } else if (updateDriftState) {
        updateDriftState(false, 0);
      }
      
      // Cập nhật car data cho parent component
      if (onCarDataUpdateRef.current) {
        onCarDataUpdateRef.current({
          velocity: currentVelocity.current,
          rotation: currentRotation.current,
        });
      }
      
      if (speed > maxSpeed) {
        const scale = maxSpeed / speed;
        chassisApi.velocity.set(
          velocity[0] * scale,
          velocity[1] * scale,
          velocity[2] * scale
        );
      }
    }
  });

  // Cập nhật vị trí và rotation của xe để camera có thể follow
  const onPositionUpdateRef = useRef(onPositionUpdate);
  
  useEffect(() => {
    onPositionUpdateRef.current = onPositionUpdate;
  }, [onPositionUpdate]);
  
  useEffect(() => {
    if (chassisApi) {
      let currentPos = [-1, 0.5, 0.03];
      let currentRot = initialRotation;
      
      const unsubscribePos = chassisApi.position.subscribe((pos) => {
        currentPos = [pos[0], pos[1], pos[2]];
        if (onPositionUpdateRef.current) {
          onPositionUpdateRef.current([currentPos[0], currentPos[1], currentPos[2], currentRot]);
        }
      });
      
      const unsubscribeRot = chassisApi.rotation.subscribe((rot) => {
        currentRot = rot[1]; // Lấy rotation Y
        if (onPositionUpdateRef.current) {
          onPositionUpdateRef.current([currentPos[0], currentPos[1], currentPos[2], currentRot]);
        }
      });
      
      return () => {
        unsubscribePos();
        unsubscribeRot();
      };
    }
  }, [chassisApi]);

  useEffect(() => {
    if (mesh) {
      mesh.scale.set(0.13, 0.08, 0.13);
      if (mesh.children && mesh.children.length > 0 && mesh.children[0]) {
        mesh.children[0].position.set(0, 0, 0);
      }
    }
  }, [mesh]);

  return (
    <group ref={vehicle} name="vehicle">
      <group ref={chassisBody} name="chassisBody">
        <primitive
          object={mesh}
          rotation-y={Math.PI}
          position={[0, -0.1, 0]}
        />
          <mesh>
          <boxGeometry args={chassisBodyArgs} />
          <meshBasicMaterial transparent opacity={0.5} />
        </mesh>
      </group>
  
      <WheelDebug wheelRef={wheels[0]} radius={wheelRadius} />
      <WheelDebug wheelRef={wheels[1]} radius={wheelRadius} />
      <WheelDebug wheelRef={wheels[2]} radius={wheelRadius} />
      <WheelDebug wheelRef={wheels[3]} radius={wheelRadius} />
    </group>
  );
  
}