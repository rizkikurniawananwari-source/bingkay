import { buildCardOrnament, getCardInteractionMeta } from "../lib/card-ornament";
import { renderCardCanvas, type CardDesignConfig } from "../lib/card-texture";
import { arAudio } from "../lib/ar-audio";
import { startBlowListener, type BlowListenerHandle } from "../lib/blow-detector";
import { GiftStoryChapters, type GalleryPhotoItem, type StoryChapter } from "./GiftStoryFlow";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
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

export interface ArCardStageHandle {
  start: () => Promise<void>;
  stop: () => void;
}

interface ArCardStageProps {
  ref?: Ref<ArCardStageHandle>;
  presetKey: string;
  recipient: string;
  sender?: string;
  message: string;
  closingNote?: string;
  galleryPhotos?: GalleryPhotoItem[];
  footerText?: string;
  design?: Partial<CardDesignConfig>;
  previewActive?: boolean;
  onSessionChange?: (running: boolean) => void;
}

export function ArCardStage({
  ref,
  presetKey,
  recipient,
  sender = "Pengirim Bingkay",
  message,
  closingNote,
  galleryPhotos,
  footerText = "bingkay.ar",
  design,
  previewActive = true,
  onSessionChange,
}: ArCardStageProps) {
  const preset = getPreset(presetKey);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardGroupRef = useRef<any>(null);
  const messagePanelRef = useRef<any>(null);
  const cardTextureRef = useRef<any>(null);
  const animatedRef = useRef<Array<{ object: any; kind: string; phase: number; baseY?: number }>>([]);
  const interactionRef = useRef<{
    group: any;
    reveal: (progress: number) => void;
    update?: (now: number, progress: number) => void;
    durationMs: number;
    started: number | null;
  } | null>(null);
  const [opened, setOpened] = useState(false);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [micListening, setMicListening] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [storyChapter, setStoryChapter] = useState<StoryChapter | null>(null);
  const blowHandleRef = useRef<BlowListenerHandle | null>(null);
  const activeOrnamentKey = design?.ornamentKey || preset.key;
  const interactionMeta = getCardInteractionMeta(activeOrnamentKey);
  const alignedRef = useRef(false);

  const [xrRunning, setXrRunning] = useState(false);
  const sessionRef = useRef(0);
  const activeRef = useRef(false);
  const startupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cleanupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [statusError, setStatusError] = useState(false);

  const propsRef = useRef({ presetKey, recipient, message, footerText, design });
  propsRef.current = { presetKey, recipient, message, footerText, design };
  const photoImgRef = useRef<HTMLImageElement | null>(null);

  const drawCardTexture = () => {
    const THREE = window.THREE;
    const tex = cardTextureRef.current;
    if (!THREE || !tex) return;
    const canvas = tex.image as HTMLCanvasElement;
    const cur = getPreset(propsRef.current.presetKey);
    const concealed = interactionRef.current !== null && interactionRef.current.started === null;
    if (messagePanelRef.current) messagePanelRef.current.visible = !concealed;
    renderCardCanvas(
      canvas,
      {
        presetKey: cur.key,
        recipient: propsRef.current.recipient,
        message: propsRef.current.message,
        footerText: propsRef.current.footerText || "Dibuat dengan Bingkay AR",
        ...propsRef.current.design,
      },
      { concealed, photoImage: photoImgRef.current }
    );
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
    interactionRef.current?.group?.userData?.cancelGlb?.();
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

    // Ensure 3-point PBR lighting + warm hero light exists in the XR8 scene for Blender GLB models
    if (!scene.getObjectByName("bingkay-pbr-lights")) {
      const lights = new THREE.Group();
      lights.name = "bingkay-pbr-lights";
      lights.add(new THREE.HemisphereLight(0xfff8eb, 0x1e293b, 1.4));
      const key = new THREE.DirectionalLight(0xfff0d4, 2.2);
      key.position.set(2.4, 3.4, 3.2);
      lights.add(key);
      const rim = new THREE.DirectionalLight(0x93c5fd, 1.15);
      rim.position.set(-2.6, 1.8, -1.6);
      lights.add(rim);
      const hero = new THREE.PointLight(0xffd79a, 2.0, 4.0);
      hero.position.set(0.2, 0.35, 1.2);
      lights.add(hero);
      scene.add(lights);
    }

    const cardCanvas = document.createElement("canvas");
    cardCanvas.width = 1024;
    cardCanvas.height = 1365;
    const tex = new THREE.CanvasTexture(cardCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    cardTextureRef.current = tex;

    const cardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.96),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    cardMesh.scale.setScalar(.45);
    cardMesh.position.set(0,.46,-.12);
    cardMesh.visible = false;
    messagePanelRef.current = cardMesh;
    group.add(cardMesh);

    const cur = getPreset(propsRef.current.presetKey);
    const activeOrnamentKey = propsRef.current.design?.ornamentKey || cur.key;
    const ornament = buildCardOrnament(THREE, activeOrnamentKey, (object, kind) => {
      animatedRef.current.push({ object, kind, phase: Math.random() * Math.PI * 2, baseY: object.position.y });
    });
    const scaleMul = propsRef.current.design?.ornamentScale ?? 1;
    ornament.group.scale.setScalar(0.28 * scaleMul);
    ornament.group.position.set(
      0,
      propsRef.current.design?.ornamentY ?? -0.10,
      propsRef.current.design?.ornamentZ ?? 0.045
    );
    group.add(ornament.group);
    interactionRef.current = {
      group: ornament.group,
      reveal: ornament.reveal,
      update: ornament.update,
      durationMs: ornament.durationMs,
      started: null,
    };
    drawCardTexture();
    setReady(true);

    positionCardInFrontOfCamera(camera);
    scene.add(group);
  };

  const clearStartupTimer = () => {
    if (startupTimerRef.current) clearTimeout(startupTimerRef.current);
    startupTimerRef.current = null;
  };

  const releaseEngine = () => {
    arAudio.stopLoop();
    blowHandleRef.current?.stop();
    blowHandleRef.current = null;
    setMicListening(false);
    setPinModalOpen(false);
    setPinUnlocked(false);
    setStoryChapter(null);
    interactionRef.current = null;
    setOpened(false);
    setReady(false);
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
    setStatusMsg("Menyiapkan engine AR...");
    setXrRunning(true);
    document.body.classList.add("ar-fullscreen-lock");
    onSessionChange?.(true);
    alignedRef.current = false;

    try {
      // iOS requires this request while the start click still has user activation.
      const orientation = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<string>;
      };
      const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      const permission = isIos ? orientation?.requestPermission?.() : undefined;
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
      let swipeStartY: number | null = null;
      let swipeStartAt = 0;
      canvas.addEventListener("pointerdown", (event) => {
        swipeStartY = event.clientY;
        swipeStartAt = performance.now();
      });
      canvas.addEventListener("pointerup", (event) => {
        if (swipeStartY === null) return;
        const dy = event.clientY - swipeStartY;
        const dt = performance.now() - swipeStartAt;
        swipeStartY = null;
        const curKey = propsRef.current.design?.ornamentKey || getPreset(propsRef.current.presetKey).key;
        // Swipe up gesture for Graduation toga toss
        if (curKey === "graduation" && dy < -55 && dt < 500) {
          if (interactionRef.current?.started === null) {
            activateOrnament();
          }
        }
      });
      canvas.addEventListener("click", (event) => {
        const interaction = interactionRef.current;
        const target = cardGroupRef.current ?? interaction?.group;
        if (!interaction || !target) return;
        const camera = window.XR8.Threejs.xrScene()?.camera;
        if (!camera) return;
        const bounds = canvas.getBoundingClientRect();
        const ray = new window.THREE.Raycaster();
        ray.setFromCamera(
          {
            x: (2 * (event.clientX - bounds.left)) / bounds.width - 1,
            y: 1 - (2 * (event.clientY - bounds.top)) / bounds.height,
          },
          camera
        );
        if (ray.intersectObject(target, true).length) activateOrnament();
      });
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        failSession(session, new Error("Tampilan 3D terputus. Coba mulai AR kembali."));
      });
      document.body.appendChild(canvas);
      canvasRef.current = canvas;
      setStatusMsg("Meminta izin kamera dan menyiapkan AR...");
      startupTimerRef.current = setTimeout(() => {
        failSession(session, new Error("Kamera AR belum merespons. Periksa izin kamera dan sensor gerak, lalu coba lagi."));
      }, 45000);
      const XR8 = window.XR8;
      let desktopSession = false;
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
          if (status === "hasDesktop3D") desktopSession = true;
          if (status === "requesting") setStatusMsg("Izinkan akses kamera di browser…");
          else if (status === "hasStream") setStatusMsg("Kamera terhubung. Mengaktifkan pelacakan AR…");
          else if (status === "hasVideo") setStatusMsg("Arahkan kamera ke sekitar untuk menyiapkan kartu...");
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
          setStatusMsg(desktopSession ? "Pratinjau 3D desktop. Buka di ponsel untuk AR kamera." : null);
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
          const interaction = interactionRef.current;
          if (interaction) {
            const progress =
              interaction.started !== null
                ? Math.min(1, (performance.now() - interaction.started) / interaction.durationMs)
                : 0;
            if (interaction.started !== null) {
              interaction.reveal(progress);
            }
            interaction.update?.(now, progress);

            // 2-beat cinematic message panel reveal in live WebAR
            const panel = messagePanelRef.current;
            if (panel) {
              const unlockedAlways = propsRef.current.design?.revealLocked === false;
              const show = unlockedAlways || (interaction.started !== null && progress >= 0.42);
              panel.visible = show;
              if (show) {
                const panelP = unlockedAlways && interaction.started === null ? 1 : Math.min(1, (progress - 0.42) / 0.58);
                const ease = 1 - Math.pow(1 - Math.max(0, panelP), 3);
                panel.scale.setScalar(Math.max(0.001, 0.45 * ease));
                panel.position.y = 0.34 + 0.14 * ease + Math.sin(now * 1.8) * 0.01;
              }
            }
          }
          animatedRef.current.forEach(({ object, kind, phase, baseY = 0 }) => {
            if (kind === "spin") object.rotation.z = now * 1.25;
            if (kind === "scan") object.position.y = baseY + Math.sin(now * 2.4) * .075;
            if (kind === "travel") object.userData.route.getPointAt((1 - Math.cos(now * .9)) / 2, object.position);
            if (kind === "sway") object.rotation.z = Math.sin(now * 1.7 + phase) * .14;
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
        glContextConfig: { antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true },
      });
    } catch (err: any) {
      failSession(session, err);
    }
  };

  useImperativeHandle(ref, () => ({ start: startXr, stop: stopXr }));

  useEffect(() => {
    const photoUrl = design?.photoDataUrl;
    if (!photoUrl) {
      photoImgRef.current = null;
      drawCardTexture();
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      photoImgRef.current = img;
      drawCardTexture();
    };
    img.src = photoUrl;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [design?.photoDataUrl]);

  useEffect(() => {
    drawCardTexture();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipient, message, presetKey, footerText, design]);

  useEffect(() => {
    return () => stopXr();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerRevealNow = () => {
    const interaction = interactionRef.current;
    if (!interaction) return;
    blowHandleRef.current?.stop();
    blowHandleRef.current = null;
    setMicListening(false);
    interaction.started = performance.now();
    setOpened(true);
    const curKey = propsRef.current.design?.ornamentKey || getPreset(propsRef.current.presetKey).key;
    arAudio.playThemeReveal(curKey);
    drawCardTexture();
  };

  const activateOrnament = () => {
    const interaction = interactionRef.current;
    if (!interaction) return;
    if (interaction.started !== null) {
      interaction.started = null;
      interaction.reveal(0);
      setOpened(false);
      arAudio.playResetTick();
      drawCardTexture();
      return;
    }

    const expectedPin = propsRef.current.design?.pinCode?.trim();
    if (expectedPin && !pinUnlocked) {
      setPinInput("");
      setPinError("");
      setPinModalOpen(true);
      return;
    }

    triggerRevealNow();
  };

  const handlePinSubmit = () => {
    const expectedPin = propsRef.current.design?.pinCode?.trim() || "";
    if (pinInput.trim() === expectedPin) {
      setPinUnlocked(true);
      setPinModalOpen(false);
      setPinError("");
      triggerRevealNow();
    } else {
      setPinError("PIN belum cocok. Coba lagi ya!");
    }
  };

  const toggleMicBlow = async () => {
    if (micListening) {
      blowHandleRef.current?.stop();
      blowHandleRef.current = null;
      setMicListening(false);
      return;
    }
    setMicListening(true);
    const handle = await startBlowListener(
      () => {
        setMicListening(false);
        triggerRevealNow();
      },
      (msg) => {
        setMicListening(false);
        setStatusMsg(msg);
      }
    );
    if (handle) {
      blowHandleRef.current = handle;
    } else {
      setMicListening(false);
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    arAudio.setMuted(next);
  };

  const captureArSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `bingkay-ar-moment-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      setStatusMsg("Foto momen AR berhasil disimpan!");
      setTimeout(() => setStatusMsg(null), 2200);
    } catch {
      setStatusMsg("Gagal mengambil foto AR di browser ini.");
    }
  };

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

      {xrRunning && ready && (
        <div
          style={{
            position: "fixed",
            zIndex: 1090,
            top: statusMsg ? 58 : 16,
            right: 16,
            display: "flex",
            gap: 8,
            pointerEvents: "none",
          }}
        >
          <button
            type="button"
            className="btn btn-outline-light btn-sm px-2 py-1"
            style={{ pointerEvents: "auto", backdropFilter: "blur(8px)", background: "rgba(15,23,42,.68)" }}
            onClick={toggleMute}
          >
            {muted ? "Suara Off" : "Suara On"}
          </button>
          <button
            type="button"
            className="btn btn-outline-light btn-sm px-2 py-1"
            style={{ pointerEvents: "auto", backdropFilter: "blur(8px)", background: "rgba(15,23,42,.68)" }}
            onClick={captureArSnapshot}
          >
            Foto AR
          </button>
        </div>
      )}

      {xrRunning && ready && (
        <div
          style={{
            position: "absolute",
            bottom: "calc(74px + env(safe-area-inset-bottom))",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 8,
            alignItems: "center",
            pointerEvents: "none",
            whiteSpace: "nowrap",
          }}
        >
          <button
            className="btn btn-accent"
            type="button"
            onClick={activateOrnament}
            style={{ pointerEvents: "auto", boxShadow: "0 8px 24px rgba(15, 23, 42, 0.28)" }}
          >
            {opened ? interactionMeta.resetLabel : interactionMeta.actionLabel}
          </button>

          {!opened && activeOrnamentKey === "birthday" && (
            <button
              type="button"
              className={`btn btn-sm px-3 py-2 ${micListening ? "btn-warning" : "btn-outline-light"}`}
              style={{ pointerEvents: "auto", backdropFilter: "blur(8px)", background: micListening ? undefined : "rgba(15,23,42,.72)" }}
              onClick={() => void toggleMicBlow()}
            >
              {micListening ? "Tiup sekarang…" : "Tiup Mic"}
            </button>
          )}

          {opened && (
            <button
              type="button"
              className="btn btn-light btn-sm px-3 py-2 fw-semibold rounded-pill"
              style={{ pointerEvents: "auto", boxShadow: "0 8px 24px rgba(15, 23, 42, 0.28)", color: "#2563eb" }}
              onClick={() => setStoryChapter("letter")}
            >
              Baca Surat &amp; Galeri →
            </button>
          )}
        </div>
      )}

      {xrRunning && storyChapter !== null && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1110,
            background: "rgba(15, 23, 42, 0.72)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            pointerEvents: "auto",
          }}
        >
          <div className="bg-white rounded-4 p-3 shadow-lg w-100" style={{ maxWidth: 380 }}>
            <GiftStoryChapters
              chapter={storyChapter}
              recipient={recipient.trim() || "Sahabat Spesial"}
              sender={sender}
              letter={message.trim() || preset.defaultMessage}
              closingNote={closingNote}
              photos={galleryPhotos}
              accent="#2563eb"
              compact
              onNextChapter={(next) => setStoryChapter(next)}
              onRestart={() => {
                setStoryChapter(null);
                if (interactionRef.current?.started !== null) activateOrnament();
              }}
              onClose={() => setStoryChapter(null)}
            />
          </div>
        </div>
      )}

      {xrRunning && pinModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1100,
            background: "rgba(15,23,42,.72)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            pointerEvents: "auto",
          }}
        >
          <div className="bg-white rounded-4 p-4 shadow-lg w-100" style={{ maxWidth: 340 }}>
            <h3 className="h6 fw-bold mb-1">Masukkan PIN Rahasia</h3>
            <p className="small text-secondary mb-3">Kartu kado ini dikunci dengan PIN oleh pengirim.</p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              className="form-control text-center font-mono-num mb-2"
              placeholder="Contoh: 2408"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handlePinSubmit();
              }}
            />
            {pinError && <div className="small text-danger mb-2">{pinError}</div>}
            <div className="d-flex gap-2 mt-2">
              <button type="button" className="btn btn-outline-secondary btn-sm flex-grow-1" onClick={() => setPinModalOpen(false)}>
                Batal
              </button>
              <button type="button" className="btn btn-accent btn-sm flex-grow-1" onClick={handlePinSubmit}>
                Buka Kado
              </button>
            </div>
          </div>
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
