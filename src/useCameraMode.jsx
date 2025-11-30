import { useEffect, useState } from "react";

export const useCameraMode = () => {
  const [cameraMode, setCameraMode] = useState("top"); // "top" hoặc "follow"

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key.toLowerCase() === "c") {
        setCameraMode((prev) => (prev === "top" ? "follow" : "top"));
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, []);

  return [cameraMode, setCameraMode];
};

