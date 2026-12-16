/*! Nganten Reveal Date Client-Side MP4 (WebCodecs) / WebM Exporter & Image Cutout */
(function (global) {
  "use strict";

  // ── Pure-JS Minimal ISO BMFF (MP4) Muxer for H.264 (avcC) + optional AAC (mp4a) ──
  function u32(v) {
    return [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
  }
  function u16(v) {
    return [(v >>> 8) & 255, v & 255];
  }
  function strBytes(s) {
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  function concatBytes(parts) {
    let total = 0;
    for (const p of parts) total += p.length;
    const out = new Uint8Array(total);
    let off = 0;
    for (const p of parts) {
      out.set(p, off);
      off += p.length;
    }
    return out;
  }
  function box(type, ...payloads) {
    const body = concatBytes(payloads.map((p) => (p instanceof Uint8Array ? p : new Uint8Array(p))));
    const header = new Uint8Array(8);
    const len = body.length + 8;
    header[0] = (len >>> 24) & 255;
    header[1] = (len >>> 16) & 255;
    header[2] = (len >>> 8) & 255;
    header[3] = len & 255;
    header.set(strBytes(type), 4);
    return concatBytes([header, body]);
  }
  function fullBox(type, version, flags, ...payloads) {
    const vf = new Uint8Array([version & 255, (flags >>> 16) & 255, (flags >>> 8) & 255, flags & 255]);
    return box(type, vf, ...payloads);
  }

  function buildEsds(audioSpecificConfig) {
    const asc = audioSpecificConfig && audioSpecificConfig.length
      ? audioSpecificConfig
      : new Uint8Array([0x11, 0x90]); // AAC-LC 48kHz stereo default
    const decSpecific = concatBytes([new Uint8Array([0x05, asc.length]), asc]);
    const decConfigBody = concatBytes([
      new Uint8Array([0x40, 0x15, 0x00, 0x00, 0x00]),
      new Uint8Array(u32(128000)),
      new Uint8Array(u32(128000)),
      decSpecific,
    ]);
    const decConfig = concatBytes([new Uint8Array([0x04, decConfigBody.length]), decConfigBody]);
    const slConfig = new Uint8Array([0x06, 0x01, 0x02]);
    const esBody = concatBytes([new Uint8Array([0x00, 0x02, 0x00]), decConfig, slConfig]);
    const esDescr = concatBytes([new Uint8Array([0x03, esBody.length]), esBody]);
    return fullBox("esds", 0, 0, esDescr);
  }

  function buildTrack(opts) {
    const {
      trackId,
      timescale,
      durationMovie,
      durationTrack,
      width,
      height,
      handlerType,
      handlerName,
      sampleEntry,
      samples,
      isAudio,
    } = opts;

    const tkhd = fullBox(
      "tkhd",
      0,
      3,
      u32(0), u32(0), u32(trackId), u32(0), u32(durationMovie),
      u32(0), u32(0), u16(0), u16(isAudio ? 1 : 0),
      u16(isAudio ? 0x0100 : 0), u16(0),
      // identity matrix
      u32(0x00010000), u32(0), u32(0),
      u32(0), u32(0x00010000), u32(0),
      u32(0), u32(0), u32(0x40000000),
      u32((width || 0) << 16),
      u32((height || 0) << 16)
    );

    const mdhd = fullBox(
      "mdhd",
      0,
      0,
      u32(0), u32(0), u32(timescale), u32(durationTrack),
      u16(0x55c4), u16(0)
    );

    const hdlr = fullBox(
      "hdlr",
      0,
      0,
      u32(0),
      strBytes(handlerType),
      u32(0), u32(0), u32(0),
      strBytes(handlerName + "\0")
    );

    const mhd = isAudio
      ? fullBox("smhd", 0, 0, u16(0), u16(0))
      : fullBox("vmhd", 0, 1, u16(0), u16(0), u16(0), u16(0));

    const dref = fullBox("dref", 0, 0, u32(1), fullBox("url ", 0, 1));
    const dinf = box("dinf", dref);

    // stts (run-length encoded sample durations)
    const sttsRuns = [];
    for (const s of samples) {
      const d = Math.max(1, Math.round(s.duration));
      if (sttsRuns.length && sttsRuns[sttsRuns.length - 1][1] === d) {
        sttsRuns[sttsRuns.length - 1][0]++;
      } else {
        sttsRuns.push([1, d]);
      }
    }
    const sttsData = [u32(sttsRuns.length)];
    for (const [count, delta] of sttsRuns) {
      sttsData.push(u32(count), u32(delta));
    }
    const stts = fullBox("stts", 0, 0, ...sttsData);

    // stss (sync samples / keyframes for video)
    let stss = null;
    if (!isAudio) {
      const keys = [];
      for (let i = 0; i < samples.length; i++) {
        if (samples[i].key) keys.push(i + 1);
      }
      if (keys.length && keys.length < samples.length) {
        stss = fullBox("stss", 0, 0, u32(keys.length), ...keys.map(u32));
      }
    }

    // stsc (1 sample per chunk -> simple 1:1 offset mapping)
    const stsc = fullBox("stsc", 0, 0, u32(1), u32(1), u32(1), u32(1));

    // stsz
    const stszParts = [u32(0), u32(samples.length)];
    for (const s of samples) stszParts.push(u32(s.data.length));
    const stsz = fullBox("stsz", 0, 0, ...stszParts);

    // stco (placeholder offsets, patched after moov size is known)
    const stcoParts = [u32(samples.length)];
    for (const s of samples) stcoParts.push(u32(s.offset));
    const stco = fullBox("stco", 0, 0, ...stcoParts);

    const stsd = fullBox("stsd", 0, 0, u32(1), sampleEntry);
    const stblChildren = [stsd, stts];
    if (stss) stblChildren.push(stss);
    stblChildren.push(stsc, stsz, stco);
    const stbl = box("stbl", ...stblChildren);
    const minf = box("minf", mhd, dinf, stbl);
    const mdia = box("mdia", mdhd, hdlr, minf);
    return box("trak", tkhd, mdia);
  }

  function muxMp4({ width, height, videoSamples, avcC, audioSamples, audioConfig, sampleRate, channels }) {
    const movieTimescale = 1000;
    const videoTimescale = 90000;
    const audioTimescale = sampleRate || 48000;

    const videoDur = videoSamples.reduce((a, s) => a + Math.max(1, Math.round(s.duration)), 0);
    const videoDurMs = Math.round((videoDur / videoTimescale) * movieTimescale);
    const audioDur = audioSamples ? audioSamples.reduce((a, s) => a + Math.max(1, Math.round(s.duration)), 0) : 0;
    const audioDurMs = audioSamples && audioSamples.length ? Math.round((audioDur / audioTimescale) * movieTimescale) : 0;
    const movieDur = Math.max(videoDurMs, audioDurMs);

    const ftyp = box("ftyp", strBytes("isom"), u32(512), strBytes("isomiso2avc1mp41"));

    // Build avc1 sample entry
    const avcCBox = box("avcC", avcC);
    const avc1 = box(
      "avc1",
      new Uint8Array(6), u16(1),
      u16(0), u16(0), u32(0), u32(0), u32(0),
      u16(width), u16(height),
      u32(0x00480000), u32(0x00480000),
      u32(0), u16(1),
      new Uint8Array(32),
      u16(0x0018), u16(0xffff),
      avcCBox
    );

    let mp4a = null;
    if (audioSamples && audioSamples.length) {
      const esds = buildEsds(audioConfig);
      mp4a = box(
        "mp4a",
        new Uint8Array(6), u16(1),
        u32(0), u32(0),
        u16(channels || 2), u16(16),
        u16(0), u16(0),
        u32((sampleRate || 48000) << 16),
        esds
      );
    }

    // Two-pass moov build so mdat offsets are exact (fast-start: ftyp -> moov -> mdat)
    const buildMoov = (mdatDataStart) => {
      let cur = mdatDataStart;
      for (const s of videoSamples) {
        s.offset = cur;
        cur += s.data.length;
      }
      if (audioSamples && audioSamples.length) {
        for (const s of audioSamples) {
          s.offset = cur;
          cur += s.data.length;
        }
      }

      const mvhd = fullBox(
        "mvhd",
        0,
        0,
        u32(0), u32(0), u32(movieTimescale), u32(movieDur),
        u32(0x00010000), u16(0x0100), new Uint8Array(10),
        u32(0x00010000), u32(0), u32(0),
        u32(0), u32(0x00010000), u32(0),
        u32(0), u32(0), u32(0x40000000),
        new Uint8Array(24),
        u32(audioSamples && audioSamples.length ? 3 : 2)
      );

      const vTrak = buildTrack({
        trackId: 1,
        timescale: videoTimescale,
        durationMovie: videoDurMs,
        durationTrack: videoDur,
        width,
        height,
        handlerType: "vide",
        handlerName: "VideoHandler",
        sampleEntry: avc1,
        samples: videoSamples,
        isAudio: false,
      });

      const traks = [mvhd, vTrak];
      if (audioSamples && audioSamples.length && mp4a) {
        traks.push(
          buildTrack({
            trackId: 2,
            timescale: audioTimescale,
            durationMovie: audioDurMs,
            durationTrack: audioDur,
            width: 0,
            height: 0,
            handlerType: "soun",
            handlerName: "SoundHandler",
            sampleEntry: mp4a,
            samples: audioSamples,
            isAudio: true,
          })
        );
      }
      return box("moov", ...traks);
    };

    // Pass 1: measure moov length
    const moov1 = buildMoov(0);
    const mdatDataStart = ftyp.length + moov1.length + 8;
    // Pass 2: real offsets
    const moov = buildMoov(mdatDataStart);

    // Build mdat header separately (zero-copy Blob avoids 3x-4x RAM spike on mobile)
    const allChunks = videoSamples.map((s) => s.data);
    if (audioSamples && audioSamples.length) {
      for (const s of audioSamples) allChunks.push(s.data);
    }
    let mdatDataSize = 0;
    for (let i = 0; i < allChunks.length; i++) mdatDataSize += allChunks[i].length;
    const mdatHeader = concatBytes([u32(8 + mdatDataSize), strBytes("mdat")]);

    return new Blob([ftyp, moov, mdatHeader, ...allChunks], { type: "video/mp4" });
  }

  // ── Decode & Encode Audio (AAC via WebCodecs AudioEncoder) ──
  async function encodeAudioTrack(audioSource, maxDurationSec) {
    if (!audioSource || typeof AudioEncoder === "undefined" || typeof AudioData === "undefined") {
      return null;
    }
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;

    let arrayBuf;
    if (audioSource instanceof Blob) {
      arrayBuf = await audioSource.arrayBuffer();
    } else if (typeof audioSource === "string") {
      const resp = await fetch(audioSource);
      if (!resp.ok) return null;
      arrayBuf = await resp.arrayBuffer();
    } else {
      return null;
    }

    const ctx = new AC();
    let audioBuf;
    try {
      audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
    } finally {
      ctx.close().catch(function () {});
    }

    const sampleRate = audioBuf.sampleRate;
    const channels = Math.min(2, audioBuf.numberOfChannels || 1);
    const totalFrames = Math.min(audioBuf.length, Math.ceil(maxDurationSec * sampleRate));

    const config = {
      codec: "mp4a.40.2",
      sampleRate: sampleRate,
      numberOfChannels: channels,
      bitrate: 128000,
    };
    const support = await AudioEncoder.isConfigSupported(config).catch(function () { return { supported: false }; });
    if (!support || !support.supported) return null;

    const samples = [];
    let audioConfig = null;

    const encoder = new AudioEncoder({
      output: function (chunk, meta) {
        if (meta && meta.decoderConfig && meta.decoderConfig.description) {
          audioConfig = new Uint8Array(meta.decoderConfig.description);
        }
        const data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        samples.push({
          data: data,
          duration: Math.round(((chunk.duration || 21333) / 1e6) * sampleRate),
          key: true,
        });
      },
      error: function () {},
    });

    encoder.configure(config);

    // Apply gentle 1.2s fade-out at the end
    const fadeFrames = Math.min(Math.floor(sampleRate * 1.2), Math.floor(totalFrames * 0.25));
    const chunkSize = 4096;
    for (let offset = 0; offset < totalFrames; offset += chunkSize) {
      const len = Math.min(chunkSize, totalFrames - offset);
      const planar = new Float32Array(len * channels);
      for (let ch = 0; ch < channels; ch++) {
        const src = audioBuf.getChannelData(Math.min(ch, audioBuf.numberOfChannels - 1));
        for (let i = 0; i < len; i++) {
          const idx = offset + i;
          let v = src[idx] || 0;
          const remain = totalFrames - idx;
          if (remain < fadeFrames) {
            v *= remain / fadeFrames;
          }
          planar[ch * len + i] = v;
        }
      }
      const ad = new AudioData({
        format: "f32-planar",
        sampleRate: sampleRate,
        numberOfFrames: len,
        numberOfChannels: channels,
        timestamp: Math.round((offset / sampleRate) * 1e6),
        data: planar,
      });
      encoder.encode(ad);
      ad.close();
    }

    await encoder.flush();
    encoder.close();

    return { samples, audioConfig, sampleRate, channels };
  }

  // ── Main Export Function (WebCodecs MP4 -> MediaRecorder WebM fallback) ──
  // ── Watermark Overlay for Free Mode & Unpaid Preview ──
  function drawWatermark(ctx, width, height) {
    if (!ctx || !width || !height) return;
    ctx.save();
    const scale = width / 1080;

    // Subtle diagonal tiled watermark across frame
    ctx.translate(width / 2, height / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 " + Math.max(14, Math.round(44 * scale)) + "px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
    ctx.strokeStyle = "rgba(20, 14, 22, 0.18)";
    ctx.lineWidth = Math.max(1, 3 * scale);
    const stepY = Math.round(340 * scale);
    for (let y = -height; y <= height; y += stepY) {
      ctx.strokeText("Reveal Date · Bingkay AR", 0, y);
      ctx.fillText("Reveal Date · Bingkay AR", 0, y);
    }
    ctx.restore();

    // Bottom pill badge
    ctx.save();
    const pillH = Math.max(20, Math.round(52 * scale));
    const pillW = Math.max(115, Math.round(370 * scale));
    const pillX = (width - pillW) / 2;
    const pillY = height - pillH - Math.round(42 * scale);
    const r = pillH / 2;
    ctx.fillStyle = "rgba(20, 14, 22, 0.58)";
    ctx.beginPath();
    ctx.moveTo(pillX + r, pillY);
    ctx.arcTo(pillX + pillW, pillY, pillX + pillW, pillY + pillH, r);
    ctx.arcTo(pillX + pillW, pillY + pillH, pillX, pillY + pillH, r);
    ctx.arcTo(pillX, pillY + pillH, pillX, pillY, r);
    ctx.arcTo(pillX, pillY, pillX + pillW, pillY, r);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.font = "700 " + Math.max(10, Math.round(23 * scale)) + "px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PREVIEW · Reveal Date · Bingkay AR", width / 2, pillY + pillH / 2 + 1);
    ctx.restore();
  }

  async function exportVideo(opts) {
    const {
      engine,
      film,
      audioSource,
      fps = 30,
      width = 1080,
      height = 1920,
      watermark = false,
      signal,
      onProgress,
    } = opts;

    const report = (pct, label) => {
      if (onProgress) onProgress(Math.max(0, Math.min(1, pct)), label || "");
    };

    // 1. Load full-resolution assets
    report(0.02, "Menyiapkan aset resolusi penuh...");
    const fullLoader = new engine.Loader({ kecil: false });
    const imgList = engine.daftarGambar(film);
    await fullLoader.muatSemua(imgList, (p) => {
      report(0.02 + p * 0.18, "Memuat gambar HD...");
    });
    if (signal && signal.aborted) throw new DOMException("Dibatalkan", "AbortError");

    await engine.muatFont(engine.daftarFont ? Object.values(engine.daftarFont) : []);
    engine.siapkan(film, fullLoader);

    const durasi = engine.durasi(film);
    const totalFrames = Math.ceil(durasi * fps);

    // Check WebCodecs H.264 support
    let vcConfig = null;
    if (typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined") {
      const codecs = ["avc1.640028", "avc1.4D0028", "avc1.42E028", "avc1.42001f"];
      for (const codec of codecs) {
        const candidate = {
          codec: codec,
          width: width,
          height: height,
          bitrate: 6_000_000,
          framerate: fps,
          bitrateMode: "variable",
          latencyMode: "quality",
          avc: { format: "avc" },
        };
        try {
          const sup = await VideoEncoder.isConfigSupported(candidate);
          if (sup && sup.supported) {
            vcConfig = candidate;
            break;
          }
        } catch (_) {}
      }
    }

    if (vcConfig) {
      // Encode optional audio first
      let audioRes = null;
      if (audioSource) {
        report(0.21, "Memproses lagu...");
        try {
          audioRes = await encodeAudioTrack(audioSource, durasi);
        } catch (_) {
          audioRes = null;
        }
      }
      if (signal && signal.aborted) throw new DOMException("Dibatalkan", "AbortError");

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d", { alpha: false });

      const videoSamples = [];
      let avcC = null;
      const frameDur90k = Math.round(90000 / fps);
      const frameDurUs = Math.round(1e6 / fps);

      let encError = null;
      const encoder = new VideoEncoder({
        output: function (chunk, meta) {
          if (meta && meta.decoderConfig && meta.decoderConfig.description) {
            avcC = new Uint8Array(meta.decoderConfig.description);
          }
          const data = new Uint8Array(chunk.byteLength);
          chunk.copyTo(data);
          videoSamples.push({
            data: data,
            duration: frameDur90k,
            key: chunk.type === "key",
          });
        },
        error: function (e) {
          encError = e;
        },
      });

      encoder.configure(vcConfig);

      try {
        for (let f = 0; f < totalFrames; f++) {
          if (signal && signal.aborted) {
            throw new DOMException("Dibatalkan", "AbortError");
          }
          if (encError) throw encError;

          const t = f / fps;
          engine.gambar(ctx, film, t, fullLoader, { skala: width / engine.WIDTH });
          if (watermark) drawWatermark(ctx, width, height);

          const vf = new VideoFrame(canvas, {
            timestamp: f * frameDurUs,
            duration: frameDurUs,
          });
          encoder.encode(vf, { keyFrame: f % (fps * 2) === 0 });
          vf.close();

          // Backpressure control
          while (encoder.encodeQueueSize > 8) {
            await new Promise((r) => setTimeout(r, 4));
          }

          if (f % 6 === 0 || f === totalFrames - 1) {
            report(0.22 + ((f + 1) / totalFrames) * 0.72, "Merender video MP4 HD...");
            await new Promise((r) => setTimeout(r, 0));
          }
        }

        report(0.95, "Menyusun berkas MP4...");
        await encoder.flush();
      } finally {
        try {
          encoder.close();
        } catch (_) {}
      }

      if (!avcC || !videoSamples.length) {
        throw new Error("Gagal menyusun track video H.264.");
      }

      const blob = muxMp4({
        width,
        height,
        videoSamples,
        avcC,
        audioSamples: audioRes ? audioRes.samples : null,
        audioConfig: audioRes ? audioRes.audioConfig : null,
        sampleRate: audioRes ? audioRes.sampleRate : 48000,
        channels: audioRes ? audioRes.channels : 2,
      });

      report(1, "Selesai!");
      return { blob, ext: "mp4", mime: "video/mp4" };
    }

    // Fallback: MediaRecorder WebM
    return exportWebmFallback({ engine, film, fullLoader, durasi, fps, width: 720, height: 1280, watermark, signal, report });
  }

  async function exportWebmFallback({ engine, film, fullLoader, durasi, fps, width, height, watermark = false, signal, report }) {
    if (typeof MediaRecorder === "undefined") {
      throw new Error("Browser ini belum mendukung perekaman video. Gunakan Chrome, Edge, atau Safari terbaru.");
    }
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    if (typeof canvas.captureStream !== "function") {
      throw new Error("Browser ini belum mendukung canvas.captureStream untuk ekspor video.");
    }
    const ctx = canvas.getContext("2d", { alpha: false });
    const stream = canvas.captureStream(fps);
    const candidates = [
      { mime: "video/mp4;codecs=avc1.42E01E", ext: "mp4", outMime: "video/mp4" },
      { mime: "video/mp4", ext: "mp4", outMime: "video/mp4" },
      { mime: "video/webm;codecs=vp9", ext: "webm", outMime: "video/webm" },
      { mime: "video/webm;codecs=vp8", ext: "webm", outMime: "video/webm" },
      { mime: "video/webm", ext: "webm", outMime: "video/webm" },
    ];
    let picked = { mime: "", ext: "webm", outMime: "video/webm" };
    for (const c of candidates) {
      if (typeof MediaRecorder.isTypeSupported === "function" && MediaRecorder.isTypeSupported(c.mime)) {
        picked = c;
        break;
      }
    }
    const recOpts = { videoBitsPerSecond: 4_000_000 };
    if (picked.mime) recOpts.mimeType = picked.mime;
    const rec = new MediaRecorder(stream, recOpts);
    const chunks = [];
    rec.ondataavailable = (e) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };

    const donePromise = new Promise((resolve) => {
      rec.onstop = () => resolve(new Blob(chunks, { type: picked.outMime }));
    });

    const stopTracks = () => {
      try {
        stream.getTracks().forEach((tr) => tr.stop());
      } catch (_) {}
    };

    rec.start();
    const start = performance.now();
    try {
      await new Promise((resolve, reject) => {
        function tick(now) {
          if (signal && signal.aborted) {
            if (rec.state !== "inactive") rec.stop();
            reject(new DOMException("Dibatalkan", "AbortError"));
            return;
          }
          const t = (now - start) / 1000;
          if (t >= durasi) {
            engine.gambar(ctx, film, durasi, fullLoader, { skala: width / engine.WIDTH });
            if (watermark) drawWatermark(ctx, width, height);
            if (rec.state !== "inactive") rec.stop();
            resolve();
            return;
          }
          engine.gambar(ctx, film, t, fullLoader, { skala: width / engine.WIDTH });
          if (watermark) drawWatermark(ctx, width, height);
          report(0.22 + (t / durasi) * 0.75, "Merekam video...");
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    } finally {
      stopTracks();
    }

    const blob = await donePromise;
    report(1, "Selesai!");
    return { blob, ext: picked.ext, mime: picked.outMime };
  }

  // ── Plain-Background Auto-Cutout Utility for Custom Couple Illustrations ──
  async function processCoupleImage(file) {
    const rawUrl = URL.createObjectURL(file);
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = rawUrl;
    });

    const maxDim = 1100;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Check if already has transparency
    let transparentCorners = 0;
    const corners = [0, w - 1, (h - 1) * w, (h - 1) * w + (w - 1)];
    for (const c of corners) {
      if (data[c * 4 + 3] < 200) transparentCorners++;
    }
    if (transparentCorners >= 2) {
      return {
        src: rawUrl,
        rawSrc: rawUrl,
        cutoutSrc: rawUrl,
        lebar: img.naturalWidth,
        tinggi: img.naturalHeight,
        bening: true,
        hasPlainBg: true,
      };
    }

    // Check if corners share a uniform plain background color (illustration cutout)
    const c0 = corners[0] * 4;
    const r0 = data[c0], g0 = data[c0 + 1], b0 = data[c0 + 2];
    let uniform = true;
    for (const c of corners.slice(1)) {
      const i = c * 4;
      const dist = Math.abs(data[i] - r0) + Math.abs(data[i + 1] - g0) + Math.abs(data[i + 2] - b0);
      if (dist > 45) {
        uniform = false;
        break;
      }
    }

    if (!uniform) {
      return {
        src: rawUrl,
        rawSrc: rawUrl,
        cutoutSrc: null,
        lebar: img.naturalWidth,
        tinggi: img.naturalHeight,
        bening: false,
        hasPlainBg: false,
      };
    }

    // Edge flood-fill removal for plain-background illustrations
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0, tail = 0;
    const tol = 42;

    const tryPush = (idx) => {
      if (visited[idx]) return;
      const p = idx * 4;
      const dist = Math.abs(data[p] - r0) + Math.abs(data[p + 1] - g0) + Math.abs(data[p + 2] - b0);
      if (dist <= tol) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      tryPush(x);
      tryPush((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      tryPush(y * w);
      tryPush(y * w + (w - 1));
    }

    let removed = 0;
    while (head < tail) {
      const idx = queue[head++];
      data[idx * 4 + 3] = 0;
      removed++;
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) tryPush(idx - 1);
      if (x < w - 1) tryPush(idx + 1);
      if (y > 0) tryPush(idx - w);
      if (y < h - 1) tryPush(idx + w);
    }

    // Only accept cutout if a meaningful background region was removed (5%..85%)
    const ratio = removed / (w * h);
    if (ratio < 0.05 || ratio > 0.88) {
      return {
        src: rawUrl,
        rawSrc: rawUrl,
        cutoutSrc: null,
        lebar: img.naturalWidth,
        tinggi: img.naturalHeight,
        bening: false,
        hasPlainBg: false,
      };
    }

    ctx.putImageData(imgData, 0, 0);
    let cutoutBlob = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.92));
    if (!cutoutBlob) {
      cutoutBlob = await new Promise((r) => canvas.toBlob(r, "image/png"));
    }
    if (!cutoutBlob) {
      return {
        src: rawUrl,
        rawSrc: rawUrl,
        cutoutSrc: null,
        lebar: img.naturalWidth,
        tinggi: img.naturalHeight,
        bening: false,
        hasPlainBg: false,
      };
    }
    const cutoutUrl = URL.createObjectURL(cutoutBlob);
    return {
      src: cutoutUrl,
      rawSrc: rawUrl,
      cutoutSrc: cutoutUrl,
      lebar: w,
      tinggi: h,
      bening: true,
      hasPlainBg: true,
    };
  }

  global.NgantenRevealExporter = Object.freeze({
    exportVideo: exportVideo,
    processCoupleImage: processCoupleImage,
    drawWatermark: drawWatermark,
  });
})(typeof window !== "undefined" ? window : globalThis);
