export async function waitForArEngine(cancelled: () => boolean): Promise<void> {
  const deadline = Date.now() + 30000;
  while (!cancelled()) {
    const xr = window.XR8;
    if (window.THREE && xr?.Threejs && xr?.XrController &&
        (!xr.isInitialized || xr.isInitialized())) {
      // xrloaded alone does not guarantee that the optional SLAM chunk is ready.
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([
          xr.loadChunk?.("slam"),
          new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error("Engine pelacakan AR gagal dimuat. Periksa koneksi internet lalu coba lagi.")), 30000);
          }),
        ]);
      } finally {
        clearTimeout(timer);
      }
      return;
    }
    if (Date.now() >= deadline) {
      throw new Error("Engine AR gagal dimuat. Periksa koneksi internet lalu coba lagi.");
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

export function arErrorMessage(error: unknown): string {
  const err = error as { type?: string; permission?: string; name?: string; message?: string } | null;
  if (err?.permission === "deviceorientation" || err?.permission === "devicemotion") {
    return "Izinkan akses sensor gerak/orientasi di pengaturan browser, lalu mulai AR kembali.";
  }
  if (err?.permission === "camera" || err?.name === "NotAllowedError") {
    return "Izinkan akses kamera di pengaturan situs browser, lalu mulai AR kembali.";
  }
  if (err?.name === "NotFoundError") return "Kamera tidak ditemukan. Buka halaman ini di ponsel yang memiliki kamera.";
  if (err?.name === "NotReadableError") return "Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.";
  return err?.message || "AR gagal dijalankan. Periksa izin kamera dan sensor gerak, lalu coba lagi.";
}
