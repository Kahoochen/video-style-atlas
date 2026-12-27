(() => {
  if (window.__MOTION_CLIPPER_LOADED__) return;
  window.__MOTION_CLIPPER_LOADED__ = true;

  let panel = null;
  let activeVideo = null;
  let inTime = 0;
  let outTime = 5;
  let isLooping = false;
  let isRecording = false;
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

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    const m = Math.floor(sec / 60);
    const s = (sec % 60).toFixed(2).padStart(5, "0");
    return `${String(m).padStart(2, "0")}:${s}`;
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

  function buildAiPrompt(clipName) {
    const dur = Math.max(0.1, outTime - inTime).toFixed(2);
    return [
      `请使用 Remotion 复刻以下参考视频片段，并按 AGENTS.md 规范执行双版入库（复刻原版 + 同代码去风格几何白模版，横竖屏 16:9 & 9:16 均适配）：`,
      `- 来源网页：${location.href}`,
      `- 截取片段：${fmt(inTime)} → ${fmt(outTime)}（时长 ${dur}s）`,
      `- 导出文件名：${clipName}`,
      `- 要求：只提取运动骨架（布局、3D 镜头、速度曲线、回弹、交错时序、转场、运动模糊）写入 MotionTemplate；配色/字体/材质/辉光独立写入 StyleToken；永久禁止「缓慢推进」。`,
    ].join("\n");
  }

  function buildCliCommand() {
    const start = inTime.toFixed(2);
    const end = outTime.toFixed(2);
    const slug = `clip_${Date.now().toString().slice(-6)}`;
    return `yt-dlp -f "bv*+ba/b" --merge-output-format mp4 -o "${slug}_full.mp4" "${location.href}"; ffmpeg -y -ss ${start} -to ${end} -i "${slug}_full.mp4" -c:v libx264 -c:a aac "${slug}.mp4"`;
  }

  function setStatus(msg) {
    if (!panel) return;
    const el = panel.querySelector("#mc-status");
    if (el) el.textContent = msg;
  }

  function updateUI() {
    if (!panel || !activeVideo) return;
    const dur = isFinite(activeVideo.duration) && activeVideo.duration > 0 ? activeVideo.duration : 60;
    const cur = activeVideo.currentTime || 0;
    panel.querySelector("#mc-cur").textContent = `${fmt(cur)} / ${fmt(dur)}`;
    panel.querySelector("#mc-in-val").textContent = fmt(inTime);
    panel.querySelector("#mc-out-val").textContent = fmt(outTime);
    panel.querySelector("#mc-dur-val").textContent = `${Math.max(0, outTime - inTime).toFixed(2)}s`;

    const inSlider = panel.querySelector("#mc-in-range");
    const outSlider = panel.querySelector("#mc-out-range");
    inSlider.max = dur.toFixed(2);
    outSlider.max = dur.toFixed(2);
    inSlider.value = inTime.toFixed(2);
    outSlider.value = outTime.toFixed(2);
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

  async function recordSelectedClip() {
    if (!activeVideo) return setStatus("未检测到页面视频");
    if (isRecording) return;
    if (outTime <= inTime + 0.1) return setStatus("出点必须大于入点");

    const streamFn = activeVideo.captureStream || activeVideo.mozCaptureStream;
    if (!streamFn) {
      copyText(buildCliCommand());
      return setStatus("浏览器不支持 captureStream，已复制 yt-dlp+ffmpeg 无损剪辑命令！");
    }

    try {
      isRecording = true;
      isLooping = false;
      const wasMuted = activeVideo.muted;
      activeVideo.pause();
      activeVideo.currentTime = inTime;
      await new Promise((r) => setTimeout(r, 180));

      const stream = streamFn.call(activeVideo);
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_500_000 });
      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const clipName = `motion_clip_${Math.round(inTime)}s_${Math.round(outTime)}s.webm`;
      recorder.onstop = () => {
        isRecording = false;
        activeVideo.muted = wasMuted;
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = clipName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        copyText(buildAiPrompt(clipName));
        setStatus(`已导出 ${clipName}，并复制 AI 复现指令！`);
      };

      setStatus(`正在录制片段 ${fmt(inTime)} → ${fmt(outTime)}...`);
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
      copyText(buildCliCommand());
      setStatus("该站点视频受跨域保护，已自动复制 yt-dlp+ffmpeg 无损剪辑命令！");
    }
  }

  function createPanel() {
    panel = document.createElement("div");
    panel.id = "motion-clipper-root";
    panel.innerHTML = `
      <style>
        #motion-clipper-root {
          position: fixed;
          right: 20px;
          bottom: 20px;
          width: 360px;
          background: rgba(17, 19, 24, 0.96);
          color: #F4F4F5;
          border: 1px solid rgba(255, 90, 0, 0.45);
          border-radius: 14px;
          padding: 14px 16px;
          font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
          font-size: 12.5px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
          z-index: 2147483647;
          backdrop-filter: blur(12px);
        }
        #motion-clipper-root .mc-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }
        #motion-clipper-root .mc-title {
          font-weight: 700;
          font-size: 13.5px;
          color: #FF7A2F;
        }
        #motion-clipper-root .mc-close {
          border: none;
          background: transparent;
          color: #A1A1AA;
          font-size: 16px;
          cursor: pointer;
        }
        #motion-clipper-root .mc-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin: 7px 0;
        }
        #motion-clipper-root .mc-mono {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 11.5px;
          color: #E4E4E7;
        }
        #motion-clipper-root input[type="range"] {
          width: 100%;
          accent-color: #FF5A00;
        }
        #motion-clipper-root .mc-btn {
          flex: 1;
          padding: 7px 10px;
          border-radius: 8px;
          border: 1px solid #3F3F46;
          background: #27272A;
          color: #FAFAFA;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        #motion-clipper-root .mc-btn:hover { border-color: #FF5A00; }
        #motion-clipper-root .mc-btn-primary {
          background: #FF5A00;
          border-color: #FF5A00;
          color: #FFF;
        }
        #motion-clipper-root .mc-btn-primary:hover { background: #E04F00; }
        #motion-clipper-root .mc-status {
          margin-top: 8px;
          padding: 7px 10px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.06);
          color: #D4D4D8;
          font-size: 11.5px;
          line-height: 1.45;
        }
      </style>
      <div class="mc-head">
        <span class="mc-title">✂ MotionClipper · 片段截取器</span>
        <button class="mc-close" id="mc-close">×</button>
      </div>
      <div class="mc-row">
        <span>当前进度</span>
        <span class="mc-mono" id="mc-cur">00:00.00 / 00:00.00</span>
      </div>
      <div class="mc-row">
        <span>入点 IN <b class="mc-mono" id="mc-in-val">00:00.00</b></span>
        <span>片段 <b class="mc-mono" id="mc-dur-val">5.00s</b></span>
        <span>出点 OUT <b class="mc-mono" id="mc-out-val">00:05.00</b></span>
      </div>
      <input type="range" id="mc-in-range" min="0" max="60" step="0.05" value="0" />
      <input type="range" id="mc-out-range" min="0" max="60" step="0.05" value="5" />
      <div class="mc-row">
        <button class="mc-btn" id="mc-set-in">设当前为入点</button>
        <button class="mc-btn" id="mc-set-out">设当前为出点</button>
        <button class="mc-btn" id="mc-loop">循环试看</button>
      </div>
      <div class="mc-row">
        <button class="mc-btn mc-btn-primary" id="mc-export">导出片段 + 复制 AI 复现指令</button>
      </div>
      <div class="mc-row">
        <button class="mc-btn" id="mc-copy-prompt">仅复制 AI 复现指令</button>
        <button class="mc-btn" id="mc-copy-cli">复制 yt-dlp 无损剪辑命令</button>
      </div>
      <div class="mc-status" id="mc-status">就绪：拖动滑块或点击「设入点/出点」选取想要复现的动效片段。</div>
    `;
    document.body.appendChild(panel);

    panel.querySelector("#mc-close").onclick = () => (panel.style.display = "none");
    panel.querySelector("#mc-in-range").oninput = (e) => {
      inTime = parseFloat(e.target.value);
      if (inTime >= outTime) outTime = inTime + 0.5;
      if (activeVideo) activeVideo.currentTime = inTime;
      updateUI();
    };
    panel.querySelector("#mc-out-range").oninput = (e) => {
      outTime = parseFloat(e.target.value);
      if (outTime <= inTime) inTime = Math.max(0, outTime - 0.5);
      if (activeVideo) activeVideo.currentTime = outTime;
      updateUI();
    };
    panel.querySelector("#mc-set-in").onclick = () => {
      if (!activeVideo) return;
      inTime = activeVideo.currentTime;
      if (outTime <= inTime) outTime = Math.min(activeVideo.duration || inTime + 5, inTime + 5);
      updateUI();
      setStatus(`已设入点：${fmt(inTime)}`);
    };
    panel.querySelector("#mc-set-out").onclick = () => {
      if (!activeVideo) return;
      outTime = activeVideo.currentTime;
      if (outTime <= inTime) inTime = Math.max(0, outTime - 3);
      updateUI();
      setStatus(`已设出点：${fmt(outTime)}`);
    };
    panel.querySelector("#mc-loop").onclick = (e) => {
      isLooping = !isLooping;
      e.target.textContent = isLooping ? "停止循环" : "循环试看";
      if (isLooping && activeVideo) {
        activeVideo.currentTime = inTime;
        activeVideo.play().catch(() => {});
      }
    };
    panel.querySelector("#mc-export").onclick = recordSelectedClip;
    panel.querySelector("#mc-copy-prompt").onclick = () => {
      copyText(buildAiPrompt(`clip_${Math.round(inTime)}s_${Math.round(outTime)}s.mp4`));
      setStatus("已复制 AI Remotion 复现指令，直接粘贴发给 AI 即可！");
    };
    panel.querySelector("#mc-copy-cli").onclick = () => {
      copyText(buildCliCommand());
      setStatus("已复制本地 yt-dlp + ffmpeg 无损剪辑命令！");
    };
  }

  function togglePanel() {
    activeVideo = findBestVideo();
    if (!panel) createPanel();
    const show = panel.style.display === "none" || !panel.style.display;
    panel.style.display = show ? "block" : "none";
    if (show && activeVideo) {
      const dur = isFinite(activeVideo.duration) && activeVideo.duration > 0 ? activeVideo.duration : 10;
      inTime = Math.min(activeVideo.currentTime || 0, Math.max(0, dur - 1));
      outTime = Math.min(dur, inTime + 5);
      updateUI();
      setStatus(`已锁定页面视频 (${activeVideo.videoWidth}×${activeVideo.videoHeight})，请选取片段。`);
      if (!rafId) tickLoop();
    } else if (show) {
      setStatus("当前页面暂未检测到可播放的 <video> 元素，请先点击播放视频后再试。");
    }
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === "MOTION_CLIPPER_TOGGLE") {
      togglePanel();
    }
  });
})();
