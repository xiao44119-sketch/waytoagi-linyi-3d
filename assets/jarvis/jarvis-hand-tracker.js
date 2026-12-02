/* 贾维斯 V6.0 · MediaPipe 21点骨骼六态直觉手势引擎 (window.JarvisHandTracker)
 * 针对真机摄像头深度优化：
 *   1. 性能防卡顿：采用 256×192 离屏小画布 + 45ms (22fps) 节流推理，释放主线程算力，保障 3D 画面稳定 60fps！
 *   2. 真人手部人体工学判定（解决“捏合时后三指自然翘起导致漏判”问题），支持 6 大直觉手势：
 *      - 👌 拇指食指捏合 (PINCH)   : 任意后三指姿态下，拇指(#4)与食指(#8)靠近即锁定核心，双指拉开无级缩放
 *      - 🖐️ 五指张开 (OPEN PALM)   : 4~5 指舒展，驱动神经元皮质层悬浮展开，掌心位移实时磁悬浮控向
 *      - ✊ 握拳聚能 (FIST)        : 四指收拢握拳，全部全息神经切片瞬间向心坍缩聚能
 *      - ☝️ 食指激光指点 (POINT)   : 仅食指伸直，发射三维金色全息激光束指向空间模块
 *      - ✌️ 剪刀手光谱 (PEACE)     : 食指+中指伸直蓄力 0.55s，切换「漫威暖金琥珀 ↔ 冰青超算 ↔ 赤红警戒」光谱
 *      - 👋 左右挥手 (SWIPE WAVE)  : 掌心横向高速挥动，一把拨转切换全息功能模块
 */
