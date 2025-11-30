import { createContext, useContext, useState, useRef } from "react";

const SoundContext = createContext();

export const useSound = () => {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error("useSound must be used within SoundProvider");
  }
  return context;
};

export const SoundProvider = ({ children }) => {
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const audioRef = useRef(null);

  const toggleSound = () => {
    setIsSoundEnabled((prev) => {
      const newValue = !prev;
      if (audioRef.current) {
        if (newValue) {
          audioRef.current.play().catch(() => {});
        } else {
          audioRef.current.pause();
        }
      }
      return newValue;
    });
  };

  return (
    <SoundContext.Provider value={{ isSoundEnabled, toggleSound, audioRef }}>
      {children}
    </SoundContext.Provider>
  );
};

