import { useEffect, useState, useRef } from "react";

export const useControls = (vehicleApi, chassisApi, onReset) => {
  let [controls, setControls] = useState({
    // w: boolean,   
    // a: boolean,   
    // s: boolean,   
    // d: boolean,   
    // r: boolean,   
  });
  
  const resetTriggered = useRef(false);

  useEffect(() => {
    const keyDownPressHandler = (e) => {
      const key = e.key.toLowerCase();
      setControls((controls) => ({ 
        ...controls, 
        [key]: true 
      }));
      
      // Reset xe khi nhấn R (chỉ một lần)
      if (key === 'r' && onReset && !resetTriggered.current) {
        resetTriggered.current = true;
        onReset();
      }
    }

    const keyUpPressHandler = (e) => {
      const key = e.key.toLowerCase();
      setControls((controls) => ({ 
        ...controls, 
        [key]: false 
      }));
      
      // Reset flag khi thả phím R
      if (key === 'r') {
        resetTriggered.current = false;
      }
    }
  
    window.addEventListener("keydown", keyDownPressHandler);
    window.addEventListener("keyup", keyUpPressHandler);
    return () => {
      window.removeEventListener("keydown", keyDownPressHandler);
      window.removeEventListener("keyup", keyUpPressHandler);
    }
  }, []);

  useEffect(() => {
    if (controls.w) {
      vehicleApi.applyEngineForce(100, 2); // Tăng lực để dễ drift hơn
      vehicleApi.applyEngineForce(100, 3);
    } else if (controls.s) {
      vehicleApi.applyEngineForce(-80, 2);
      vehicleApi.applyEngineForce(-80, 3);
    } else {
      vehicleApi.applyEngineForce(0, 2);
      vehicleApi.applyEngineForce(0, 3);
    }

    if (controls.a) {
      vehicleApi.setSteeringValue(0.5, 2); // Tăng steering angle để dễ drift hơn
      vehicleApi.setSteeringValue(0.5, 3);
      vehicleApi.setSteeringValue(-0.15, 0);
      vehicleApi.setSteeringValue(-0.15, 1);
    } else if (controls.d) {
      vehicleApi.setSteeringValue(-0.5, 2);
      vehicleApi.setSteeringValue(-0.5, 3);
      vehicleApi.setSteeringValue(0.15, 0);
      vehicleApi.setSteeringValue(0.15, 1);
    } else {
      for(let i = 0; i < 4; i++) {
        vehicleApi.setSteeringValue(0, i);
      }
    }
  }, [controls, vehicleApi, chassisApi]);

  return controls;
}