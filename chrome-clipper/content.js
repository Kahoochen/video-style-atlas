(() => {
  if (window.__MOTION_CLIPPER_V2__) return;
  window.__MOTION_CLIPPER_V2__ = true;

  let panel = null;
  let activeVideo = null;
  let inTime = 0;
  let outTime = 5;
  let isLooping = false;
  let isRecording = false;
  let isMinimized = false;
  let rafId = null;

  function findBestVideo() {
    const videos = Array.from(document.querySelectorAll("video")).filter(
      (v) => v.readyState >= 1 && v.videoWidth > 0 && v.offsetWidth > 60
    );
    if (!videos.length) return document.querySelector("video");
    videos.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const visA = ra.bottom > 0 && ra.top < window.innerHeight ? ra.width * ra.height : 0;
      const visB = rb.bottom > 0 && rb.top < window.innerHeight ? rb.width * rb.height : 0;
      return visB - visA;
    });
    return videos[0];
  }

  function fmtMs(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const ms = Math.floor((sec % 1) * 1000);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;
  }

  function copyText(text) {
    navigator.clipboard.writeText(text).catch(() => {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    });
  }

  function getDur() {
    return activeVideo && isFinite(activeVideo.duration) && activeVideo.duration > 0
      ? activeVideo.duration
      : 30;
  }

  function buildAiPrompt(clipName, fullVideo) {
    const dur = Math.max(0.1, outTime - inTime).toFixed(3);
    return [
      `请反解并复刻以下参考视频${fullVideo ? "（全片）" : "片段"}，按 AGENTS.md 规范用 Remotion 双版入库（复刻原版 + 同代码去风格几何白模版，横竖屏 16:9 & 9:16 均适配）：`,
      `- 来源平台/链接：${location.href}`,
      `- 截取范围：${fmtMs(inTime)} → ${fmtMs(outTime)}（时长 ${dur} 秒）`,
      `- 导出文件名：${clipName}`,
      `- 反解要求：完整拆解运镜、转场、速度曲线、回弹、交错时序、文字效果与光学后期；动效骨架写入 MotionTemplate，配色/字体/材质独立写入 StyleToken；永久禁止第5点「缓慢推进」。`,
    ].join("\n");
  }

  function buildCliCommand(fullVideo) {
    const slug = `clip_${Date.now().toString().slice(-6)}`;
    if (fullVideo) {
      return `yt-dlp -f "bv*+ba/b" --merge-output-format mp4 -o "${slug}_full.mp4" "${location.href}"`;
    }
    return `yt-dlp -f "bv*+ba/b" --merge-output-format mp4 -o "${slug}_raw.mp4" "${location.href}"; ffmpeg -y -ss ${inTime.toFixed(3)} -to ${outTime.toFixed(3)} -i "${slug}_raw.mp4" -c:v libx264 -c:a aac "${slug}.mp4"`;
  }

  function setStatus(msg) {
    if (!panel) return;
    const el = panel.querySelector("#mc-status");
    if (el) el.textContent = msg;
  }

  function updateUI() {
    if (!panel || !activeVideo) return;
    const dur = getDur();
    const cur = activeVideo.currentTime || 0;
    const span = Math.max(0, outTime - inTime);

    panel.querySelector("#mc-play-btn").textContent = activeVideo.paused ? "▶" : "❚❚";
    panel.querySelector("#mc-cur").textContent = `${fmtMs(cur)} / ${fmtMs(dur)}`;
    panel.querySelector("#mc-in-val").textContent = fmtMs(inTime);
    panel.querySelector("#mc-out-val").textContent = fmtMs(outTime);
    panel.querySelector("#mc-dur-pill").textContent = `${span.toFixed(3)} 秒`;

    const inPct = (inTime / dur) * 100;
    const outPct = (outTime / dur) * 100;
    const curPct = (cur / dur) * 100;

    const sel = panel.querySelector("#mc-selection");
    sel.style.left = `${inPct}%`;
    sel.style.width = `${Math.max(1, outPct - inPct)}%`;

    const playhead = panel.querySelector("#mc-playhead");
    playhead.style.left = `${curPct}%`;

    const inSlider = panel.querySelector("#mc-in-range");
    const outSlider = panel.querySelector("#mc-out-range");
    inSlider.max = dur.toFixed(3);
    outSlider.max = dur.toFixed(3);
    inSlider.value = inTime.toFixed(3);
    outSlider.value = outTime.toFixed(3);

    // Update tick timestamps along filmstrip
    const ticks = panel.querySelectorAll(".mc-tick");
    ticks.forEach((el, idx) => {
      const t = (dur * idx) / Math.max(1, ticks.length - 1);
      el.textContent = fmtMs(t);
    });
  }

  function tickLoop() {
    if (activeVideo && panel && panel.style.display !== "none") {
      updateUI();
      if (isLooping && activeVideo.currentTime >= outTime) {
        activeVideo.currentTime = inTime;
        activeVideo.play().catch(() => {});
      }
    }
    rafId = requestAnimationFrame(tickLoop);
  }

  async function captureFilmstrip() {
    if (!activeVideo || !panel) return;
    const strip = panel.querySelector("#mc-strip-thumbs");
    if (!strip) return;
    const dur = getDur();
    const count = 8;
    const wasPaused = activeVideo.paused;
    const origTime = activeVideo.currentTime;
    const canvas = document.createElement("canvas");
    canvas.width = 96;
    canvas.height = 54;
    const ctx = canvas.getContext("2d");

    try {
      activeVideo.pause();
      const urls = [];
      for (let i = 0; i < count; i++) {
        activeVideo.currentTime = Math.min(dur - 0.05, (dur * i) / count);
        await new Promise((r) => setTimeout(r, 90));
        ctx.drawImage(activeVideo, 0, 0, canvas.width, canvas.height);
        urls.push(canvas.toDataURL("image/jpeg", 0.65));
      }
      strip.innerHTML = urls
        .map((u) => `<img src="${u}" style="width:${100 / count}%;height:100%;object-fit:cover;display:block;pointer-events:none;" />`)
        .join("");
      activeVideo.currentTime = origTime;
      if (!wasPaused) activeVideo.play().catch(() => {});
      setStatus("已载入胶片缩略图，可精准拖动入出点截取片段。");
    } catch (e) {
      activeVideo.currentTime = origTime;
      if (!wasPaused) activeVideo.play().catch(() => {});
      setStatus("该站点视频开启了跨域保护（无法抽帧缩略图），仍可直接用时间轴打点并复制无损剪辑命令。");
    }
  }

  async function recordRange(fullVideo) {
    if (!activeVideo) return setStatus("未检测到页面视频，请先点击播放视频。");
    if (isRecording) return;

    const dur = getDur();
    if (fullVideo) {
      inTime = 0;
      outTime = dur;
      updateUI();
    }
    if (outTime <= inTime + 0.1) return setStatus("出点必须大于入点");

    const streamFn = activeVideo.captureStream || activeVideo.mozCaptureStream;
    if (!streamFn) {
      copyText(buildCliCommand(fullVideo));
      return setStatus("浏览器不支持直接录制，已复制 yt-dlp+ffmpeg 无损下载剪辑命令！");
    }

    try {
      isRecording = true;
      isLooping = false;
      activeVideo.pause();
      activeVideo.currentTime = inTime;
      await new Promise((r) => setTimeout(r, 160));

      const stream = streamFn.call(activeVideo);
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5_000_000 });
      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const clipName = fullVideo
        ? `motion_full_${Date.now().toString().slice(-5)}.webm`
        : `motion_clip_${inTime.toFixed(1)}s_${outTime.toFixed(1)}s.webm`;

      recorder.onstop = () => {
        isRecording = false;
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = clipName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        copyText(buildAiPrompt(clipName, fullVideo));
        setStatus(`已导出 ${clipName}，并已复制 AI 反解复现指令！`);
      };

      setStatus(`正在实时截取 ${fmtMs(inTime)} → ${fmtMs(outTime)}...`);
      recorder.start(100);
      await activeVideo.play();

      const checkEnd = () => {
        if (!isRecording) return;
        if (activeVideo.currentTime >= outTime || activeVideo.ended) {
          activeVideo.pause();
          recorder.stop();
        } else {
          requestAnimationFrame(checkEnd);
        }
      };
      requestAnimationFrame(checkEnd);
    } catch (err) {
      isRecording = false;
      copyText(buildCliCommand(fullVideo));
      setStatus("该平台视频受跨域保护，已自动复制 yt-dlp + ffmpeg 原画无损剪辑命令（粘贴到终端即可导出）！");
    }
  }

  function makeDraggable(root, handle) {
    let dragging = false;
    let startX = 0, startY = 0, startLeft = 0, startTop = 0;
    handle.addEventListener("mousedown", (e) => {
      if (e.target.closest("button")) return;
      dragging = true;
      const rect = root.getBoundingClientRect();
      root.style.right = "auto";
      root.style.bottom = "auto";
      root.style.left = rect.left + "px";
      root.style.top = rect.top + "px";
      startX = e.clientX;
      startY = e.clientY;
      startLeft = rect.left;
      startTop = rect.top;
    });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      root.style.left = Math.max(8, startLeft + (e.clientX - startX)) + "px";
      root.style.top = Math.max(8, startTop + (e.clientY - startY)) + "px";
    });
    window.addEventListener("mouseup", () => (dragging = false));
  }

  function createPanel() {
    panel = document.createElement("div");
    panel.id = "motion-clipper-v2";
    panel.innerHTML = `
      <style>
        #motion-clipper-v2 {
          position: fixed;
          right: 22px;
          bottom: 22px;
          width: 470px;
          max-width: calc(100vw - 24px);
          background: rgba(15, 17, 22, 0.96);
          color: #F4F4F5;
          border: 1px solid rgba(250, 204, 21, 0.35);
          border-radius: 14px;
          font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
          font-size: 12px;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
          z-index: 2147483647;
          backdrop-filter: blur(14px);
          overflow: hidden;
          user-select: none;
        }
        #motion-clipper-v2 .mc-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 14px;
          background: rgba(255, 255, 255, 0.04);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          cursor: move;
        }
        #motion-clipper-v2 .mc-title { font-weight: 700; color: #FACC15; font-size: 13px; }
        #motion-clipper-v2 .mc-drag-hint { color: #71717A; font-size: 11px; }
        #motion-clipper-v2 .mc-win-btns { display: flex; gap: 6px; }
        #motion-clipper-v2 .mc-win-btn {
          border: 1px solid #3F3F46;
          background: #27272A;
          color: #E4E4E7;
          border-radius: 6px;
          padding: 2px 8px;
          font-size: 11px;
          cursor: pointer;
        }
        #motion-clipper-v2 .mc-win-btn:hover { border-color: #FACC15; color: #FACC15; }
        #motion-clipper-v2 .mc-body { padding: 12px 14px 14px; }
        #motion-clipper-v2 .mc-timeline-wrap {
          display: flex;
          align-items: stretch;
          gap: 10px;
          margin-bottom: 8px;
        }
        #motion-clipper-v2 .mc-play {
          width: 44px;
          border-radius: 8px;
          border: 1px solid #3F3F46;
          background: #1F222A;
          color: #FACC15;
          font-size: 16px;
          cursor: pointer;
          flex-shrink: 0;
        }
        #motion-clipper-v2 .mc-strip {
          position: relative;
          flex: 1;
          height: 54px;
          background: linear-gradient(90deg, #181B22 0%, #232732 50%, #181B22 100%);
          border: 1px solid #3F3F46;
          border-radius: 8px;
          overflow: hidden;
          cursor: pointer;
        }
        #motion-clipper-v2 .mc-strip-thumbs {
          position: absolute;
          inset: 0;
          display: flex;
          opacity: 0.78;
        }
        #motion-clipper-v2 .mc-selection {
          position: absolute;
          top: 0;
          bottom: 0;
          background: rgba(250, 204, 21, 0.22);
          border-left: 3px solid #FACC15;
          border-right: 3px solid #FACC15;
          pointer-events: none;
        }
        #motion-clipper-v2 .mc-playhead {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 2px;
          background: #FFFFFF;
          box-shadow: 0 0 6px #FFFFFF;
          pointer-events: none;
        }
        #motion-clipper-v2 .mc-ticks {
          display: flex;
          justify-content: space-between;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 10px;
          color: #71717A;
          margin-bottom: 8px;
          padding-left: 54px;
        }
        #motion-clipper-v2 .mc-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 6px;
          margin: 7px 0;
          flex-wrap: wrap;
        }
        #motion-clipper-v2 .mc-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
        #motion-clipper-v2 .mc-pill {
          background: rgba(250, 204, 21, 0.16);
          color: #FACC15;
          border: 1px solid rgba(250, 204, 21, 0.4);
          border-radius: 999px;
          padding: 2px 9px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-weight: 700;
        }
        #motion-clipper-v2 input[type="range"] { width: 100%; accent-color: #FACC15; margin: 2px 0; }
        #motion-clipper-v2 .mc-btn {
          flex: 1;
          padding: 6px 9px;
          border-radius: 7px;
          border: 1px solid #3F3F46;
          background: #23262F;
          color: #F4F4F5;
          font-size: 11.5px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }
        #motion-clipper-v2 .mc-btn:hover { border-color: #FACC15; }
        #motion-clipper-v2 .mc-btn-yellow {
          background: #FACC15;
          border-color: #FACC15;
          color: #111318;
          font-weight: 700;
        }
        #motion-clipper-v2 .mc-btn-yellow:hover { background: #EAB308; }
        #motion-clipper-v2 .mc-status {
          margin-top: 8px;
          padding: 7px 10px;
          border-radius: 7px;
          background: rgba(255, 255, 255, 0.05);
          color: #D4D4D8;
          font-size: 11px;
          line-height: 1.45;
        }
      </style>
      <div class="mc-head" id="mc-drag-handle">
        <span class="mc-title">🎞 片段 · MotionClipper</span>
        <span class="mc-drag-hint">按住这里拖动面板</span>
        <div class="mc-win-btns">
          <button class="mc-win-btn" id="mc-min">-</button>
          <button class="mc-win-btn" id="mc-full-btn">全片</button>
          <button class="mc-win-btn" id="mc-close">×</button>
        </div>
      </div>
      <div class="mc-body" id="mc-body">
        <div class="mc-timeline-wrap">
          <button class="mc-play" id="mc-play-btn">▶</button>
          <div class="mc-strip" id="mc-strip" title="点击定位播放进度">
            <div class="mc-strip-thumbs" id="mc-strip-thumbs"></div>
            <div class="mc-selection" id="mc-selection"></div>
            <div class="mc-playhead" id="mc-playhead"></div>
          </div>
        </div>
        <div class="mc-ticks">
          <span class="mc-tick">00:00.000</span>
          <span class="mc-tick">00:05.000</span>
          <span class="mc-tick">00:10.000</span>
          <span class="mc-tick">00:15.000</span>
          <span class="mc-tick">00:20.000</span>
        </div>
        <div class="mc-row">
          <span>定位：<b class="mc-mono" id="mc-cur">00:00.000 / 00:00.000</b></span>
          <span>入点 <b class="mc-mono" id="mc-in-val">00:00.000</b> → 出点 <b class="mc-mono" id="mc-out-val">00:05.000</b></span>
          <span class="mc-pill" id="mc-dur-pill">5.000 秒</span>
        </div>
        <input type="range" id="mc-in-range" min="0" max="30" step="0.01" value="0" title="拖动调整入点" />
        <input type="range" id="mc-out-range" min="0" max="30" step="0.01" value="5" title="拖动调整出点" />
        <div class="mc-row">
          <button class="mc-btn" id="mc-set-in">设为入点</button>
          <button class="mc-btn" id="mc-set-out">设为出点</button>
          <button class="mc-btn" id="mc-load-strip">载入画面</button>
          <button class="mc-btn" id="mc-loop">循环试看</button>
        </div>
        <div class="mc-row">
          <button class="mc-btn mc-btn-yellow" id="mc-export-clip">下载片段 ↓ + 复制 AI 反解指令</button>
          <button class="mc-btn" id="mc-export-full">下载全片 ↓</button>
        </div>
        <div class="mc-row">
          <button class="mc-btn" id="mc-copy-prompt">仅复制 AI 反解指令</button>
          <button class="mc-btn" id="mc-copy-cli">复制 yt-dlp+ffmpeg 无损剪辑命令</button>
        </div>
        <div class="mc-status" id="mc-status">就绪：支持 Instagram / 抖音 / YouTube / B站 / 小红书，点击「载入画面」或直接拖滑块选取片段。</div>
      </div>
    `;
    (document.documentElement || document.body).appendChild(panel);
    makeDraggable(panel, panel.querySelector("#mc-drag-handle"));

    panel.querySelector("#mc-close").onclick = () => (panel.style.display = "none");
    panel.querySelector("#mc-min").onclick = () => {
      isMinimized = !isMinimized;
      panel.querySelector("#mc-body").style.display = isMinimized ? "none" : "block";
    };
    panel.querySelector("#mc-full-btn").onclick = () => {
      inTime = 0;
      outTime = getDur();
      updateUI();
      setStatus(`已选中全片：00:00.000 → ${fmtMs(outTime)}`);
    };
    panel.querySelector("#mc-play-btn").onclick = () => {
      if (!activeVideo) return;
      if (activeVideo.paused) activeVideo.play().catch(() => {});
      else activeVideo.pause();
    };
    panel.querySelector("#mc-strip").onclick = (e) => {
      if (!activeVideo) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      activeVideo.currentTime = pct * getDur();
      updateUI();
    };
    panel.querySelector("#mc-in-range").oninput = (e) => {
      inTime = parseFloat(e.target.value);
      if (inTime >= outTime) outTime = Math.min(getDur(), inTime + 0.3);
      if (activeVideo) activeVideo.currentTime = inTime;
      updateUI();
    };
    panel.querySelector("#mc-out-range").oninput = (e) => {
      outTime = parseFloat(e.target.value);
      if (outTime <= inTime) inTime = Math.max(0, outTime - 0.3);
      if (activeVideo) activeVideo.currentTime = outTime;
      updateUI();
    };
    panel.querySelector("#mc-set-in").onclick = () => {
      if (!activeVideo) return;
      inTime = activeVideo.currentTime;
      if (outTime <= inTime) outTime = Math.min(getDur(), inTime + 5);
      updateUI();
      setStatus(`已设入点：${fmtMs(inTime)}`);
    };
    panel.querySelector("#mc-set-out").onclick = () => {
      if (!activeVideo) return;
      outTime = activeVideo.currentTime;
      if (outTime <= inTime) inTime = Math.max(0, outTime - 3);
      updateUI();
      setStatus(`已设出点：${fmtMs(outTime)}`);
    };
    panel.querySelector("#mc-load-strip").onclick = captureFilmstrip;
    panel.querySelector("#mc-loop").onclick = (e) => {
      isLooping = !isLooping;
      e.target.textContent = isLooping ? "停止循环" : "循环试看";
      if (isLooping && activeVideo) {
        activeVideo.currentTime = inTime;
        activeVideo.play().catch(() => {});
      }
    };
    panel.querySelector("#mc-export-clip").onclick = () => recordRange(false);
    panel.querySelector("#mc-export-full").onclick = () => recordRange(true);
    panel.querySelector("#mc-copy-prompt").onclick = () => {
      copyText(buildAiPrompt(`clip_${inTime.toFixed(1)}s_${outTime.toFixed(1)}s.mp4`, false));
      setStatus("已复制 AI 反解复现指令，直接粘贴发给 AI 即可！");
    };
    panel.querySelector("#mc-copy-cli").onclick = () => {
      copyText(buildCliCommand(false));
      setStatus("已复制本机 yt-dlp + ffmpeg 原画无损剪辑命令！");
    };
  }

  function togglePanel() {
    activeVideo = findBestVideo();
    if (!panel || !document.contains(panel)) {
      panel = null;
      createPanel();
      panel.style.display = "none";
    }
    const show = panel.style.display === "none";
    panel.style.display = show ? "block" : "none";
    if (show && activeVideo) {
      const dur = getDur();
      inTime = Math.min(activeVideo.currentTime || 0, Math.max(0, dur - 1));
      outTime = Math.min(dur, inTime + 5);
      updateUI();
      setStatus(`已锁定当前视频 (${activeVideo.videoWidth}×${activeVideo.videoHeight})，点「载入画面」可生成胶片缩略图。`);
      if (!rafId) tickLoop();
    } else if (show) {
      setStatus("当前页面暂未检测到可播放的 <video>，请先点击播放视频后再点「载入画面」。");
    }
    return show ? "shown" : "hidden";
  }

  window.__MC_TOGGLE_PANEL__ = togglePanel;

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === "MOTION_CLIPPER_TOGGLE") togglePanel();
  });
})();
