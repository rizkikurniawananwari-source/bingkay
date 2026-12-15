export interface BlowListenerHandle {
  stop: () => void;
}

/**
 * Listens briefly to the device microphone and triggers `onBlow` when
 * a sustained breath/blow energy spike is detected.
 */
export async function startBlowListener(
  onBlow: () => void,
  onError?: (message: string) => void
): Promise<BlowListenerHandle | null> {
  if (!navigator.mediaDevices?.getUserMedia) {
    onError?.("Mikrofon tidak didukung di browser ini. Ketuk lilin untuk memadamkan.");
    return null;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      stream.getTracks().forEach((t) => t.stop());
      return null;
    }

    const ctx = new AudioCtx();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);
    let stopped = false;
    let rafId = 0;
    let sustainedFrames = 0;

    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(rafId);
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close().catch(() => {});
    };

    const monitor = () => {
      if (stopped) return;
      analyser.getByteFrequencyData(data);
      // Focus on low-mid bins where breath/wind energy concentrates
      let sum = 0;
      const bins = Math.min(28, data.length);
      for (let i = 1; i < bins; i++) sum += data[i];
      const avg = sum / Math.max(1, bins - 1);

      if (avg > 62) {
        sustainedFrames += 1;
        if (sustainedFrames >= 5) {
          stop();
          onBlow();
          return;
        }
      } else {
        sustainedFrames = Math.max(0, sustainedFrames - 1);
      }
      rafId = requestAnimationFrame(monitor);
    };
    monitor();

    return { stop };
  } catch {
    onError?.("Izin mikrofon ditolak. Kamu tetap bisa mengetuk lilin atau tombol Padamkan lilin.");
    return null;
  }
}
