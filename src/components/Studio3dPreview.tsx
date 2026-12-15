import { useEffect, useRef, useState } from "react";
import { buildCardOrnament, type BuiltCardOrnament } from "../lib/card-ornament";
import { renderCardCanvas, type CardDesignConfig } from "../lib/card-texture";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type StudioBackdrop = "light" | "dark" | "grid";

interface Studio3dPreviewProps {
  design: CardDesignConfig;
  opened: boolean;
  onToggleOpen: () => void;
  autoRotate: boolean;
  backdrop: StudioBackdrop;
  resetSignal: number;
}

export function Studio3dPreview({
  design,
  opened,
  onToggleOpen,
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

  const photoImgRef = useRef<HTMLImageElement | null>(null);
  const textureRef = useRef<any>(null);
  const cardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardGroupRef = useRef<any>(null);
  const ornamentRef = useRef<BuiltCardOrnament | null>(null);
  const animatedRef = useRef<Array<{ object: any; kind: string; phase: number; baseY?: number }>>([]);
  const interactionStartedRef = useRef<number | null>(null);
  const rotRef = useRef({ targetX: 0.06, targetY: -0.22, curX: 0.06, curY: -0.22, zoom: 1.95, targetZoom: 1.95 });
  const gridRef = useRef<any>(null);

  const redrawTexture = () => {
    const canvas = cardCanvasRef.current;
    const tex = textureRef.current;
    if (!canvas || !tex) return;
    renderCardCanvas(canvas, designRef.current, {
      concealed: !openedRef.current,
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
    rotRef.current.targetX = 0.06;
    rotRef.current.targetY = -0.22;
    rotRef.current.targetZoom = 1.95;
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

  // Update ornament scale and placement live
  useEffect(() => {
    const orn = ornamentRef.current;
    if (orn) {
      const scaleMul = design.ornamentScale ?? 1;
      orn.group.scale.setScalar(0.14 * scaleMul);
      orn.group.position.set(0, design.ornamentY ?? -0.23, design.ornamentZ ?? 0.045);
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
    built.group.scale.setScalar(0.14 * scaleMul);
    built.group.position.set(0, designRef.current.ornamentY ?? -0.23, designRef.current.ornamentZ ?? 0.045);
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
    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 50);
    camera.position.set(0, 0.04, rotRef.current.zoom);

    // 3-point PBR studio light rig for metallic & glossy Blender GLB models
    const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x334155, 1.4);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.9);
    keyLight.position.set(2.2, 3.2, 3.0);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.95);
    rimLight.position.set(-2.4, 1.5, -1.8);
    scene.add(rimLight);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.cursor = "grab";
    renderer.domElement.style.touchAction = "none";
    container.appendChild(renderer.domElement);

    // Subtle AR floor grid for spatial reference
    const grid = new THREE.GridHelper(3.4, 14, 0x1a5d57, 0x94a3b8);
    grid.position.set(0, -0.66, 0);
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

    // Front card plane + thin backing slab so it feels like a real physical card when orbited
    const cardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 1.013),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    cardMesh.position.z = 0.008;
    group.add(cardMesh);

    const cardBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 1.013, 0.014),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    cardBack.position.z = 0;
    group.add(cardBack);

    // Initial ornament
    const built = buildCardOrnament(THREE, designRef.current.ornamentKey || designRef.current.presetKey, (object, kind) => {
      animatedRef.current.push({ object, kind, phase: Math.random() * Math.PI * 2, baseY: object.position.y });
    });
    built.group.scale.setScalar(0.14 * (designRef.current.ornamentScale ?? 1));
    built.group.position.set(0, designRef.current.ornamentY ?? -0.23, designRef.current.ornamentZ ?? 0.045);
    group.add(built.group);
    ornamentRef.current = built;
    redrawTexture();

    // Pointer orbit + tap-to-interact
    let dragging = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;
    const dom = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      movedDist = 0;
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
      rotRef.current.targetX = Math.max(-0.65, Math.min(0.65, rotRef.current.targetX + dy * 0.0065));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      dom.style.cursor = "grab";
      dom.releasePointerCapture?.(e.pointerId);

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
      group.position.y = Math.sin(now * 1.4) * 0.015;
      camera.position.z = rotRef.current.zoom;

      const orn = ornamentRef.current;
      if (orn) {
        const started = interactionStartedRef.current;
        const progress = started !== null ? Math.min(1, (performance.now() - started) / orn.durationMs) : 0;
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
      renderer.dispose();
      dom.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bgStyle: Record<StudioBackdrop, string> = {
    light: "radial-gradient(circle at 50% 35%, #ffffff 0%, #e9f1f0 100%)",
    dark: "radial-gradient(circle at 50% 35%, #1e293b 0%, #0b1220 100%)",
    grid: "radial-gradient(circle at 50% 25%, #f1f5f9 0%, #dbe7e5 100%)",
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        minHeight: 460,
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
