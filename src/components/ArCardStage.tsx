import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { waitForArEngine, arErrorMessage } from "../lib/ar-runtime";
import { getPreset } from "../lib/presets";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    THREE: any;
    XR8: any;
    XRExtras: any;
  }
}

interface ArCardStageProps {
  presetKey: string;
  recipient: string;
  message: string;
  footerText?: string;
  previewActive?: boolean;
  onSessionChange?: (running: boolean) => void;
  externalStartSignal?: number;
  externalStopSignal?: number;
}

export function ArCardStage({
  presetKey,
  recipient,
  message,
  footerText = "bingkay.ar",
  previewActive = true,
  onSessionChange,
  externalStartSignal = 0,
  externalStopSignal = 0,
}: ArCardStageProps) {
  const preset = getPreset(presetKey);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardGroupRef = useRef<any>(null);
  const cardTextureRef = useRef<any>(null);
  const animatedRef = useRef<Array<{ object: any; kind: string; phase: number; baseY?: number }>>([]);
  const alignedRef = useRef(false);

  const [xrRunning, setXrRunning] = useState(false);
  const sessionRef = useRef(0);
  const activeRef = useRef(false);
  const startupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cleanupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [statusError, setStatusError] = useState(false);

  const propsRef = useRef({ presetKey, recipient, message, footerText });
  propsRef.current = { presetKey, recipient, message, footerText };

  const drawCardTexture = () => {
    const THREE = window.THREE;
    const tex = cardTextureRef.current;
    if (!THREE || !tex) return;
    const canvas = tex.image as HTMLCanvasElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const cur = getPreset(propsRef.current.presetKey);

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = cur.theme.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = cur.theme.ink;
    ctx.lineWidth = 12;
    ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.fillStyle = cur.theme.ink;
    ctx.textAlign = "center";
    ctx.font = "600 32px Arial";
    ctx.fillText(cur.tag.toUpperCase(), w / 2, 105, w - 100);
    ctx.fillStyle = "#14211f";
    ctx.font = "bold 64px Georgia";
    ctx.fillText("Untuk " + (propsRef.current.recipient.trim() || "Sahabat Spesial"), w / 2, 235, w - 100);
    ctx.fillStyle = "#475569";
    ctx.font = "34px Arial";
    const words = (propsRef.current.message.trim() || cur.defaultMessage).split(/\s+/);
    let line = "";
    let y = 325;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > w - 130 && line) {
        ctx.fillText(line, w / 2, y, w - 130);
        line = word;
        y += 48;
        if (y > h - 170) break;
      } else {
        line = test;
      }
    }
    if (line && y < h - 140) ctx.fillText(line, w / 2, y, w - 130);
    ctx.fillStyle = cur.theme.ink;
    ctx.font = "500 25px Arial";
    ctx.fillText("Dibuat dengan Bingkay AR", w / 2, h - 65);
    tex.needsUpdate = true;
  };

  const positionCardInFrontOfCamera = (camera: any) => {
    const THREE = window.THREE;
    if (!THREE || !cardGroupRef.current || !camera) return;
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
    cardGroupRef.current.position.copy(camera.position).add(forward.multiplyScalar(1.45));
    cardGroupRef.current.quaternion.copy(camera.quaternion);
  };

  const disposeWorldCard = () => {
    const group = cardGroupRef.current;
    if (!group) return;
    try {
      window.XR8?.Threejs?.xrScene?.()?.scene?.remove(group);
    } catch {}
    group.traverse((node: any) => {
      node.geometry?.dispose?.();
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      mats.forEach((m: any) => {
        m?.map?.dispose?.();
        m?.dispose?.();
      });
    });
    cardGroupRef.current = null;
    cardTextureRef.current = null;
    animatedRef.current = [];
  };

  const buildPresetEffect = (THREE: any, key: string) => {
    const group = new THREE.Group();
    const material = (color: number, options: Record<string, unknown> = {}) =>
      new THREE.MeshBasicMaterial({ color, ...options });
    const add = (geometry: any, mat: any, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.set(x, y, z);
      group.add(mesh);
      return mesh;
    };
    const floating = (color: number, x: number, y: number, z: number, size = 0.025, kind = "float") => {
      const object = add(new THREE.SphereGeometry(size, 12, 10), material(color), x, y, z);
      animatedRef.current.push({ object, kind, phase: Math.random() * Math.PI * 2, baseY: y });
      return object;
    };

    if (key === "interactive") {
      const colors = [0xf97316, 0x14b8a6, 0x8b5cf6, 0xfacc15];
      for (let i = 0; i < 18; i++) {
        const piece = add(
          new THREE.BoxGeometry(0.025, 0.012, 0.008),
          material(colors[i % colors.length]),
          (Math.random() - 0.5) * 0.9,
          (Math.random() - 0.5) * 1.2,
          0.14
        );
        piece.rotation.z = Math.random() * Math.PI;
        animatedRef.current.push({ object: piece, kind: "confetti", phase: Math.random() * 6, baseY: piece.position.y });
      }
    } else if (key === "songs") {
      const record = new THREE.Group();
      record.position.set(0.48, 0.2, 0.09);
      group.add(record);
      const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.024, 48), material(0x171923));
      disk.rotation.x = Math.PI / 2;
      record.add(disk);
      const label = new THREE.Mesh(new THREE.CircleGeometry(0.07, 36), material(0xc4b5fd));
      label.position.z = 0.016;
      record.add(label);
      animatedRef.current.push({ object: record, kind: "spin", phase: 0 });
    } else if (key === "birthday") {
      [0xffedd5, 0xfecaca, 0xfde68a].forEach((color, i) =>
        add(new THREE.CylinderGeometry(0.19 - i * 0.03, 0.19 - i * 0.03, 0.1, 28), material(color), 0.48, -0.46 + i * 0.1, 0.1 + i * 0.02)
      );
      for (let i = 0; i < 3; i++) {
        add(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 10), material(0xffffff), 0.39 + i * 0.09, -0.16, 0.13);
        floating(0xfb923c, 0.39 + i * 0.09, -0.08, 0.13, 0.025, "pulse");
      }
    } else if (key === "graduation") {
      const cap = new THREE.Group();
      cap.position.set(0.46, 0.28, 0.12);
      cap.rotation.z = -0.12;
      group.add(cap);
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.3, 0.035), material(0x1e1b4b));
      board.rotation.z = Math.PI / 4;
      cap.add(board);
      floating(0xfbbf24, 0.56, 0.02, 0.14, 0.028);
    } else {
      for (let i = 0; i < 10; i++) {
        floating(getPreset(key).theme.glow, (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 1.1, 0.12);
      }
    }
    return group;
  };

  const createWorldCard = () => {
    const THREE = window.THREE;
    const { scene, camera, renderer } = window.XR8.Threejs.xrScene();
    if (!scene || !camera) throw new Error("Scene AR belum siap.");
    if (renderer) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;
    }

    const group = new THREE.Group();
    cardGroupRef.current = group;

    const cardCanvas = document.createElement("canvas");
    cardCanvas.width = 1024;
    cardCanvas.height = 1365;
    const tex = new THREE.CanvasTexture(cardCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    cardTextureRef.current = tex;
    drawCardTexture();

    const cardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.96),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    group.add(cardMesh);

    const cur = getPreset(propsRef.current.presetKey);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.49, 0.012, 16, 96),
      new THREE.MeshBasicMaterial({ color: cur.theme.glow, transparent: true, opacity: 0.9, depthWrite: false })
    );
    halo.position.z = -0.04;
    group.add(halo);
    group.add(buildPresetEffect(THREE, cur.key));

    positionCardInFrontOfCamera(camera);
    scene.add(group);
  };

  const clearStartupTimer = () => {
    if (startupTimerRef.current) clearTimeout(startupTimerRef.current);
    startupTimerRef.current = null;
  };

  const releaseEngine = () => {
    disposeWorldCard();
    try { window.XR8?.stop?.(); } catch {}
    try { window.XR8?.clearCameraPipelineModules?.(); } catch {}
    canvasRef.current?.remove();
    canvasRef.current = null;
  };

  const stopXr = () => {
    sessionRef.current += 1;
    activeRef.current = false;
    clearStartupTimer();
    if (cleanupTimerRef.current) clearTimeout(cleanupTimerRef.current);
    cleanupTimerRef.current = null;
    releaseEngine();
    document.body.classList.remove("ar-fullscreen-lock");
    alignedRef.current = false;
    setXrRunning(false);
    setStatusMsg(null);
    setStatusError(false);
    onSessionChange?.(false);
  };

  const failSession = (session: number, error: unknown) => {
    if (session !== sessionRef.current || !activeRef.current) return;
    activeRef.current = false;
    sessionRef.current += 1;
    clearStartupTimer();
    // Engine callbacks may still be iterating their modules. Tear down after dispatch.
    cleanupTimerRef.current = setTimeout(() => {
      cleanupTimerRef.current = null;
      releaseEngine();
    }, 0);
    document.body.classList.remove("ar-fullscreen-lock");
    setXrRunning(false);
    setStatusError(true);
    setStatusMsg(arErrorMessage(error));
    onSessionChange?.(false);
  };

  const startXr = async () => {
    if (activeRef.current) return;
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setStatusError(true);
      setStatusMsg("Kamera AR membutuhkan HTTPS atau localhost pada browser yang mendukung WebGL.");
      return;
    }
    if (cleanupTimerRef.current) {
      clearTimeout(cleanupTimerRef.current);
      cleanupTimerRef.current = null;
      releaseEngine();
    }
    const session = ++sessionRef.current;
    activeRef.current = true;
    setStatusError(false);
    setStatusMsg("Menyiapkan engine AR?");
    setXrRunning(true);
    document.body.classList.add("ar-fullscreen-lock");
    onSessionChange?.(true);
    alignedRef.current = false;

    try {
      // iOS requires this request while the start click still has user activation.
      const orientation = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<string>;
      };
      const permission = orientation?.requestPermission?.();
      if (permission && await permission !== "granted") {
        throw { type: "permission", permission: "deviceorientation" };
      }
      if (session !== sessionRef.current) return;
      await waitForArEngine(() => session !== sessionRef.current);
      if (session !== sessionRef.current) return;
      // XR8 may reparent its canvas. Keep it outside React's managed children.
      const canvas = document.createElement("canvas");
      canvas.id = "camerafeed";
      canvas.className = "bingkay-ar-camera";
      canvas.setAttribute("aria-label", "Tampilan kamera AR Bingkay AR");
      canvas.addEventListener("click", recenterCard);
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        failSession(session, new Error("Tampilan 3D terputus. Coba mulai AR kembali."));
      });
      document.body.appendChild(canvas);
      canvasRef.current = canvas;
      setStatusMsg("Meminta izin kamera dan menyiapkan AR?");
      startupTimerRef.current = setTimeout(() => {
        failSession(session, new Error("Kamera AR belum merespons. Periksa izin kamera dan sensor gerak, lalu coba lagi."));
      }, 45000);
      const XR8 = window.XR8;
      XR8.XrController.configure({ disableWorldTracking: false, enableWorldPoints: true, scale: "absolute" });
      XR8.clearCameraPipelineModules?.();

      const modules: any[] = [
        XR8.GlTextureRenderer.pipelineModule(),
        XR8.Threejs.pipelineModule(),
        XR8.XrController.pipelineModule(),
      ];
      if (window.XRExtras?.FullWindowCanvas) {
        modules.push(window.XRExtras.FullWindowCanvas.pipelineModule());
      }
      modules.push({
        name: "bingkay-world-card",
        onCameraStatusChange: ({ status }: { status: string }) => {
          if (session !== sessionRef.current || !activeRef.current) return;
          if (status === "requesting") setStatusMsg("Izinkan akses kamera di browser…");
          else if (status === "hasStream") setStatusMsg("Kamera terhubung. Mengaktifkan pelacakan AR…");
          else if (status === "hasVideo") setStatusMsg("Arahkan kamera ke sekitar untuk menyiapkan kartu?");
          else if (status === "failed") {
            failSession(session, { type: "permission", permission: "camera" });
          }
        },
        onStart: ({ canvasWidth, canvasHeight }: { canvasWidth?: number; canvasHeight?: number }) => {
          if (session !== sessionRef.current || !activeRef.current) return;
          const { camera, renderer } = XR8.Threejs.xrScene() || {};
          if (renderer && canvasWidth && canvasHeight) {
            renderer.setSize(canvasWidth, canvasHeight, false);
          }
          if (camera) {
            camera.position.set(0, 1.35, 0);
            camera.quaternion.identity();
            XR8.XrController.updateCameraProjectionMatrix({ origin: camera.position, facing: camera.quaternion });
          }
          createWorldCard();
          clearStartupTimer();
          setStatusMsg(null);
        },
        onUpdate: () => {
          if (session !== sessionRef.current || !activeRef.current) return;
          const now = performance.now() / 1000;
          if (!alignedRef.current && cardGroupRef.current) {
            const { camera } = XR8.Threejs.xrScene() || {};
            if (camera && (Math.abs(camera.quaternion.x) > 0.02 || Math.abs(camera.quaternion.y) > 0.02)) {
              positionCardInFrontOfCamera(camera);
              alignedRef.current = true;
            }
          }
          animatedRef.current.forEach(({ object, kind, phase, baseY = 0 }) => {
            if (kind === "spin") object.rotation.z = now * 1.25;
            if (kind === "float") object.position.y = baseY + Math.sin(now * 1.6 + phase) * 0.035;
            if (kind === "confetti") {
              object.position.y = baseY + Math.sin(now * 1.4 + phase) * 0.06;
              object.rotation.z += 0.01;
            }
            if (kind === "pulse") object.scale.setScalar(0.85 + (Math.sin(now * 5 + phase) + 1) * 0.2);
          });
        },
        onException: (err: any) => {
          failSession(session, err);
        },
      });

      XR8.addCameraPipelineModules(modules);
      await XR8.run({
        canvas,
        cameraConfig: { direction: XR8.XrConfig.camera().BACK },
        allowedDevices: XR8.XrConfig.device().ANY,
        glContextConfig: { antialias: true, powerPreference: "high-performance" },
      });
    } catch (err: any) {
      failSession(session, err);
    }
  };

  useEffect(() => {
    if (externalStartSignal > 0) startXr();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalStartSignal]);

  useEffect(() => {
    if (externalStopSignal > 0) stopXr();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalStopSignal]);

  useEffect(() => {
    drawCardTexture();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipient, message, presetKey]);

  useEffect(() => {
    return () => stopXr();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const recenterCard = () => {
    const { camera } = window.XR8?.Threejs?.xrScene?.() || {};
    if (camera) {
      positionCardInFrontOfCamera(camera);
      alignedRef.current = true;
    }
  };

  const sessionUi = (
    <>
      {statusMsg && (
        <div
          className="small text-center"
          role="status"
          aria-live="polite"
          style={{
            position: "absolute",
            zIndex: 1090,
            top: 14,
            left: 14,
            right: 14,
            background: statusError ? "rgba(153,27,27,.92)" : "rgba(15,23,42,.82)",
            color: "white",
            padding: "8px 12px",
            borderRadius: "8px",
          }}
        >
          {statusMsg}
        </div>
      )}

      {xrRunning && (
        <div
          style={{
            position: "fixed",
            zIndex: 1090,
            left: 16,
            right: 16,
            bottom: "max(18px, env(safe-area-inset-bottom))",
            display: "flex",
            justifyContent: "space-between",
            gap: 10,
            pointerEvents: "none",
          }}
        >
          <button
            type="button"
            className="btn btn-outline-light btn-sm px-3 py-2"
            style={{ pointerEvents: "auto", backdropFilter: "blur(8px)", background: "rgba(15,23,42,.68)" }}
            onClick={recenterCard}
          >
            Posisikan Ulang Kartu
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm px-3 py-2"
            style={{ pointerEvents: "auto" }}
            onClick={stopXr}
          >
            Hentikan AR
          </button>
        </div>
      )}

    </>
  );

  return (
    <>
    <div className={`ar-stage ${previewActive && !xrRunning ? "is-ar-active" : ""}`}>
      {!xrRunning && sessionUi}
      {!xrRunning && (
        <>
          <div className="ar-hologram" aria-live="polite">
            <div className="ar-float-object flex-column text-center">
              <div className="fw-bold small" style={{ color: "var(--accent)" }}>
                {preset.caption}
              </div>
              <div className="meta-line">{preset.sub}</div>
            </div>
          </div>

          <div className="ar-card-surface">
            <div className="meta-line mb-2">{preset.title}</div>
            <h3 className="font-display h4 fw-bold mb-2">
              Untuk {recipient.trim() || "Sahabat Spesial"}
            </h3>
            <p className="text-secondary small mb-3">{message.trim() || preset.defaultMessage}</p>
            <div className="pt-3 border-top d-flex justify-content-between align-items-center meta-line">
              <span>Scan QR atau klik link WA</span>
              <span className="font-mono-num">{footerText}</span>
            </div>
          </div>
        </>
      )}
    </div>
    {xrRunning && createPortal(
      <div className="bingkay-ar-overlay">{sessionUi}</div>, document.body
    )}
    </>
  );
}
