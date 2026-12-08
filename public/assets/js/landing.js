(function () {
        const presets = {
          interactive: {
            title: "Interactive Gift AR",
            price: 38000,
            tag: "Interactive Gift · PIN & Kejutan Berlapis",
            code: "FORMAT: INTERACTIVE-GIFT",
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
            code: "FORMAT: SONGS-FOR-YOU",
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
            code: "FORMAT: COUPLE-RECEIPT",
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
            code: "FORMAT: MEMORY-MAP",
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
            code: "FORMAT: SORRY-NOTE",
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
            code: "FORMAT: NARRA-BIRTHDAY",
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
            code: "FORMAT: NARRA-GRADUATION",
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
            code: "FORMAT: NARRA-FESTIVE",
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
        const arModeLabel = document.getElementById("arModeLabel");
        const arPresetCode = document.getElementById("arPresetCode");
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
        let xrModulesRegistered = false;
        let xrCardGroup = null;
        let xrCardTexture = null;
        const cameraCanvas = document.getElementById("camerafeed");
        const cameraNotice = document.getElementById("arCameraNotice");
        const cameraTestBtn = document.getElementById("cameraTestBtn");

        function setArMode(active) {
          isArActive = active;
          arStage.classList.toggle("is-ar-active", active && !xrRunning);
          toggleArBtn.textContent = xrRunning ? "SLAM AR Aktif" : "Mulai SLAM AR";
          arModeLabel.textContent = xrRunning
            ? "8th Wall World Tracking · SLAM aktif"
            : (active ? "Preview desain kartu · belum masuk kamera" : "Tampilan Kartu Fisik / Link");
        }

        function setXrStatus(message, isError = false) {
          cameraNotice.textContent = message;
          cameraNotice.style.background = isError ? "rgba(153,27,27,.92)" : "rgba(15,23,42,.82)";
          cameraNotice.classList.remove("d-none");
        }

        function drawCardTexture() {
          if (!window.THREE || !xrCardTexture) return;
          const canvas = xrCardTexture.image;
          const ctx = canvas.getContext("2d");
          const w = canvas.width, h = canvas.height;
          ctx.clearRect(0, 0, w, h);
          ctx.fillStyle = "#fffdf8";
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = "#0f766e";
          ctx.lineWidth = 12;
          ctx.strokeRect(22, 22, w - 44, h - 44);
          ctx.fillStyle = "#0f766e";
          ctx.textAlign = "center";
          ctx.font = "600 34px Arial";
          ctx.fillText((presets[demoCategory.value] || presets.interactive).tag.toUpperCase(), w / 2, 105, w - 100);
          ctx.fillStyle = "#14211f";
          ctx.font = "bold 66px Georgia";
          ctx.fillText("Untuk " + (demoRecipient.value.trim() || "Sahabat Spesial"), w / 2, 235, w - 100);
          ctx.fillStyle = "#475569";
          ctx.font = "34px Arial";
          const words = (demoMessage.value.trim() || "Ada kejutan kecil buat kamu.").split(/\s+/);
          let line = "", y = 325;
          for (const word of words) {
            const test = line ? line + " " + word : word;
            if (ctx.measureText(test).width > w - 130 && line) { ctx.fillText(line, w / 2, y); line = word; y += 48; }
            else line = test;
          }
          if (line && y < h - 90) ctx.fillText(line, w / 2, y);
          ctx.fillStyle = "#0f766e";
          ctx.font = "500 25px Arial";
          ctx.fillText("Dibuat dengan KartaAR", w / 2, h - 65);
          xrCardTexture.needsUpdate = true;
        }

        function createWorldCard() {
          const THREE = window.THREE;
          const { scene, camera } = XR8.Threejs.xrScene();
          if (!scene || !camera) throw new Error("Scene Three.js 8th Wall belum siap.");

          xrCardGroup = new THREE.Group();
          const cardCanvas = document.createElement("canvas");
          cardCanvas.width = 900;
          cardCanvas.height = 1200;
          xrCardTexture = new THREE.CanvasTexture(cardCanvas);
          drawCardTexture();

          const cardMaterial = new THREE.MeshBasicMaterial({
            map: xrCardTexture, side: THREE.DoubleSide
          });
          const card = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.96), cardMaterial);
          xrCardGroup.add(card);

          const halo = new THREE.Mesh(
            new THREE.TorusGeometry(0.49, 0.012, 12, 96),
            new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.9 })
          );
          halo.position.z = -0.025;
          xrCardGroup.add(halo);

          const sparkleMaterial = new THREE.MeshBasicMaterial({ color: 0xfde68a });
          for (let i = 0; i < 8; i++) {
            const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), sparkleMaterial);
            const angle = (Math.PI * 2 * i) / 8;
            sparkle.position.set(Math.cos(angle) * 0.53, Math.sin(angle) * 0.53, 0.02);
            xrCardGroup.add(sparkle);
          }

          // Place the card about one meter in front of the initial camera pose.
          // It then remains fixed in world space while SLAM tracks device motion.
          const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
          xrCardGroup.position.copy(camera.position).add(forward.multiplyScalar(1.15));
          xrCardGroup.quaternion.copy(camera.quaternion);
          scene.add(xrCardGroup);
        }

        function updateWorldCard() {
          if (xrCardTexture) drawCardTexture();
        }

        function onXrLoaded() {
          if (!window.XR8 || window.__kartaarXrLoaded) return;
          window.__kartaarXrLoaded = true;
          setXrStatus("Engine 8th Wall siap. Tekan 'Mulai SLAM AR' untuk membuka kamera belakang.");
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
            setXrStatus("Memuat 8th Wall Engine dan modul SLAM. Periksa koneksi internet lalu coba lagi.", true);
            return;
          }
          if (!window.THREE) {
            setXrStatus("Three.js belum berhasil dimuat. Periksa koneksi internet.", true);
            return;
          }
          xrStarting = true;
          toggleArBtn.disabled = true;
          setXrStatus("Meminta izin kamera dan menginisialisasi World Tracking…");
          try {
            const XR8 = window.XR8;
            XR8.XrController.configure({ disableWorldTracking: false, enableWorldPoints: true, scale: "absolute" });
            if (!xrModulesRegistered) {
              XR8.addCameraPipelineModules([
                XR8.GlTextureRenderer.pipelineModule(),
                XR8.Threejs.pipelineModule(),
                XR8.XrController.pipelineModule(),
                {
                  name: "kartaar-world-card",
                  onStart: () => {
                    createWorldCard();
                    setXrStatus("SLAM berjalan. Gerakkan HP perlahan untuk memetakan ruang; kartu ditempatkan di depan posisi awal kamera.");
                  },
                  onUpdate: ({ processCpuResult }) => {
                    const reality = processCpuResult && processCpuResult.reality;
                    if (reality && reality.trackingStatus === "NORMAL") {
                      cameraNotice.textContent = "World Tracking: NORMAL · Kartu terkunci di ruang nyata";
                    } else if (reality) {
                      cameraNotice.textContent = "Mencari fitur ruang… gerakkan kamera perlahan dan arahkan ke area bertekstur.";
                    }
                  },
                  onException: (error) => setXrStatus("Kesalahan engine AR: " + (error?.message || "tidak diketahui"), true),
                },
              ]);
              xrModulesRegistered = true;
            }
            XR8.run({
              canvas: cameraCanvas,
              cameraConfig: { direction: XR8.XrConfig.camera().BACK },
              allowedDevices: XR8.XrConfig.device().MOBILE_AND_HEADSETS,
              sessionConfiguration: { disableXrTablet: true },
            });
            xrRunning = true;
            arStage.classList.add("xr-running");
            cameraTestBtn.disabled = false;
            cameraTestBtn.textContent = "Hentikan AR";
            toggleArBtn.textContent = "SLAM AR Aktif";
            arModeLabel.textContent = "8th Wall World Tracking · SLAM";
          } catch (error) {
            setXrStatus("Gagal memulai AR: " + (error?.message || "Periksa izin kamera/perangkat."), true);
            try { window.XR8?.stop?.(); } catch (_) {}
          } finally {
            xrStarting = false;
            toggleArBtn.disabled = false;
          }
        }

        function stopXrSession() {
          if (!xrRunning) return;
          if (xrCardGroup && window.XR8?.Threejs?.xrScene) {
            try { window.XR8.Threejs.xrScene().scene.remove(xrCardGroup); } catch (_) {}
          }
          try { window.XR8?.stop?.(); } catch (_) {}
          xrCardGroup = null;
          xrCardTexture = null;
          xrRunning = false;
          arStage.classList.remove("xr-running");
          cameraTestBtn.textContent = "Hentikan AR";
          setArMode(false);
          setXrStatus("Sesi AR dihentikan. Tekan 'Mulai SLAM AR' untuk mencoba lagi.");
        }

        demoCategory.addEventListener("change", () => renderDemoPreview(true));
        demoRecipient.addEventListener("input", () => { renderDemoPreview(false); updateWorldCard(); });
        demoMessage.addEventListener("input", () => { renderDemoPreview(false); updateWorldCard(); });
        toggleArBtn.addEventListener("click", () => {
          if (xrRunning) return;
          startXrSession();
        });
        cameraTestBtn.addEventListener("click", stopXrSession);
        window.addEventListener("pagehide", stopXrSession);

        renderDemoPreview(false);

        // 2. Catalog Filtering & Live Search (Abadikan-style Katalog Section)
        const filterButtons = document.querySelectorAll(".filter-btn");
        const catalogItems = document.querySelectorAll(".catalog-item");
        const catalogSearchInput = document.getElementById("catalogSearchInput");
        const catalogResultCount = document.getElementById("catalogResultCount");
        const catalogEmptyState = document.getElementById("catalogEmptyState");
        const resetCatalogFilterBtn = document.getElementById("resetCatalogFilterBtn");

        let activeFilter = "all";

        function applyCatalogFilter() {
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

          catalogResultCount.textContent = "Menampilkan " + visibleCount + " desain siap pakai";
          catalogEmptyState.classList.toggle("d-none", visibleCount > 0);
        }

        filterButtons.forEach((btn) => {
          btn.addEventListener("click", () => {
            filterButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            activeFilter = btn.getAttribute("data-filter") || "all";
            applyCatalogFilter();
          });
        });

        catalogSearchInput.addEventListener("input", applyCatalogFilter);

        resetCatalogFilterBtn.addEventListener("click", () => {
          activeFilter = "all";
          catalogSearchInput.value = "";
          filterButtons.forEach((b) => b.classList.toggle("active", b.getAttribute("data-filter") === "all"));
          applyCatalogFilter();
        });

        // 3. Preview Button from Catalog -> Scroll to Simulator & Activate
        document.querySelectorAll(".js-preview-card").forEach((btn) => {
          btn.addEventListener("click", () => {
            const presetKey = btn.getAttribute("data-preset") || "interactive";
            demoCategory.value = presetKey;
            renderDemoPreview(true);
            setArMode(false);
            document.getElementById("simulasi-ar").scrollIntoView({ behavior: "smooth" });
          });
        });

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
