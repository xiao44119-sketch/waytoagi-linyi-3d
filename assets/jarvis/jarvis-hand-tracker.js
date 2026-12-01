/* JarvisOS · MediaPipe 21 关键点骨骼手势追踪与模拟引擎 (window.JarvisHandTracker)
 * 完全本地加载 ./assets/lib/mediapipe/，国内微信与离线环境零外部 CDN 依赖。
 * 支持四大钢铁侠全息手势：
 *   1. 🖐️ 张掌挥动 (PALM ORBIT)     -> 360° 丝滑旋转星系与三维准星追踪
 *   2. 🤏 双指捏拉 (PINCH CALIPER)  -> 尺度不变比例控制四层全息战甲拆解度 (0% ~ 100%)
 *   3. ✊ 握拳锁定 (FIST SNAP)       -> 瞬间磁吸合拢全息结构
 *   4. ✌️ 剪刀手充能 (PEACE MATRIX) -> 蓄力 0.65 秒无接触切换「青色 / 鎏金奇点矩阵」
 * 同时内置「🤖 骨骼自动演示模式」，无摄像头设备亦可完整体验与自动化验收。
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

    var mode = 'off'; // 'off' | 'camera' | 'demo'
    var stream = null;
    var handsInstance = null;
    var rafId = null;
    var busySending = false;

    // 滤波平滑状态
    var smoothPalmX = 0.5, smoothPalmY = 0.5;
    var prevPalmX = null, prevPalmY = null;
    var smoothPinchPct = 0;
    var peaceHoldStart = 0;
    var peaceCooldownUntil = 0;
    var fistCooldownUntil = 0;
    var currentGesture = 'IDLE';

    function classifyAndDispatch(landmarks, nowMs) {
      // 镜像 X 坐标，使屏幕视觉与人手左右一致
      var lm = landmarks.map(function (p) {
        return { x: 1 - p.x, y: p.y, z: p.z || 0 };
      });

      var wrist = lm[0];
      var midMcp = lm[9];
      var palmScale = Math.max(0.06, dist2D(wrist, midMcp));

      function isExtended(tipIdx, pipIdx) {
        return dist2D(lm[tipIdx], wrist) > dist2D(lm[pipIdx], wrist) * 1.24;
      }

      var idxExt = isExtended(8, 6);
      var midExt = isExtended(12, 10);
      var rngExt = isExtended(16, 14);
      var pnkExt = isExtended(20, 18);
      var extCount = (idxExt ? 1 : 0) + (midExt ? 1 : 0) + (rngExt ? 1 : 0) + (pnkExt ? 1 : 0);

      // 拇指尖(4) 到 食指尖(8) 归一化跨度
      var thumbIdxRatio = dist2D(lm[4], lm[8]) / palmScale;
      var rawPinchPct = Math.max(0, Math.min(1, (thumbIdxRatio - 0.24) / 1.05));
      smoothPinchPct += (rawPinchPct - smoothPinchPct) * 0.32;

      // 掌心平滑位移
      smoothPalmX += (midMcp.x - smoothPalmX) * 0.28;
      smoothPalmY += (midMcp.y - smoothPalmY) * 0.28;

      var gestureLabel = '🖐️ 张掌环绕';
      var peaceProgress = 0;

      // 1. 握拳检测 (4 指全部弯曲且指尖靠近手腕)
      if (extCount === 0 && thumbIdxRatio < 0.52) {
        gestureLabel = '✊ 握拳合拢';
        peaceHoldStart = 0;
        if (nowMs > fistCooldownUntil) {
          fistCooldownUntil = nowMs + 1100;
          if (opts.onFistSnap) opts.onFistSnap();
        }
        prevPalmX = smoothPalmX;
        prevPalmY = smoothPalmY;
      }
      // 2. 剪刀手检测 (食指+中指伸直，无名指+小指弯曲，且食指中指分开)
      else if (idxExt && midExt && !rngExt && !pnkExt && (dist2D(lm[8], lm[12]) / palmScale > 0.34)) {
        gestureLabel = '✌️ 奇点充能';
        if (!peaceHoldStart) peaceHoldStart = nowMs;
        peaceProgress = Math.min(1, (nowMs - peaceHoldStart) / 620);
        if (peaceProgress >= 1 && nowMs > peaceCooldownUntil) {
          peaceCooldownUntil = nowMs + 1600;
          peaceHoldStart = 0;
          if (opts.onPeaceOverdrive) opts.onPeaceOverdrive();
        }
        prevPalmX = smoothPalmX;
        prevPalmY = smoothPalmY;
      }
      // 3. 双指卡尺拆解 (仅食指伸展或拇指食指张合，其余三指收拢)
      else if (!rngExt && !pnkExt && !midExt) {
        gestureLabel = '🤏 双指拆解 ' + Math.round(smoothPinchPct * 100) + '%';
        peaceHoldStart = 0;
        if (opts.onPinchExplode) opts.onPinchExplode(smoothPinchPct);
        prevPalmX = smoothPalmX;
        prevPalmY = smoothPalmY;
      }
      // 4. 张开手掌旋转星图
      else {
        gestureLabel = '🖐️ 张掌环绕';
        peaceHoldStart = 0;
        if (prevPalmX !== null && prevPalmY !== null) {
          var dx = smoothPalmX - prevPalmX;
          var dy = smoothPalmY - prevPalmY;
          if (Math.hypot(dx, dy) > 0.002 && opts.onPalmOrbit) {
            opts.onPalmOrbit(dx, dy, smoothPalmX, smoothPalmY);
          }
        }
        prevPalmX = smoothPalmX;
        prevPalmY = smoothPalmY;
      }

      currentGesture = gestureLabel;
      drawHandHud(lm, gestureLabel, smoothPinchPct, peaceProgress);
      if (opts.onTelemetry) {
        opts.onTelemetry({
          gesture: gestureLabel,
          pinchPct: Math.round(smoothPinchPct * 100),
          palmX: smoothPalmX,
          palmY: smoothPalmY,
          mode: mode
        });
      }
    }

    function drawHandHud(lm, label, pinchPct, peaceProg) {
      if (!ctx || !canvasEl) return;
      var W = canvasEl.width, H = canvasEl.height;
      ctx.clearRect(0, 0, W, H);

      // 扫描网格背景线
      ctx.strokeStyle = 'rgba(143,233,255,0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, 0); ctx.lineTo(W * 0.5, H);
      ctx.moveTo(0, H * 0.5); ctx.lineTo(W, H * 0.5);
      ctx.stroke();

      if (!lm) {
        ctx.fillStyle = 'rgba(143,233,255,0.65)';
        ctx.font = '600 11px "Space Mono",monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCANNING HAND 21-DOF...', W * 0.5, H * 0.54);
        return;
      }

      // 绘制 21 骨骼连线
      ctx.strokeStyle = 'rgba(143,233,255,0.88)';
      ctx.lineWidth = 1.8;
      for (var i = 0; i < HAND_CONNECTIONS.length; i++) {
        var pair = HAND_CONNECTIONS[i];
        var a = lm[pair[0]], b = lm[pair[1]];
        ctx.beginPath();
        ctx.moveTo(a.x * W, a.y * H);
        ctx.lineTo(b.x * W, b.y * H);
        ctx.stroke();
      }

      // 拇指(4) <-> 食指(8) 钢铁侠卡尺测量线
      var t4 = lm[4], i8 = lm[8];
      ctx.save();
      ctx.strokeStyle = '#ffb347';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(t4.x * W, t4.y * H);
      ctx.lineTo(i8.x * W, i8.y * H);
      ctx.stroke();
      ctx.restore();

      // 关节点绘制
      for (var j = 0; j < lm.length; j++) {
        var p = lm[j];
        var isKey = (j === 4 || j === 8 || j === 12 || j === 0 || j === 9);
        ctx.fillStyle = (j === 4 || j === 8) ? '#ffb347' : '#e8fbff';
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, isKey ? 3.2 : 1.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // 剪刀手蓄力环
      if (peaceProg > 0.05) {
        ctx.strokeStyle = '#ffcc4d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(lm[9].x * W, lm[9].y * H, 18, -Math.PI / 2, -Math.PI / 2 + peaceProg * Math.PI * 2);
        ctx.stroke();
      }

      // 左上状态徽标
      ctx.fillStyle = 'rgba(4,10,18,0.78)';
      ctx.fillRect(4, 4, W - 8, 20);
      ctx.fillStyle = '#ffb347';
      ctx.font = '700 10.5px "PingFang SC","Space Grotesk",sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, 9, 17);
      ctx.fillStyle = '#8fe9ff';
      ctx.textAlign = 'right';
      ctx.font = '700 9.5px "Space Mono",monospace';
      ctx.fillText('21-PT', W - 8, 17);
    }

    // 生成逼真的合成 21 关节点序列，供无摄像头演示与自动化测试
    function buildSyntheticHand(tSec) {
      var phase = tSec % 12.0;
      var cx = 0.5, cy = 0.58;
      var pinchOpen = 0.5, fist = 0, peace = 0;

      var pinchMode = false;
      var pinchGap = 0;
      if (phase < 3.2) {
        // 阶段1：张掌左右环绕
        cx = 0.5 + Math.sin(phase / 3.2 * Math.PI * 2) * 0.22;
        cy = 0.56 + Math.cos(phase / 3.2 * Math.PI * 2) * 0.08;
        pinchOpen = 0.7;
      } else if (phase < 7.2) {
        // 阶段2：双指捏合拆解从 0% 平滑拉开到 100%
        pinchMode = true;
        var k = (phase - 3.2) / 4.0;
        pinchGap = Math.sin(k * Math.PI * 0.5);
        pinchOpen = pinchGap;
        fist = 0.88; // 后三指收起，凸显拇指+食指卡尺
      } else if (phase < 9.4) {
        // 阶段3：握拳磁吸合拢
        pinchOpen = 0.05;
        fist = 1.0;
      } else {
        // 阶段4：剪刀手触发鎏金奇点
        peace = 1.0;
        fist = 0.9;
      }

      // 注意 classifyAndDispatch 会做 1 - x 镜像，这里反推原始 x
      var rawCx = 1 - cx;
      var pts = new Array(21);
      pts[0] = { x: rawCx, y: cy + 0.22, z: 0 }; // wrist

      // 拇指 1..4 (随 pinchOpen 张开；pinchMode 下与食指尖从贴合拉开为卡尺)
      if (pinchMode) {
        pts[1] = { x: rawCx + 0.045, y: cy + 0.14, z: 0 };
        pts[2] = { x: rawCx + 0.068, y: cy + 0.08, z: 0 };
        pts[3] = { x: rawCx + 0.082 + pinchGap * 0.04, y: cy + 0.025 + pinchGap * 0.04, z: 0 };
        pts[4] = { x: rawCx + 0.092 + pinchGap * 0.08, y: cy - 0.025 + pinchGap * 0.09, z: 0 };
      } else {
        for (var ti = 1; ti <= 4; ti++) {
          var tf = ti / 4;
          pts[ti] = {
            x: rawCx + 0.05 + tf * (0.04 + pinchOpen * 0.14),
            y: cy + 0.16 - tf * (0.12 + pinchOpen * 0.06),
            z: 0
          };
        }
      }

      // 四指 (食指 5..8, 中指 9..12, 无名指 13..16, 小指 17..20)
      var fingerOffsets = [0.055, 0.012, -0.032, -0.072];
      var fingerLengths = [0.25, 0.28, 0.25, 0.20];
      for (var f = 0; f < 4; f++) {
        var baseIdx = 5 + f * 4;
        var fx = rawCx + fingerOffsets[f];
        var fy = cy + 0.03;
        pts[baseIdx] = { x: fx, y: fy, z: 0 };

        if (pinchMode && f === 0) {
          pts[6] = { x: rawCx + 0.075, y: cy + 0.05, z: 0 };
          pts[7] = { x: rawCx + 0.085, y: cy - 0.02 - pinchGap * 0.08, z: 0 };
          pts[8] = { x: rawCx + 0.085 - pinchGap * 0.03, y: cy - 0.035 - pinchGap * 0.18, z: 0 };
          continue;
        }

        var curl = 0;
        if (peace > 0.5) {
          curl = (f === 0 || f === 1) ? 0 : 1.0;
        } else if (fist > 0.5) {
          curl = 1.0;
        }

        var spreadX = (peace > 0.5 && f < 2) ? (f === 0 ? 0.045 : -0.045) : 0;
        for (var seg = 1; seg <= 3; seg++) {
          var sf = seg / 3;
          var len = fingerLengths[f] * (1 - curl * 0.72);
          var dirY = curl > 0.75 ? (sf > 0.5 ? 0.04 : -0.04) : -len * sf;
          pts[baseIdx + seg] = {
            x: fx + spreadX * sf,
            y: fy + dirY,
            z: 0
          };
        }
      }
      return pts;
    }

    function startDemo() {
      stop();
      mode = 'demo';
      prevPalmX = null; prevPalmY = null;
      var t0 = performance.now();
      function loop() {
        if (mode !== 'demo') return;
        rafId = requestAnimationFrame(loop);
        var now = performance.now();
        var lm = buildSyntheticHand((now - t0) / 1000);
        classifyAndDispatch(lm, now);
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
          video: { width: 320, height: 240, facingMode: 'user' }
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
            minDetectionConfidence: 0.58,
            minTrackingConfidence: 0.52
          });
          handsInstance.onResults(function (results) {
            if (mode !== 'camera') return;
            var lms = results && results.multiHandLandmarks && results.multiHandLandmarks[0];
            if (lms && lms.length === 21) {
              classifyAndDispatch(lms, performance.now());
            } else {
              prevPalmX = null; prevPalmY = null;
              drawHandHud(null, 'SEARCHING...', 0, 0);
            }
          });
          mode = 'camera';
          prevPalmX = null; prevPalmY = null;

          function pump() {
            if (mode !== 'camera') return;
            rafId = requestAnimationFrame(pump);
            if (videoEl && videoEl.readyState >= 2 && !busySending) {
              busySending = true;
              handsInstance.send({ image: videoEl }).then(function () {
                busySending = false;
              }).catch(function () {
                busySending = false;
              });
            }
          }
          pump();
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
