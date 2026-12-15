import { useEffect, useRef, useState } from "react";
import { buildCardOrnament, type BuiltCardOrnament } from "../lib/card-ornament";
import { renderCardCanvas, type CardDesignConfig } from "../lib/card-texture";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type StudioBackdrop = "light" | "dark" | "grid";

interface Studio3dPreviewProps {
  design: CardDesignConfig;
  opened: boolean;
  onToggleOpen: () => void;
  onSwipeReveal?: () => void;
  onRegisterCapture?: (fn: (() => string | null) | null) => void;
  autoRotate: boolean;
  backdrop: StudioBackdrop;
  resetSignal: number;
}

export function Studio3dPreview({
  design,
  opened,
  onToggleOpen,
  onSwipeReveal,
  onRegisterCapture,
  autoRotate,
  backdrop,
  resetSignal,
}: Studio3dPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [threeMissing, setThreeMissing] = useState(false);

  const designRef = useRef(design);
  designRef.current = design;
  const openedRef = useRef(opened);
  openedRef.current = opened;
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const onToggleRef = useRef(onToggleOpen);
  onToggleRef.current = onToggleOpen;
  const onSwipeRef = useRef(onSwipeReveal);
  onSwipeRef.current = onSwipeReveal;

  const photoImgRef = useRef<HTMLImageElement | null>(null);
  const textureRef = useRef<any>(null);
  const cardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardGroupRef = useRef<any>(null);
  const messagePanelRef = useRef<any>(null);
  const ornamentRef = useRef<BuiltCardOrnament | null>(null);
  const animatedRef = useRef<Array<{ object: any; kind: string; phase: number; baseY?: number }>>([]);
  const interactionStartedRef = useRef<number | null>(null);
  const rotRef = useRef({ targetX: 0.22, targetY: -0.32, curX: 0.22, curY: -0.32, zoom: 2.55, targetZoom: 2.55 });
  const gridRef = useRef<any>(null);

  const redrawTexture = () => {
    const canvas = cardCanvasRef.current;
    const tex = textureRef.current;
    if (!canvas || !tex) return;
    const showPanel = openedRef.current || designRef.current.revealLocked === false;
    if (messagePanelRef.current) {
      messagePanelRef.current.visible = showPanel;
    }
    renderCardCanvas(canvas, designRef.current, {
      concealed: false,
      photoImage: photoImgRef.current,
    });
    tex.needsUpdate = true;
  };

  // Load uploaded photo when photoDataUrl changes
  useEffect(() => {
    const url = design.photoDataUrl;
    if (!url) {
      photoImgRef.current = null;
      redrawTexture();
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      photoImgRef.current = img;
      redrawTexture();
    };
    img.src = url;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [design.photoDataUrl]);

  // Reset camera angle on demand
  useEffect(() => {
    rotRef.current.targetX = 0.22;
    rotRef.current.targetY = -0.32;
    rotRef.current.targetZoom = 2.55;
  }, [resetSignal]);

  // Sync opened prop with reveal animation start time
  useEffect(() => {
    if (opened) {
      interactionStartedRef.current = performance.now();
    } else {
      interactionStartedRef.current = null;
      ornamentRef.current?.reveal(0);
    }
    redrawTexture();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened]);

  // Redraw card texture when text/visual props change
  useEffect(() => {
    redrawTexture();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    design.presetKey,
    design.ornamentKey,
    design.recipient,
    design.message,
    design.footerText,
    design.paperColor,
    design.inkColor,
    design.frameStyle,
    design.fontStyle,
    design.revealLocked,
  ]);

  // Update ornament scale and placement live (upright hero diorama on stage)
  useEffect(() => {
    const orn = ornamentRef.current;
    if (orn) {
      const scaleMul = design.ornamentScale ?? 1;
      orn.group.scale.setScalar(0.76 * scaleMul);
      orn.group.position.set(0, design.ornamentY ?? 0, design.ornamentZ ?? 0);
    }
  }, [design.ornamentScale, design.ornamentY, design.ornamentZ]);

  // Rebuild 3D ornament when ornamentKey or presetKey changes
  const activeOrnamentKey = design.ornamentKey || design.presetKey;
  useEffect(() => {
    const THREE = window.THREE;
    const group = cardGroupRef.current;
    if (!THREE || !group) return;

    if (ornamentRef.current) {
      const old = ornamentRef.current.group;
      old.userData?.cancelGlb?.();
      group.remove(old);
      old.traverse((node: any) => {
        node.geometry?.dispose?.();
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m: any) => m?.dispose?.());
      });
      ornamentRef.current = null;
    }

    animatedRef.current = [];
    const built = buildCardOrnament(THREE, activeOrnamentKey, (object, kind) => {
      animatedRef.current.push({ object, kind, phase: Math.random() * Math.PI * 2, baseY: object.position.y });
    });
    const scaleMul = designRef.current.ornamentScale ?? 1;
    built.group.scale.setScalar(0.76 * scaleMul);
    built.group.position.set(0, designRef.current.ornamentY ?? 0, designRef.current.ornamentZ ?? 0);
    group.add(built.group);
    ornamentRef.current = built;

    if (openedRef.current) {
      interactionStartedRef.current = performance.now();
    } else {
      interactionStartedRef.current = null;
      built.reveal(0);
    }
    redrawTexture();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeOrnamentKey]);

  // Update backdrop grid visibility
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.visible = backdrop === "grid";
    }
  }, [backdrop]);

  // Initialize Three.js WebGL stage once
  useEffect(() => {
    const container = containerRef.current;
    const THREE = window.THREE;
    if (!container) return;
    if (!THREE) {
      setThreeMissing(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 50);
    camera.position.set(0, 0.92, rotRef.current.zoom);
    camera.lookAt(0, 0.32, 0);

    // 3-point PBR studio light rig + warm hero point light for metallic & glossy Blender GLB models
    const hemiLight = new THREE.HemisphereLight(0xfff8eb, 0x1e293b, 1.35);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.2);
    keyLight.position.set(2.4, 3.4, 3.2);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.15);
    rimLight.position.set(-2.6, 1.8, -1.6);
    scene.add(rimLight);
    const heroLight = new THREE.PointLight(0xffd79a, 2.0, 4.0);
    heroLight.position.set(0.2, 0.25, 1.2);
    scene.add(heroLight);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.cursor = "grab";
    renderer.domElement.style.touchAction = "none";
    container.appendChild(renderer.domElement);
    onRegisterCapture?.(() => {
      try {
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL("image/png");
      } catch {
        return null;
      }
    });

    // Procedural PMREM studio reflection map so metallic gold & glossy vinyl gleam authentically
    let envRT: any = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x1e2430);
      const topPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(6, 6),
        new THREE.MeshBasicMaterial({ color: 0xfff3d6, side: THREE.DoubleSide })
      );
      topPanel.position.set(0, 3.2, 0);
      topPanel.rotation.x = Math.PI / 2;
      envScene.add(topPanel);
      const warmPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(5, 3),
        new THREE.MeshBasicMaterial({ color: 0xffd28a, side: THREE.DoubleSide })
      );
      warmPanel.position.set(3.2, 0.8, 1.2);
      warmPanel.lookAt(0, 0, 0);
      envScene.add(warmPanel);
      const coolPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(5, 3),
        new THREE.MeshBasicMaterial({ color: 0x9fd3ff, side: THREE.DoubleSide })
      );
      coolPanel.position.set(-3.2, 0.6, 1.2);
      coolPanel.lookAt(0, 0, 0);
      envScene.add(coolPanel);
      envRT = pmrem.fromScene(envScene, 0.04);
      scene.environment = envRT.texture;
      pmrem.dispose();
    } catch {}

    // Subtle AR floor grid at tabletop level (y = -0.025)
    const grid = new THREE.GridHelper(4.2, 16, 0xefb54e, 0x64748b);
    grid.position.set(0, -0.025, 0);
    if (Array.isArray(grid.material)) {
      grid.material.forEach((m: any) => {
        m.transparent = true;
        m.opacity = 0.28;
      });
    } else if (grid.material) {
      grid.material.transparent = true;
      grid.material.opacity = 0.28;
    }
    grid.visible = backdrop === "grid";
    scene.add(grid);
    gridRef.current = grid;

    // Card group
    const group = new THREE.Group();
    cardGroupRef.current = group;
    scene.add(group);

    // Card canvas & texture
    const cardCanvas = document.createElement("canvas");
    cardCanvas.width = 1024;
    cardCanvas.height = 1365;
    cardCanvasRef.current = cardCanvas;
    const tex = new THREE.CanvasTexture(cardCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    textureRef.current = tex;

    // Floating message card panel (hidden before tap, pops up gracefully above the 3D hero diorama on reveal)
    const msgPanel = new THREE.Group();
    msgPanel.position.set(0, 1.28, -0.22);
    msgPanel.visible = openedRef.current || designRef.current.revealLocked === false;
    group.add(msgPanel);
    messagePanelRef.current = msgPanel;

    const cardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.96),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    cardMesh.scale.setScalar(0.72);
    cardMesh.position.z = 0.008;
    msgPanel.add(cardMesh);

    const cardBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.72 * 0.72, 0.96 * 0.72, 0.014),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    cardBack.position.z = 0;
    msgPanel.add(cardBack);

    // Initial 3D hero diorama standing upright on the stage
    const built = buildCardOrnament(THREE, designRef.current.ornamentKey || designRef.current.presetKey, (object, kind) => {
      animatedRef.current.push({ object, kind, phase: Math.random() * Math.PI * 2, baseY: object.position.y });
    });
    built.group.scale.setScalar(0.76 * (designRef.current.ornamentScale ?? 1));
    built.group.position.set(0, designRef.current.ornamentY ?? 0, designRef.current.ornamentZ ?? 0);
    group.add(built.group);
    ornamentRef.current = built;
    redrawTexture();

    // Pointer orbit + tap-to-interact + swipe-up gesture
    let dragging = false;
    let movedDist = 0;
    let startY = 0;
    let startAt = 0;
    let lastX = 0;
    let lastY = 0;
    const dom = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      movedDist = 0;
      startY = e.clientY;
      startAt = performance.now();
      lastX = e.clientX;
      lastY = e.clientY;
      dom.style.cursor = "grabbing";
      dom.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      rotRef.current.targetY += dx * 0.0085;
      rotRef.current.targetX = Math.max(-0.15, Math.min(0.72, rotRef.current.targetX + dy * 0.0065));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      dom.style.cursor = "grab";
      dom.releasePointerCapture?.(e.pointerId);

      // Fast upward swipe triggers Graduation toga toss
      const swipeDy = e.clientY - startY;
      const swipeDt = performance.now() - startAt;
      const activeKey = designRef.current.ornamentKey || designRef.current.presetKey;
      if (activeKey === "graduation" && !openedRef.current && swipeDy < -60 && swipeDt < 420) {
        onSwipeRef.current?.();
        return;
      }

      // Treat short taps (< 8px movement) as interactive card tap
      if (movedDist < 8) {
        const bounds = dom.getBoundingClientRect();
        const ray = new THREE.Raycaster();
        ray.setFromCamera(
          {
            x: (2 * (e.clientX - bounds.left)) / bounds.width - 1,
            y: 1 - (2 * (e.clientY - bounds.top)) / bounds.height,
          },
          camera
        );
        if (ray.intersectObject(group, true).length > 0) {
          onToggleRef.current();
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      rotRef.current.targetZoom = Math.max(1.35, Math.min(2.8, rotRef.current.targetZoom + e.deltaY * 0.0012));
    };

    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointercancel", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let rafId = 0;
    let smoothLookY = 0.42;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const now = performance.now() / 1000;

      if (autoRotateRef.current && !dragging) {
        rotRef.current.targetY += 0.0065;
      }

      rotRef.current.curX += (rotRef.current.targetX - rotRef.current.curX) * 0.1;
      rotRef.current.curY += (rotRef.current.targetY - rotRef.current.curY) * 0.1;
      rotRef.current.zoom += (rotRef.current.targetZoom - rotRef.current.zoom) * 0.12;

      group.rotation.x = rotRef.current.curX;
      group.rotation.y = rotRef.current.curY;
      group.position.y = -0.06;
      camera.position.z = rotRef.current.zoom;

      const orn = ornamentRef.current;
      const started = interactionStartedRef.current;
      const durationMs = orn?.durationMs ?? 1900;
      const progress = started !== null ? Math.min(1, (performance.now() - started) / durationMs) : 0;

      // 2-beat cinematic reveal: let the 3D ritual shine first (0..0.42), then glide the message card up (0.42..1.0)
      const unlockedAlways = designRef.current.revealLocked === false;
      const panelReady = unlockedAlways || (openedRef.current && progress >= 0.42);
      if (messagePanelRef.current) {
        messagePanelRef.current.visible = panelReady;
        if (panelReady) {
          const panelP = unlockedAlways && !openedRef.current ? 1 : Math.min(1, (progress - 0.42) / 0.58);
          const ease = 1 - Math.pow(1 - Math.max(0, panelP), 3);
          messagePanelRef.current.position.y = 0.98 + 0.34 * ease + Math.sin(now * 1.8) * 0.02;
          messagePanelRef.current.scale.setScalar(Math.max(0.001, ease));
        }
      }

      const targetLookY = panelReady ? 0.64 : 0.42;
      smoothLookY += (targetLookY - smoothLookY) * 0.08;
      camera.lookAt(0, smoothLookY, 0);

      if (orn) {
        if (started !== null) {
          orn.reveal(progress);
        }
        orn.update?.(now, progress);
      }

      animatedRef.current.forEach(({ object, kind, phase, baseY = 0 }) => {
        if (kind === "spin") object.rotation.z = now * 1.25;
        if (kind === "scan") object.position.y = baseY + Math.sin(now * 2.4) * 0.075;
        if (kind === "sway") object.rotation.z = Math.sin(now * 1.7 + phase) * 0.14;
        if (kind === "float") object.position.y = baseY + Math.sin(now * 1.6 + phase) * 0.035;
      });

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointercancel", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
      group.traverse((node: any) => {
        node.geometry?.dispose?.();
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m: any) => {
          m?.map?.dispose?.();
          m?.dispose?.();
        });
      });
      onRegisterCapture?.(null);
      envRT?.dispose?.();
      renderer.dispose();
      dom.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bgStyle: Record<StudioBackdrop, string> = {
    light: "radial-gradient(circle at 50% 35%, #ffffff 0%, #e4eceb 100%)",
    dark: "radial-gradient(circle at 50% 38%, #262133 0%, #11131d 60%, #090b12 100%)",
    grid: "radial-gradient(circle at 50% 30%, #232d3b 0%, #131a24 100%)",
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        minHeight: 620,
        borderRadius: 16,
        overflow: "hidden",
        background: bgStyle[backdrop],
        position: "relative",
      }}
    >
      {threeMissing && (
        <div className="h-100 d-flex align-items-center justify-content-center p-4 text-center text-secondary small">
          Engine 3D (Three.js) belum termuat. Periksa koneksi internet lalu muat ulang halaman.
        </div>
      )}
    </div>
  );
}
