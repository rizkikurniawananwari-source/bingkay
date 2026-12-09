(function () {
        const presets = {
          interactive: {
            title: "Interactive Gift AR",
            price: 38000,
            tag: "Interactive Gift · PIN & Kejutan Berlapis",
            caption: "PIN Terbuka · Konfeti 3D & Musik Latar Aktif",
            sub: "Dilengkapi halaman sambutan, galeri foto, dan surat digital",
            defaultMessage:
              "Ada kejutan kecil buat kamu. Masukkan PIN rahasia kita lalu buka kartunya ya!",
            iconSvg:
              '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="1.6"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
            widgetHtml:
              '<div class="d-inline-flex align-items-center gap-2 border rounded px-3 py-1 bg-light font-mono-num small"><span>PIN: 2408</span><span>·</span><span>Galeri 4 Foto</span></div>',
          },
          songs: {
            title: "Songs For You AR",
            price: 38000,
            tag: "Songs For You · Album Musik & Polaroid",
            caption: "Piringan Hitam 3D Berputar · Words From My Heart",
            sub: "Lagu kenangan kita langsung diputar saat kartu dibuka",
            defaultMessage:
              "Setiap lagu di album ini selalu mengingatkan aku sama cerita kita berdua.",
            iconSvg:
              '<div class="mini-vinyl-disc spin-vinyl" style="width:42px;height:42px;margin:0 auto"></div>',
            widgetHtml:
              '<div class="border rounded px-3 py-2 bg-light small text-start font-mono-num"><div class="fw-bold">Now Playing: Lagu Kita</div><div class="text-muted" style="font-size:11px">Polaroid Kenangan · 3 Foto</div></div>',
          },
          receipt: {
            title: "Couple Receipt AR",
            price: 29000,
            tag: "Couple Receipt · Struk Momen Spesial",
            caption: "Struk Kenangan 3D Melayang di Layar",
            sub: "Kado santai & lucu dalam format struk belanja pribadi",
            defaultMessage:
              "Daftar momen paling berharga bareng kamu—total harganya tak ternilai!",
            iconSvg:
              '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="1.6"><path d="M4 3h16v18l-3-2-2 2-3-2-3 2-2-2-3 2V3z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
            widgetHtml:
              '<div class="border rounded p-2 bg-light font-mono-num text-start" style="font-size:11px"><div class="d-flex justify-content-between"><span>Kopi Pertama</span><span>14/02</span></div><div class="d-flex justify-content-between"><span>Ketawa Bareng</span><span>100%</span></div></div>',
          },
          memory: {
            title: "Memory Map AR",
            price: 45000,
            tag: "Memory Map · Timeline Perjalanan",
            caption: "Lorong Kenangan 3D & Catatan Suara Aktif",
            sub: "Cocok untuk merayakan anniversary dan kejutan jarak jauh",
            defaultMessage:
              "Dari titik pertama kita kenal sampai hari ini, terima kasih sudah berjalan sejauh ini.",
            iconSvg:
              '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="1.6"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6z"/><path d="M9 3v15M15 6v15"/></svg>',
            widgetHtml:
              '<div class="border rounded px-3 py-2 bg-light font-mono-num small">01 Pertemuan · 02 Kencan · 03 Hari Ini</div>',
          },
          sorry: {
            title: "Sorry Note AR",
            price: 29000,
            tag: "Sorry Note · Surat Permintaan Maaf",
            caption: "Kelopak Bunga 3D & Musik Tenang Aktif",
            sub: "Sampaikan maaf yang tulus dengan alur cerita yang lembut",
            defaultMessage:
              "Maafkan aku soal kemarin ya. Aku benar-benar menghargai kamu dan ingin kita baik lagi.",
            iconSvg:
              '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="1.6"><path d="M12 21c4.5-3.2 8-6.8 8-11a5 5 0 0 0-8-4 5 5 0 0 0-8 4c0 4.2 3.5 7.8 8 11z"/></svg>',
            widgetHtml:
              '<div class="border rounded px-3 py-1 bg-light small">Tap untuk terima maaf &amp; munculkan kelopak bunga</div>',
          },
          birthday: {
            title: "Narra — Birthday Gift AR",
            price: 35000,
            tag: "Narra Series · Birthday Gift AR",
            caption: "Kue Ulang Tahun 3D & Lilin Menyala",
            sub: "Musik ceria dan konfeti ikut muncul di layar HP",
            defaultMessage:
              "Selamat ulang tahun! Semoga sehat selalu, penuh rezeki, dan semua impianmu tercapai.",
            iconSvg:
              '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="1.6"><path d="M4 20h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6z"/><path d="M12 8V4M8 12V8M16 12V8"/></svg>',
            widgetHtml: "",
          },
          graduation: {
            title: "Narra — Graduation AR",
            price: 35000,
            tag: "Narra Series · Graduation AR",
            caption: "Topi Toga 3D & Bingkai Foto Wisudawan",
            sub: "Pas untuk ditempel di buket bunga atau kado kelulusan",
            defaultMessage:
              "Selamat atas kelulusannya! Semoga ilmunya membawa manfaat dan sukses di langkah berikutnya.",
            iconSvg:
              '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="1.6"><path d="M22 10l-10-5L2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg>',
            widgetHtml: "",
          },
          festive: {
            title: "Narra — Klasik & Festive AR",
            price: 38000,
            tag: "Narra Series · Klasik, Hampers & Hari Raya",
            caption: "Bunga & Lentera 3D · Siap Tempel QR Hampers",
            sub: "Cocok untuk Hari Raya, Natal, atau ucapan terima kasih toko",
            defaultMessage:
              "Terima kasih & salam hangat untuk Anda sekeluarga. Semoga selalu dilimpahi kebahagiaan.",
            iconSvg:
              '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="1.6"><path d="M12 2v4"/><path d="M7 10a5 5 0 0 1 10 0v6a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3v-6z"/><path d="M9 22h6"/></svg>',
            widgetHtml: "",
          },
        };

        const demoCategory = document.getElementById("demoCategory");
        const demoRecipient = document.getElementById("demoRecipient");
        const demoMessage = document.getElementById("demoMessage");
        const toggleArBtn = document.getElementById("toggleArBtn");
        const orderFromDemoBtn = document.getElementById("orderFromDemoBtn");
        const arStage = document.getElementById("arStage");
        const arVisualIcon = document.getElementById("arVisualIcon");
        const arVisualCaption = document.getElementById("arVisualCaption");
        const arVisualSub = document.getElementById("arVisualSub");
        const previewTag = document.getElementById("previewTag");
        const previewHeadline = document.getElementById("previewHeadline");
        const previewBody = document.getElementById("previewBody");
        const previewExtraWidget = document.getElementById("previewExtraWidget");

        let isArActive = false;
        let xrRunning = false;
        let xrStarting = false;
        let xrCardAligned = false;
        let xrCardGroup = null;
        let xrCardTexture = null;
        const xrAnimatedObjects = [];
        const cameraCanvas = document.getElementById("camerafeed");
        const cameraNotice = document.getElementById("arCameraNotice");
        const cameraTestBtn = document.getElementById("cameraTestBtn");
        const arFullscreenBtn = document.getElementById("arFullscreenBtn");
        let xrStageResizeObserver = null;
        let isCssFullscreen = false;

        function syncXrCanvasSize() {
          if (!arStage.classList.contains("xr-running")) return;
          const { width, height } = arStage.getBoundingClientRect();
          if (!width || !height) return;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const targetWidth = Math.max(1, Math.round(width * dpr));
          const targetHeight = Math.max(1, Math.round(height * dpr));
          try {
            const xrScene = window.XR8?.Threejs?.xrScene?.();
            if (xrScene?.renderer) {
              xrScene.renderer.setPixelRatio(1);
              if (cameraCanvas.width !== targetWidth || cameraCanvas.height !== targetHeight) {
                xrScene.renderer.setSize(targetWidth, targetHeight, false);
              }
              return;
            }
          } catch (_) {}
          if (cameraCanvas.width !== targetWidth || cameraCanvas.height !== targetHeight) {
            cameraCanvas.width = targetWidth;
            cameraCanvas.height = targetHeight;
          }
        }

        function watchXrStageSize() {
          if (window.ResizeObserver) {
            xrStageResizeObserver = new ResizeObserver(syncXrCanvasSize);
            xrStageResizeObserver.observe(arStage);
          } else {
            window.addEventListener("resize", syncXrCanvasSize);
          }
          window.visualViewport?.addEventListener("resize", syncXrCanvasSize);
          requestAnimationFrame(syncXrCanvasSize);
        }

        function stopWatchingXrStageSize() {
          xrStageResizeObserver?.disconnect();
          xrStageResizeObserver = null;
          window.removeEventListener("resize", syncXrCanvasSize);
          window.visualViewport?.removeEventListener("resize", syncXrCanvasSize);
        }

        function setArMode(active) {
          isArActive = active;
          arStage.classList.toggle("is-ar-active", active && !xrRunning);
          toggleArBtn.textContent = xrRunning ? "AR Aktif" : "Mulai AR";
        }

        function setXrStatus(message, isError = false) {
          cameraNotice.textContent = message;
          cameraNotice.style.background = isError ? "rgba(153,27,27,.92)" : "rgba(15,23,42,.82)";
          cameraNotice.classList.remove("d-none");
        }

        const arThemes = {
          interactive: { paper: "#fffdf8", ink: "#0f766e", glow: 0x2dd4bf },
          songs: { paper: "#fffaf1", ink: "#7c3aed", glow: 0xc4b5fd },
          receipt: { paper: "#fffefb", ink: "#b45309", glow: 0xfbbf24 },
          memory: { paper: "#f5fbfa", ink: "#0f766e", glow: 0x5eead4 },
          sorry: { paper: "#fff8f8", ink: "#be5676", glow: 0xf9a8d4 },
          birthday: { paper: "#fff9ec", ink: "#c2410c", glow: 0xfb923c },
          graduation: { paper: "#f8f7ff", ink: "#3730a3", glow: 0xc4b5fd },
          festive: { paper: "#fffaf0", ink: "#9a6b16", glow: 0xfcd34d },
        };

        function renderDemoPreview(resetMessage = false) {
          const preset = presets[demoCategory.value] || presets.interactive;
          if (resetMessage) demoMessage.value = preset.defaultMessage;
          previewTag.textContent = preset.title;
          previewHeadline.textContent = "Untuk " + (demoRecipient.value.trim() || "Sahabat Spesial");
          previewBody.textContent = demoMessage.value.trim() || preset.defaultMessage;
          arVisualIcon.innerHTML = preset.iconSvg;
          arVisualCaption.textContent = preset.caption;
          arVisualSub.textContent = preset.sub;
          previewExtraWidget.innerHTML = preset.widgetHtml;
          setArMode(isArActive);
          updateWorldCard(true);
        }

        function drawCardTexture() {
          if (!window.THREE || !xrCardTexture) return;
          const canvas = xrCardTexture.image;
          const ctx = canvas.getContext("2d");
          const w = canvas.width, h = canvas.height;
          const presetKey = demoCategory.value || "interactive";
          const theme = arThemes[presetKey] || arThemes.interactive;
          ctx.clearRect(0, 0, w, h);
          ctx.fillStyle = theme.paper;
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = theme.ink;
          ctx.lineWidth = 12;
          ctx.strokeRect(22, 22, w - 44, h - 44);
          ctx.fillStyle = theme.ink;
          ctx.textAlign = "center";
          ctx.font = "600 34px Arial";
          ctx.fillText((presets[demoCategory.value] || presets.interactive).tag.toUpperCase(), w / 2, 105, w - 100);
          ctx.fillStyle = "#14211f";
          ctx.font = "bold 66px Georgia";
          ctx.fillText("Untuk " + (demoRecipient.value.trim() || "Sahabat Spesial"), w / 2, 235, w - 100);
          ctx.fillStyle = "#475569";
          ctx.font = "34px Arial";
          const words = (demoMessage.value.trim() || (presets[presetKey] || presets.interactive).defaultMessage).split(/\s+/);
          let line = "", y = 325;
          for (const word of words) {
            const test = line ? line + " " + word : word;
            if (ctx.measureText(test).width > w - 130 && line) {
              ctx.fillText(line, w / 2, y, w - 130);
              line = word;
              y += 48;
              if (y > h - 170) break;
            }
            else line = test;
          }
          if (line && y < h - 140) ctx.fillText(line, w / 2, y, w - 130);
          ctx.fillStyle = theme.ink;
          ctx.font = "500 25px Arial";
          ctx.fillText("Dibuat dengan Bingkay AR", w / 2, h - 65);
          xrCardTexture.needsUpdate = true;
        }

        function createWorldCard() {
          const THREE = window.THREE;
          const { scene, camera, renderer } = XR8.Threejs.xrScene();
          if (!scene || !camera) throw new Error("Scene AR belum siap.");

          if (renderer) {
            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.0;
          }

          xrCardGroup = new THREE.Group();
          const cardCanvas = document.createElement("canvas");
          cardCanvas.width = 1024;
          cardCanvas.height = 1365;
          xrCardTexture = new THREE.CanvasTexture(cardCanvas);
          xrCardTexture.colorSpace = THREE.SRGBColorSpace;
          xrCardTexture.minFilter = THREE.LinearMipmapLinearFilter;
          xrCardTexture.magFilter = THREE.LinearFilter;
          xrCardTexture.anisotropy = Math.min(8, renderer?.capabilities?.getMaxAnisotropy?.() || 4);
          drawCardTexture();

          const cardMaterial = new THREE.MeshBasicMaterial({
            map: xrCardTexture, side: THREE.DoubleSide
          });
          const card = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.96), cardMaterial);
          xrCardGroup.add(card);

          const theme = arThemes[demoCategory.value] || arThemes.interactive;
          const halo = new THREE.Mesh(
            new THREE.TorusGeometry(0.49, 0.012, 16, 96),
            new THREE.MeshBasicMaterial({ color: theme.glow, transparent: true, opacity: 0.9, depthWrite: false })
          );
          halo.position.z = -0.04;
          xrCardGroup.add(halo);

          const effect = buildPresetEffect(THREE, demoCategory.value);
          if (effect) xrCardGroup.add(effect);

          const sparkleMaterial = new THREE.MeshBasicMaterial({ color: 0xfde68a });
          for (let i = 0; i < 8; i++) {
            const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 14), sparkleMaterial);
            const angle = (Math.PI * 2 * i) / 8;
            sparkle.position.set(Math.cos(angle) * 0.53, Math.sin(angle) * 0.53, 0.04);
            xrCardGroup.add(sparkle);
          }

          // Place the card at a comfortable viewing distance in front of the initial camera pose.
          // It then remains fixed in world space while SLAM tracks device motion.
          positionCardInFrontOfCamera(camera);
          scene.add(xrCardGroup);
        }

        function positionCardInFrontOfCamera(camera) {
          const THREE = window.THREE;
          if (!THREE || !xrCardGroup || !camera) return;
          const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
          xrCardGroup.position.copy(camera.position).add(forward.multiplyScalar(1.45));
          xrCardGroup.quaternion.copy(camera.quaternion);
        }

        function buildPresetEffect(THREE, key) {
          const group = new THREE.Group();
          const material = (color, options = {}) => new THREE.MeshBasicMaterial({ color, ...options });
          const add = (geometry, mat, x, y, z) => {
            const mesh = new THREE.Mesh(geometry, mat);
            mesh.position.set(x, y, z);
            group.add(mesh);
            return mesh;
          };
          const floating = (color, x, y, z, size = 0.025, kind = "float") => {
            const object = add(new THREE.SphereGeometry(size, 12, 10), material(color), x, y, z);
            xrAnimatedObjects.push({ object, kind, phase: Math.random() * Math.PI * 2, baseY: y });
            return object;
          };
          const curve = (points, color, radius = 0.008) => {
            const path = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
            add(new THREE.TubeGeometry(path, 32, radius, 6, false), material(color), 0, 0, 0);
          };

          switch (key) {
            case "interactive": {
              const colors = [0xf97316, 0x14b8a6, 0x8b5cf6, 0xfacc15];
              for (let i = 0; i < 18; i++) {
                const piece = add(new THREE.BoxGeometry(0.025, 0.012, 0.008), material(colors[i % colors.length]), (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 1.2, 0.14);
                piece.rotation.z = Math.random() * Math.PI;
                xrAnimatedObjects.push({ object: piece, kind: "confetti", phase: Math.random() * 6, baseY: piece.position.y });
              }
              break;
            }
            case "songs": {
              const record = new THREE.Group();
              record.position.set(0.48, 0.2, 0.09);
              group.add(record);
              const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.024, 48), material(0x171923));
              disk.rotation.x = Math.PI / 2;
              record.add(disk);
              const label = new THREE.Mesh(new THREE.CircleGeometry(0.07, 36), material(0xc4b5fd));
              label.position.z = 0.016;
              record.add(label);
              const hole = new THREE.Mesh(new THREE.CircleGeometry(0.012, 20), material(0xf8fafc));
              hole.position.z = 0.02;
              record.add(hole);
              xrAnimatedObjects.push({ object: record, kind: "spin", phase: 0 });
              for (let i = 0; i < 3; i++) {
                const frameZ = 0.06 + i * 0.032;
                const frame = add(new THREE.BoxGeometry(0.14, 0.18, 0.01), material(0xffffff), -0.48 + i * 0.075, -0.45 + i * 0.025, frameZ);
                frame.rotation.z = (i - 1) * 0.12;
                const photo = add(new THREE.BoxGeometry(0.105, 0.09, 0.004), material([0xfbcfe8, 0xbfdbfe, 0xfde68a][i]), frame.position.x, frame.position.y + 0.02, frameZ + 0.009);
                photo.rotation.z = frame.rotation.z;
              }
              break;
            }
            case "receipt": {
              const roll = add(new THREE.CylinderGeometry(0.07, 0.07, 0.48, 32), material(0xfffbeb), 0.48, -0.18, 0.08);
              roll.rotation.z = Math.PI / 2;
              for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.08, 0.008, 0.006), material(0xb45309), 0.48, -0.04 - i * 0.08, 0.16);
              floating(0xf59e0b, -0.46, -0.5, 0.12, 0.018);
              break;
            }
            case "memory": {
              curve([[-0.46, -0.5, 0.12], [-0.22, -0.35, 0.14], [0.02, -0.47, 0.14], [0.27, -0.28, 0.14], [0.46, -0.38, 0.12]], 0x0f766e, 0.012);
              [[-0.46, -0.5], [-0.22, -0.35], [0.02, -0.47], [0.27, -0.28], [0.46, -0.38]].forEach(([x, y], i) => floating([0xf59e0b, 0x8b5cf6, 0xec4899, 0x14b8a6, 0x0f766e][i], x, y, 0.16, 0.04));
              break;
            }
            case "sorry": {
              const petalMat = material(0xf9a8d4, { transparent: true, opacity: 0.92 });
              for (let i = 0; i < 14; i++) {
                const petal = add(new THREE.SphereGeometry(0.035, 12, 8), petalMat, (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 1.15, 0.12 + Math.random() * 0.08);
                petal.scale.set(0.65, 1.5, 0.25);
                petal.rotation.z = Math.random() * Math.PI;
                xrAnimatedObjects.push({ object: petal, kind: "petal", phase: Math.random() * 6, baseY: petal.position.y });
              }
              floating(0xbe5676, 0.46, 0.4, 0.12, 0.05);
              break;
            }
            case "birthday": {
              [0xffedd5, 0xfecaca, 0xfde68a].forEach((color, i) => add(new THREE.CylinderGeometry(0.19 - i * 0.03, 0.19 - i * 0.03, 0.1, 28), material(color), 0.48, -0.46 + i * 0.1, 0.1 + i * 0.02));
              for (let i = 0; i < 3; i++) {
                add(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 10), material(0xffffff), 0.39 + i * 0.09, -0.16, 0.13);
                floating(0xfb923c, 0.39 + i * 0.09, -0.08, 0.13, 0.025, "pulse");
              }
              break;
            }
            case "graduation": {
              const cap = new THREE.Group();
              cap.position.set(0.46, 0.28, 0.12);
              cap.rotation.z = -0.12;
              group.add(cap);
              const board = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.3, 0.035), material(0x1e1b4b));
              board.rotation.z = Math.PI / 4;
              cap.add(board);
              const headband = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.09), material(0x312e81));
              headband.position.y = -0.14;
              cap.add(headband);
              curve([[0.1, 0.02, 0.02], [0.22, -0.1, 0.02], [0.22, -0.28, 0.02]], 0xfbbf24, 0.008);
              floating(0xfbbf24, 0.22, -0.29, 0.02, 0.025);
              add(new THREE.BoxGeometry(0.16, 0.17, 0.01), material(0xc7d2fe), -0.48, -0.42, 0.08);
              break;
            }
            case "festive": {
              const lantern = new THREE.Group();
              lantern.position.set(0.46, 0.12, 0.1);
              group.add(lantern);
              const body = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.32, 8), material(0xfde68a, { emissive: 0x7c4a03, emissiveIntensity: 0.3 }));
              lantern.add(body);
              [0.18, -0.18].forEach((y) => { const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 8), material(0x9a6b16)); rim.position.y = y; lantern.add(rim); });
              curve([[0, 0.2, 0], [0, 0.31, 0], [0.05, 0.36, 0]], 0x9a6b16, 0.008);
              for (let i = 0; i < 6; i++) {
                const angle = i * Math.PI / 3;
                const petal = floating(0xf9a8d4, -0.46 + Math.cos(angle) * 0.09, -0.42 + Math.sin(angle) * 0.09, 0.14, 0.035);
                petal.scale.set(1, 0.55, 0.4);
              }
              floating(0xfbbf24, -0.46, -0.42, 0.16, 0.02);
              break;
            }
          }
          return group;
        }

        function animateWorldEffects() {
          const now = performance.now() / 1000;
          xrAnimatedObjects.forEach(({ object, kind, phase, baseY }) => {
            if (kind === "spin") object.rotation.z = now * 1.25;
            if (kind === "float") object.position.y = baseY + Math.sin(now * 1.6 + phase) * 0.035;
            if (kind === "confetti") { object.position.y = baseY + Math.sin(now * 1.4 + phase) * 0.06; object.rotation.z += 0.01; }
            if (kind === "petal") { object.position.y = baseY + Math.sin(now * 0.7 + phase) * 0.12; object.rotation.z += 0.006; }
            if (kind === "pulse") object.scale.setScalar(0.85 + (Math.sin(now * 5 + phase) + 1) * 0.2);
          });
        }

        function updateWorldCard(rebuildEffect = false) {
          if (xrCardTexture) drawCardTexture();
          if (xrRunning && xrCardGroup && rebuildEffect) {
            disposeWorldCard();
            xrAnimatedObjects.length = 0;
            createWorldCard();
          }
        }

        function disposeWorldCard() {
          if (!xrCardGroup) return;
          try { window.XR8?.Threejs?.xrScene?.().scene.remove(xrCardGroup); } catch (_) {}
          xrCardGroup.traverse((node) => {
            node.geometry?.dispose?.();
            const materials = Array.isArray(node.material) ? node.material : [node.material];
            materials.forEach((mat) => {
              mat?.map?.dispose?.();
              mat?.dispose?.();
            });
          });
          xrCardGroup = null;
          xrCardTexture = null;
        }

        function onXrLoaded() {
          if (!window.XR8 || window.__kartaarXrLoaded) return;
          window.__kartaarXrLoaded = true;
          cameraNotice.classList.add("d-none");
        }

        window.addEventListener("xrloaded", onXrLoaded);
        if (window.XR8) onXrLoaded();

        async function startXrSession() {
          if (xrRunning || xrStarting) return;
          if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
            setXrStatus("Kamera AR membutuhkan HTTPS atau localhost pada browser yang mendukung WebGL.", true);
            return;
          }
          if (!window.XR8) {
            setXrStatus("Pengalaman AR masih dimuat. Coba lagi sebentar.");
            return;
          }
          if (!window.THREE) {
            setXrStatus("Three.js belum berhasil dimuat. Periksa koneksi internet.", true);
            return;
          }
          xrStarting = true;
          toggleArBtn.disabled = true;
          setXrStatus("Meminta izin kamera dan menyiapkan AR…");
          try {
            const XR8 = window.XR8;
            // Match the BYD demo: the live camera uses the full phone viewport.
            await enterArFullscreen();
            // Make stage visible and size the canvas buffer BEFORE XR8.run() initializes WebGL.
            xrRunning = true;
            xrCardAligned = false;
            arStage.classList.add("xr-running");
            syncXrCanvasSize();
            watchXrStageSize();

            XR8.XrController.configure({ disableWorldTracking: false, enableWorldPoints: true, scale: "absolute" });
            XR8.clearCameraPipelineModules?.();
            XR8.addCameraPipelineModules([
              XR8.GlTextureRenderer.pipelineModule(),
              XR8.Threejs.pipelineModule(),
              XR8.XrController.pipelineModule(),
              {
                name: "kartaar-world-card",
                onAttach: ({ stream }) => {
                  const track = stream?.getVideoTracks?.()?.[0];
                  if (!track?.getCapabilities || !track?.applyConstraints) return;
                  try {
                    const caps = track.getCapabilities();
                    const settings = track.getSettings?.() || {};
                    if (caps.zoom && typeof settings.zoom === "number" && settings.zoom > 1.05) {
                      const targetZoom = Math.max(caps.zoom.min, Math.min(1, caps.zoom.max));
                      track.applyConstraints({ advanced: [{ zoom: targetZoom }] }).catch(() => {});
                    }
                  } catch (_) {}
                },
                onCameraStatusChange: ({ status }) => {
                  if (status === "requesting") {
                    setXrStatus("Izinkan akses kamera di browser…");
                  } else if (status === "hasStream") {
                    setXrStatus("Kamera terhubung. Mengaktifkan pelacakan AR…");
                  } else if (status === "hasVideo") {
                    cameraNotice.classList.add("d-none");
                  } else if (status === "failed") {
                    stopXrSession();
                    setXrStatus("Akses kamera ditolak atau tidak tersedia. Periksa izin kamera browser.", true);
                  }
                },
                onStart: () => {
                  syncXrCanvasSize();
                  const { camera } = XR8.Threejs.xrScene() || {};
                  if (camera) {
                    camera.position.set(0, 1.35, 0);
                    camera.quaternion.identity();
                    XR8.XrController.updateCameraProjectionMatrix({ origin: camera.position, facing: camera.quaternion });
                  }
                  createWorldCard();
                  cameraNotice.classList.add("d-none");
                },
                onCanvasSizeChange: () => {
                  // Keep the portrait stage ratio on iOS Safari; engine-reported
                  // dimensions can be landscape even while the phone is upright.
                  syncXrCanvasSize();
                  const xrScene = XR8.Threejs.xrScene();
                  if (xrScene?.camera) {
                    XR8.XrController.updateCameraProjectionMatrix({
                      origin: xrScene.camera.position,
                      facing: xrScene.camera.quaternion,
                    });
                  }
                },
                onUpdate: () => {
                  if (!xrCardAligned && xrCardGroup) {
                    const { camera } = XR8.Threejs.xrScene() || {};
                    if (camera && (Math.abs(camera.quaternion.x) > 0.02 || Math.abs(camera.quaternion.y) > 0.02 || Math.abs(camera.quaternion.z) > 0.02)) {
                      positionCardInFrontOfCamera(camera);
                      xrCardAligned = true;
                    }
                  }
                  animateWorldEffects();
                },
                onException: (error) => {
                  stopXrSession();
                  setXrStatus("Kesalahan engine AR: " + (error?.message || "Periksa izin kamera/WebGL."), true);
                },
              },
            ]);

            XR8.run({
              canvas: cameraCanvas,
              cameraConfig: { direction: XR8.XrConfig.camera().BACK },
              allowedDevices: XR8.XrConfig.device().ANY,
              glContextConfig: {
                antialias: true,
                powerPreference: "high-performance",
              },
            });
            cameraTestBtn.disabled = false;
            cameraTestBtn.textContent = "Hentikan AR";
            toggleArBtn.textContent = "AR Aktif";
          } catch (error) {
            stopXrSession();
            setXrStatus("Gagal memulai AR: " + (error?.message || "Periksa izin kamera/perangkat."), true);
          } finally {
            xrStarting = false;
            toggleArBtn.disabled = xrRunning;
          }
        }

        function stopXrSession() {
          const wasRunning = xrRunning || arStage.classList.contains("xr-running");
          disposeWorldCard();
          try { window.XR8?.stop?.(); } catch (_) {}
          try { window.XR8?.clearCameraPipelineModules?.(); } catch (_) {}
          stopWatchingXrStageSize();
          xrAnimatedObjects.length = 0;
          xrRunning = false;
          xrCardAligned = false;
          arStage.classList.remove("xr-running");
          if (isStageFullscreen()) exitArFullscreen();
          cameraTestBtn.disabled = true;
          cameraTestBtn.textContent = "Hentikan AR";
          toggleArBtn.disabled = false;
          if (wasRunning) {
            cameraNotice.classList.add("d-none");
          }
          setArMode(false);
        }

        function isNativeFullscreen() {
          return (document.fullscreenElement || document.webkitFullscreenElement) === arStage;
        }

        function isStageFullscreen() {
          return isNativeFullscreen() || isCssFullscreen;
        }

        function updateFullscreenUi() {
          const active = isStageFullscreen();
          arStage.classList.toggle("is-fullscreen", isCssFullscreen);
          document.body.classList.toggle("ar-fullscreen-lock", isCssFullscreen);
          if (arFullscreenBtn) {
            arFullscreenBtn.setAttribute("aria-pressed", active ? "true" : "false");
            arFullscreenBtn.setAttribute("aria-label", active ? "Keluar dari layar penuh AR" : "Tampilkan AR layar penuh");
            arFullscreenBtn.title = active ? "Keluar layar penuh" : "Layar penuh";
          }
          requestAnimationFrame(syncXrCanvasSize);
        }

        async function enterArFullscreen() {
          const req = arStage.requestFullscreen || arStage.webkitRequestFullscreen;
          if (typeof req === "function") {
            try {
              await req.call(arStage);
              if (isNativeFullscreen()) {
                updateFullscreenUi();
                return;
              }
            } catch (_) {}
          }
          isCssFullscreen = true;
          updateFullscreenUi();
        }

        async function exitArFullscreen() {
          if (isNativeFullscreen()) {
            const exit = document.exitFullscreen || document.webkitExitFullscreen;
            if (typeof exit === "function") {
              try { await exit.call(document); } catch (_) {}
            }
          }
          isCssFullscreen = false;
          updateFullscreenUi();
        }

        if (arFullscreenBtn) {
          arFullscreenBtn.addEventListener("click", () => {
            if (isStageFullscreen()) exitArFullscreen();
            else enterArFullscreen();
          });
        }

        document.addEventListener("fullscreenchange", updateFullscreenUi);
        document.addEventListener("webkitfullscreenchange", updateFullscreenUi);
        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && isCssFullscreen) exitArFullscreen();
        });

        cameraCanvas.addEventListener("click", () => {
          if (!xrRunning || !xrCardGroup) return;
          const { camera } = window.XR8?.Threejs?.xrScene?.() || {};
          if (camera) {
            positionCardInFrontOfCamera(camera);
            xrCardAligned = true;
          }
        });

        document.addEventListener("visibilitychange", () => {
          if (!xrRunning || !window.XR8) return;
          try {
            if (document.hidden) window.XR8.pause?.();
            else window.XR8.resume?.();
          } catch (_) {}
        });

        demoCategory.addEventListener("change", () => renderDemoPreview(true));
        demoRecipient.addEventListener("input", () => { renderDemoPreview(false); updateWorldCard(); });
        demoMessage.addEventListener("input", () => { renderDemoPreview(false); updateWorldCard(); });
        toggleArBtn.addEventListener("click", () => {
          if (xrRunning) return;
          startXrSession();
        });
        cameraTestBtn.addEventListener("click", stopXrSession);
        window.addEventListener("pagehide", stopXrSession);

        const demoPresetFromUrl = new URLSearchParams(window.location.search).get("demo");
        if (presets[demoPresetFromUrl]) {
          demoCategory.value = demoPresetFromUrl;
          demoMessage.value = presets[demoPresetFromUrl].defaultMessage;
        }

        renderDemoPreview(false);
        if (presets[demoPresetFromUrl]) {
          setArMode(true);
          requestAnimationFrame(() => {
            document.getElementById("simulasi-ar").scrollIntoView({ behavior: "smooth", block: "start" });
          });
        }

        // 2. Catalog Filtering & Live Search (Abadikan-style Katalog Section)
        const filterButtons = document.querySelectorAll(".filter-btn");
        const catalogGrid = document.getElementById("catalogGrid");
        const catalogItems = document.querySelectorAll(".catalog-item");
        const catalogSearchInput = document.getElementById("catalogSearchInput");
        const catalogResultCount = document.getElementById("catalogResultCount");
        const catalogEmptyState = document.getElementById("catalogEmptyState");
        const resetCatalogFilterBtn = document.getElementById("resetCatalogFilterBtn");

        let activeFilter = "all";

        function applyCatalogFilter(resetScroll = false) {
          const query = catalogSearchInput.value.trim().toLowerCase();
          let visibleCount = 0;

          catalogItems.forEach((item) => {
            const cats = (item.getAttribute("data-category") || "").split(" ");
            const keywords = (item.getAttribute("data-keywords") || "") + " " + item.textContent.toLowerCase();
            const matchCat = activeFilter === "all" || cats.includes(activeFilter);
            const matchSearch = !query || keywords.includes(query);
            const show = matchCat && matchSearch;
            item.classList.toggle("d-none", !show);
            if (show) visibleCount += 1;
          });

          const countLabel = window.matchMedia("(max-width: 767.98px)").matches
            ? visibleCount + " tema · geser untuk melihat"
            : visibleCount + " desain siap pakai";
          catalogResultCount.textContent = "Menampilkan " + countLabel;
          if (catalogGrid) {
            catalogGrid.classList.toggle("d-none", visibleCount === 0);
            if (resetScroll) catalogGrid.scrollLeft = 0;
          }
          catalogEmptyState.classList.toggle("d-none", visibleCount > 0);
        }

        filterButtons.forEach((btn) => {
          btn.addEventListener("click", () => {
            filterButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            activeFilter = btn.getAttribute("data-filter") || "all";
            applyCatalogFilter(true);
          });
        });

        catalogSearchInput.addEventListener("input", () => applyCatalogFilter(true));

        resetCatalogFilterBtn.addEventListener("click", () => {
          activeFilter = "all";
          catalogSearchInput.value = "";
          filterButtons.forEach((b) => b.classList.toggle("active", b.getAttribute("data-filter") === "all"));
          applyCatalogFilter(true);
        });

        applyCatalogFilter();
        window.addEventListener("resize", () => applyCatalogFilter(false));

        // 4. Mayar Checkout Modal Logic
        const mayarModalEl = document.getElementById("mayarCheckoutModal");
        const mayarModal = new bootstrap.Modal(mayarModalEl);
        const modalSelectedProduct = document.getElementById("modalSelectedProduct");
        const modalTotalPrice = document.getElementById("modalTotalPrice");
        const mayarOrderForm = document.getElementById("mayarOrderForm");
        const mayarSuccessStep = document.getElementById("mayarSuccessStep");
        const generatedInvoiceCode = document.getElementById("generatedInvoiceCode");
        const summaryOrderText = document.getElementById("summaryOrderText");
        const resetModalBtn = document.getElementById("resetModalBtn");

        let activeOrder = { title: "Interactive Gift AR", price: 38000 };

        function formatRupiah(amount) {
          return "Rp " + Number(amount).toLocaleString("id-ID");
        }

        function openMayarModal(title, price, prefillRecipient, prefillMessage) {
          activeOrder = { title, price: Number(price) };
          modalSelectedProduct.textContent = title + " · " + formatRupiah(price);
          modalTotalPrice.textContent = formatRupiah(price);
          if (prefillRecipient) {
            document.getElementById("recipientField").value = prefillRecipient;
          }
          if (prefillMessage) {
            document.getElementById("greetingText").value = prefillMessage;
          }
          mayarOrderForm.classList.remove("d-none");
          mayarSuccessStep.classList.add("d-none");
          mayarModal.show();
        }

        document.querySelectorAll(".js-order-card").forEach((btn) => {
          btn.addEventListener("click", () => {
            const title = btn.getAttribute("data-title") || "Kartu Ucapan AR";
            const price = btn.getAttribute("data-price") || "38000";
            openMayarModal(title, price);
          });
        });

        orderFromDemoBtn.addEventListener("click", () => {
          const chosen = presets[demoCategory.value] || presets.interactive;
          openMayarModal(chosen.title, chosen.price, demoRecipient.value, demoMessage.value);
        });

        mayarOrderForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const method =
            document.querySelector('input[name="mayarMethod"]:checked')?.value || "QRIS Mayar";
          const randomCode = "MYR-KRT-" + Math.floor(100000 + Math.random() * 900000);
          const order = {
            id: randomCode,
            invoice: randomCode,
            buyer: document.getElementById("buyerName").value.trim(),
            whatsapp: document.getElementById("buyerWhatsapp").value.trim(),
            email: document.getElementById("buyerEmail").value.trim(),
            title: activeOrder.title,
            price: activeOrder.price,
            recipient: document.getElementById("recipientField").value.trim(),
            message: document.getElementById("greetingText").value.trim(),
            method,
            status: "pending",
            createdAt: new Date().toISOString(),
            link: new URL("./customer-panel.html", location.href).href + "?card=" + encodeURIComponent(randomCode)
          };
          const orders = JSON.parse(localStorage.getItem("kartaar.orders") || "[]");
          orders.unshift(order);
          localStorage.setItem("kartaar.orders", JSON.stringify(orders));
          generatedInvoiceCode.textContent = randomCode;
          summaryOrderText.textContent = "Simulasi pesanan " + activeOrder.title + " sebesar " + formatRupiah(activeOrder.price) + " via " + method + ". Data disimpan di browser ini; belum ada invoice atau pembayaran Mayar sungguhan.";

          mayarOrderForm.classList.add("d-none");
          mayarSuccessStep.classList.remove("d-none");
        });

        resetModalBtn.addEventListener("click", () => {
          mayarSuccessStep.classList.add("d-none");
          mayarOrderForm.classList.remove("d-none");
        });
      })();