(function (root) {
  'use strict';

  var HAND_CONNECTIONS = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],
    [13,17],[17,18],[18,19],[19,20],[0,17]
  ];

  var mpScriptPromise = null;
  function loadMediaPipeScript(basePath) {
    if (root.Hands) return Promise.resolve(root.Hands);
    if (mpScriptPromise) return mpScriptPromise;
    mpScriptPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = (basePath || './assets/lib/mediapipe/') + 'hands.js';
      s.onload = function () {
        if (root.Hands) resolve(root.Hands);
        else reject(new Error('MediaPipe Hands global missing'));
      };
      s.onerror = function () {
        mpScriptPromise = null;
        reject(new Error('Failed to load local MediaPipe hands.js'));
      };
      document.head.appendChild(s);
    });
    return mpScriptPromise;
  }

  function dist2D(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function createTracker(opts) {
    opts = opts || {};
    var videoEl = opts.videoEl;
    var canvasEl = opts.canvasEl;
    var ctx = canvasEl ? canvasEl.getContext('2d') : null;
    var basePath = opts.basePath || './assets/lib/mediapipe/';

    // 256×192 轻量离屏画布喂给 WASM，大幅降低像素拷贝与推理卡顿
    var inferCanvas = document.createElement('canvas');
    inferCanvas.width = 256;
    inferCanvas.height = 192;
    var inferCtx = inferCanvas.getContext('2d', { willReadFrequently: false });

    var mode = 'off'; // 'off' | 'camera' | 'demo'
    var stream = null;
    var handsInstance = null;
    var rafId = null;
    var busySending = false;
    var lastInferMs = 0;
    var INFER_INTERVAL_MS = 46; // ~21.7 FPS 推理，主渲染保持 60 FPS

    // 滤波与手势状态
    var smoothPalmX = 0.5, smoothPalmY = 0.5;
    var prevPalmX = null, prevPalmY = null;
    var prevTimestamp = 0;
    var smoothSpan = 0.5;
    var peaceHoldStart = 0;
    var peaceCooldownUntil = 0;
    var fistCooldownUntil = 0;
    var swipeCooldownUntil = 0;
    var pinchLocked = false;
    var currentGesture = 'IDLE';

    function classifyAndDispatch(landmarks, nowMs) {
      // 镜像 X 坐标，与镜面直觉一致
      var lm = new Array(21);
      for (var i = 0; i < 21; i++) {
        var src = landmarks[i];
        lm[i] = { x: 1 - src.x, y: src.y, z: src.z || 0 };
      }

      var wrist = lm[0];
      var midMcp = lm[9];
      var palmScale = Math.max(0.055, dist2D(wrist, midMcp));

      // 更宽容自然的真人手指伸展判定 (比较指尖与近端指节 PIP 到手腕距离)
      function isFingerExtended(tipIdx, pipIdx, mcpIdx) {
        var dTip = dist2D(lm[tipIdx], wrist);
        var dPip = dist2D(lm[pipIdx], wrist);
        var dMcp = dist2D(lm[mcpIdx], wrist);
        return dTip > dPip * 1.14 && dTip > dMcp * 1.28;
      }

      var idxExt = isFingerExtended(8, 6, 5);
      var midExt = isFingerExtended(12, 10, 9);
      var rngExt = isFingerExtended(16, 14, 13);
      var pnkExt = isFingerExtended(20, 18, 17);
      var extCount = (idxExt ? 1 : 0) + (midExt ? 1 : 0) + (rngExt ? 1 : 0) + (pnkExt ? 1 : 0);

      // 拇指尖(#4) 与 食指尖(#8) 归一化跨度
      var thumbIdxDist = dist2D(lm[4], lm[8]) / palmScale;
      var normSpan = Math.max(0, Math.min(1, (thumbIdxDist - 0.22) / 1.15));
      smoothSpan += (normSpan - smoothSpan) * 0.35;

      // 掌心位置与瞬时速度计算
      var rawPx = (wrist.x * 0.35 + midMcp.x * 0.65);
      var rawPy = (wrist.y * 0.35 + midMcp.y * 0.65);
      smoothPalmX += (rawPx - smoothPalmX) * 0.34;
      smoothPalmY += (rawPy - smoothPalmY) * 0.34;

      var dtSec = prevTimestamp ? Math.max(0.016, (nowMs - prevTimestamp) / 1000) : 0.045;
      var dx = prevPalmX !== null ? (smoothPalmX - prevPalmX) : 0;
      var dy = prevPalmY !== null ? (smoothPalmY - prevPalmY) : 0;
      var vx = dx / dtSec;

      var gestureLabel = '🖐️ 张掌控场';
      var peaceProg = 0;

      // 0. 检测横向快速挥手 (SWIPE WAVE: 张开手掌且横向速度 |vx| > 1.45)
      if (extCount >= 3 && Math.abs(vx) > 1.45 && nowMs > swipeCooldownUntil) {
        swipeCooldownUntil = nowMs + 900;
        var dir = vx > 0 ? 1 : -1;
        gestureLabel = dir > 0 ? '👋 右挥切模块' : '👋 左挥切模块';
        if (opts.onSwipe) opts.onSwipe(dir);
      }
      // 1. 握拳聚能 (四指全部弯曲收拢)
      else if (extCount === 0 && thumbIdxDist < 0.68) {
        gestureLabel = '✊ 握拳聚能';
        pinchLocked = false;
        peaceHoldStart = 0;
        if (nowMs > fistCooldownUntil) {
          fistCooldownUntil = nowMs + 950;
          if (opts.onFist) opts.onFist();
        }
      }
      // 2. 👌 拇指+食指捏合触发 / 双指卡尺缩放 (真人比 OK 手势时后三指可自由舒展！)
      else if (thumbIdxDist < 0.38 || (pinchLocked && thumbIdxDist < 1.35 && extCount >= 2)) {
        if (thumbIdxDist < 0.38) pinchLocked = true;
        // 若五指全大张开超过阈值则解除捏合锁，回到张掌模式
        if (extCount === 4 && thumbIdxDist > 0.98) {
          pinchLocked = false;
        }
        var scalePct = Math.round(smoothSpan * 100);
        gestureLabel = thumbIdxDist < 0.38 ? '👌 捏合锁定' : ('🤏 双指拉展 ' + scalePct + '%');
        peaceHoldStart = 0;
        if (opts.onPinchScale) opts.onPinchScale(smoothSpan, thumbIdxDist < 0.38);
      }
      // 3. ✌️ 剪刀手光谱切换 (食指+中指伸直，无名指+小指收起)
      else if (idxExt && midExt && !rngExt && !pnkExt && (dist2D(lm[8], lm[12]) / palmScale > 0.28)) {
        pinchLocked = false;
        gestureLabel = '✌️ 光谱切换';
        if (!peaceHoldStart) peaceHoldStart = nowMs;
        peaceProg = Math.min(1, (nowMs - peaceHoldStart) / 550);
        if (peaceProg >= 1 && nowMs > peaceCooldownUntil) {
          peaceCooldownUntil = nowMs + 1400;
          peaceHoldStart = 0;
          if (opts.onPeace) opts.onPeace();
        }
      }
      // 4. ☝️ 单食指激光指向 (仅食指伸直，中/无名/小指收起)
      else if (idxExt && !midExt && !rngExt && !pnkExt) {
        pinchLocked = false;
        peaceHoldStart = 0;
        gestureLabel = '☝️ 激光指点';
        if (opts.onIndexPoint) {
          opts.onIndexPoint(lm[8].x, lm[8].y);
        }
      }
      // 5. 🖐️ 五指张开悬浮展开与旋转
      else {
        pinchLocked = false;
        peaceHoldStart = 0;
        gestureLabel = '🖐️ 张掌展开';
        if (opts.onOpenPalm) {
          opts.onOpenPalm(dx, dy, smoothPalmX, smoothPalmY, smoothSpan);
        }
      }

      prevPalmX = smoothPalmX;
      prevPalmY = smoothPalmY;
      prevTimestamp = nowMs;
      currentGesture = gestureLabel;

      drawHandHud(lm, gestureLabel, peaceProg, pinchLocked);
      if (opts.onTelemetry) {
        opts.onTelemetry({
          gesture: gestureLabel,
          spanPct: Math.round(smoothSpan * 100),
          palmX: smoothPalmX,
          palmY: smoothPalmY,
          tipX: lm[8].x,
          tipY: lm[8].y,
          mode: mode
        });
      }
    }

    function drawHandHud(lm, label, peaceProg, isPinch) {
      if (!ctx || !canvasEl) return;
      var W = canvasEl.width, H = canvasEl.height;
      ctx.clearRect(0, 0, W, H);

      if (!lm) {
        ctx.fillStyle = 'rgba(255,190,92,0.75)';
        ctx.font = '600 10px "Space Mono",monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCANNING 21-PT HAND...', W * 0.5, H * 0.54);
        return;
      }

      // 骨骼连线（漫威贾维斯暖金 × 冰青双色）
      ctx.strokeStyle = isPinch ? 'rgba(255,196,86,0.95)' : 'rgba(110,232,255,0.88)';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      for (var i = 0; i < HAND_CONNECTIONS.length; i++) {
        var pair = HAND_CONNECTIONS[i];
        var a = lm[pair[0]], b = lm[pair[1]];
        ctx.moveTo(a.x * W, a.y * H);
        ctx.lineTo(b.x * W, b.y * H);
      }
      ctx.stroke();

      // 拇指(#4) ↔ 食指(#8) 动态卡尺虚线
      var t4 = lm[4], i8 = lm[8];
      ctx.save();
      ctx.strokeStyle = '#ffbe55';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(t4.x * W, t4.y * H);
      ctx.lineTo(i8.x * W, i8.y * H);
      ctx.stroke();
      ctx.restore();

      for (var j = 0; j < 21; j++) {
        var p = lm[j];
        var keyJoint = (j === 4 || j === 8 || j === 12 || j === 0);
        ctx.fillStyle = (j === 4 || j === 8) ? '#ffbe55' : '#eafaff';
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, keyJoint ? 2.9 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      if (peaceProg > 0.05) {
        ctx.strokeStyle = '#ffbe55';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(lm[9].x * W, lm[9].y * H, 15, -Math.PI / 2, -Math.PI / 2 + peaceProg * Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(5,10,18,0.78)';
      ctx.fillRect(3, 3, W - 6, 18);
      ctx.fillStyle = '#ffbe55';
      ctx.font = '700 10px "PingFang SC","Space Grotesk",sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, 7, 15);
    }

    // 免摄像头合成 21 自由度演示循环（覆盖全部核心手势）
    function buildSyntheticHand(tSec) {
      var phase = tSec % 14.0;
      var cx = 0.5, cy = 0.58;
      var modeTag = 'open';
      var pinchGap = 0.6;

      if (phase < 3.2) {
        modeTag = 'open';
        cx = 0.5 + Math.sin(phase / 3.2 * Math.PI * 2) * 0.20;
        cy = 0.56 + Math.cos(phase / 3.2 * Math.PI * 2) * 0.07;
      } else if (phase < 6.8) {
        modeTag = 'pinch';
        var k = (phase - 3.2) / 3.6;
        pinchGap = 0.03 + Math.sin(k * Math.PI * 0.5) * 0.88;
      } else if (phase < 9.2) {
        modeTag = 'point';
        cx = 0.5 + Math.cos((phase - 6.8) * 2.2) * 0.22;
        cy = 0.48 + Math.sin((phase - 6.8) * 2.2) * 0.14;
      } else if (phase < 11.4) {
        modeTag = 'fist';
      } else {
        modeTag = 'peace';
      }

      var rawCx = 1 - cx;
      var pts = new Array(21);
      pts[0] = { x: rawCx, y: cy + 0.22, z: 0 };

      if (modeTag === 'pinch') {
        pts[1] = { x: rawCx + 0.045, y: cy + 0.14, z: 0 };
        pts[2] = { x: rawCx + 0.065, y: cy + 0.08, z: 0 };
        pts[3] = { x: rawCx + 0.08 + pinchGap * 0.04, y: cy + 0.02 + pinchGap * 0.04, z: 0 };
        pts[4] = { x: rawCx + 0.088 + pinchGap * 0.09, y: cy - 0.03 + pinchGap * 0.09, z: 0 };
      } else {
        var openT = (modeTag === 'fist') ? 0.04 : 0.65;
        for (var ti = 1; ti <= 4; ti++) {
          var tf = ti / 4;
          pts[ti] = {
            x: rawCx + 0.05 + tf * (0.04 + openT * 0.13),
            y: cy + 0.16 - tf * (0.11 + openT * 0.06),
            z: 0
          };
        }
      }

      var fingerOffsets = [0.055, 0.012, -0.032, -0.072];
      var fingerLengths = [0.25, 0.28, 0.25, 0.20];
      for (var f = 0; f < 4; f++) {
        var baseIdx = 5 + f * 4;
        var fx = rawCx + fingerOffsets[f];
        var fy = cy + 0.03;
        pts[baseIdx] = { x: fx, y: fy, z: 0 };

        if (modeTag === 'pinch' && f === 0) {
          pts[6] = { x: rawCx + 0.072, y: cy + 0.04, z: 0 };
          pts[7] = { x: rawCx + 0.082, y: cy - 0.01 - pinchGap * 0.08, z: 0 };
          pts[8] = { x: rawCx + 0.084 - pinchGap * 0.03, y: cy - 0.035 - pinchGap * 0.18, z: 0 };
          continue;
        }

        var curl = 0;
        if (modeTag === 'fist') curl = 1.0;
        else if (modeTag === 'point') curl = (f === 0) ? 0.0 : 1.0;
        else if (modeTag === 'peace') curl = (f < 2) ? 0.0 : 1.0;
        else curl = 0.0; // 'open' 或 'pinch' 后三指自然舒展！

        var spreadX = (modeTag === 'peace' && f < 2) ? (f === 0 ? 0.045 : -0.045) : 0;
        for (var seg = 1; seg <= 3; seg++) {
          var sf = seg / 3;
          var len = fingerLengths[f] * (1 - curl * 0.72);
          var dirY = curl > 0.75 ? (sf > 0.5 ? 0.04 : -0.04) : -len * sf;
          pts[baseIdx + seg] = { x: fx + spreadX * sf, y: fy + dirY, z: 0 };
        }
      }
      return pts;
    }

    function startDemo() {
      stop();
      mode = 'demo';
      prevPalmX = null; prevPalmY = null; prevTimestamp = 0;
      var t0 = performance.now();
      function loop() {
        if (mode !== 'demo') return;
        rafId = requestAnimationFrame(loop);
        var now = performance.now();
        if (now - lastInferMs < 32) return;
        lastInferMs = now;
        classifyAndDispatch(buildSyntheticHand((now - t0) / 1000), now);
      }
      loop();
      return Promise.resolve('demo');
    }

    function startCamera() {
      stop();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return Promise.reject(new Error('浏览器不支持摄像头访问'));
      }
      return loadMediaPipeScript(basePath).then(function (HandsCtor) {
        return navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 24, max: 30 }, facingMode: 'user' }
        }).then(function (mediaStream) {
          stream = mediaStream;
          if (videoEl) {
            videoEl.srcObject = stream;
            videoEl.play().catch(function () {});
          }
          handsInstance = new HandsCtor({
            locateFile: function (file) { return basePath + file; }
          });
          handsInstance.setOptions({
            maxNumHands: 1,
            modelComplexity: 0,
            minDetectionConfidence: 0.52,
            minTrackingConfidence: 0.48
          });
          handsInstance.onResults(function (results) {
            if (mode !== 'camera') return;
            var lms = results && results.multiHandLandmarks && results.multiHandLandmarks[0];
            if (lms && lms.length === 21) {
              classifyAndDispatch(lms, performance.now());
            } else {
              prevPalmX = null; prevPalmY = null; pinchLocked = false;
              drawHandHud(null, 'SEARCHING...', 0, false);
            }
          });
          mode = 'camera';
          prevPalmX = null; prevPalmY = null; prevTimestamp = 0;

          function pump(now) {
            if (mode !== 'camera') return;
            rafId = requestAnimationFrame(pump);
            if (!busySending && (now - lastInferMs >= INFER_INTERVAL_MS) && videoEl && videoEl.readyState >= 2) {
              lastInferMs = now;
              busySending = true;
              inferCtx.drawImage(videoEl, 0, 0, 256, 192);
              handsInstance.send({ image: inferCanvas }).then(function () {
                busySending = false;
              }).catch(function () {
                busySending = false;
              });
            }
          }
          rafId = requestAnimationFrame(pump);
          return 'camera';
        });
      });
    }

    function stop() {
      mode = 'off';
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (stream) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        stream = null;
      }
      if (handsInstance && handsInstance.close) {
        try { handsInstance.close(); } catch (e) {}
      }
      handsInstance = null;
      busySending = false;
      pinchLocked = false;
      prevPalmX = null; prevPalmY = null;
      if (ctx && canvasEl) ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    }

    return {
      startCamera: startCamera,
      startDemo: startDemo,
      stop: stop,
      getMode: function () { return mode; },
      getCurrentGesture: function () { return currentGesture; }
    };
  }

  root.JarvisHandTracker = { create: createTracker };
})(typeof window !== 'undefined' ? window : globalThis);
