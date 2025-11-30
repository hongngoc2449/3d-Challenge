import { useEffect, useRef } from "react";
import { useSound } from "./SoundContext";

export function BackgroundSound() {
  const { isSoundEnabled, audioRef } = useSound();
  const hasStartedRef = useRef(false);

  useEffect(() => {
    const audio = new Audio(process.env.PUBLIC_URL + "/assets/background-sound.mp3");
    audio.loop = true;
    audio.volume = 0.5; // Điều chỉnh volume (0.0 - 1.0)
    audioRef.current = audio;

    // Hàm để phát audio
    const playAudio = async () => {
      if (hasStartedRef.current || !isSoundEnabled) return;
      
      try {
        await audio.play();
        hasStartedRef.current = true;
      } catch (error) {
        // Autoplay bị chặn, sẽ phát khi có user interaction
      }
    };

    // Thử phát ngay khi load nếu sound được bật
    if (isSoundEnabled) {
      playAudio();
    }

    // Lắng nghe các sự kiện user interaction để tự động phát
    const events = ['click', 'touchstart', 'keydown', 'mousemove'];
    const startAudioOnInteraction = () => {
      if (!hasStartedRef.current && isSoundEnabled) {
        playAudio();
      }
    };

    events.forEach(event => {
      window.addEventListener(event, startAudioOnInteraction, { once: true });
    });

    // Xử lý khi sound được bật/tắt
    if (audioRef.current) {
      if (isSoundEnabled && hasStartedRef.current) {
        audioRef.current.play().catch(() => {});
      } else if (!isSoundEnabled) {
        audioRef.current.pause();
      }
    }

    return () => {
      // Dọn dẹp khi component unmount
      events.forEach(event => {
        window.removeEventListener(event, startAudioOnInteraction);
      });
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [isSoundEnabled, audioRef]);

  return null; // Component này không render gì
}

