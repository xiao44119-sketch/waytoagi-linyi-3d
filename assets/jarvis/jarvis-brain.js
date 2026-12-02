/* 贾维斯 V5.0 · 神经控场大脑 (Function Calling) & WebSerial 硬件印记桥接器
 * 1. window.JarvisBrain:
 *    - 支持 DeepSeek / 硅基流动 / Gemini / OpenAI 兼容 API 的真实 Tool Calling 驱动三维机械姿态；
 *    - 内置免 Key 高智感双人格引擎（常规「贾维斯」× 超频「550W MOSS」），开箱即用零门槛。
 * 2. window.JarvisHardwareBridge:
 *    - 原生 WebSerial API (115200 波特率) 双向通信：支持 ESP32 / Arduino 旋钮、按键、NFC 身份牌刷卡直接驱动 3D 机神，并向硬件回写 LED 状态帧；
 *    - 内置硬件脉冲模拟器，无外设亦可现场演示完整串口协议。
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'jarvis_titan_llm_v5';

  var LLM_PRESETS = {
    deepseek: {
      name: 'DeepSeek V3',
      endpoint: 'https://api.deepseek.com/chat/completions',
      model: 'deepseek-chat'
    },
    siliconflow: {
      name: 'SiliconFlow (Qwen2.5-72B)',
      endpoint: 'https://api.siliconflow.cn/v1/chat/completions',
      model: 'Qwen/Qwen2.5-72B-Instruct'
    },
    gemini: {
      name: 'Google Gemini 2.5 Flash',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      model: 'gemini-2.5-flash'
    },
    custom: {
      name: '自定义 OpenAI 兼容接口',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-4o-mini'
    }
  };

  var TOOLS_SCHEMA = [
    {
      type: 'function',
      function: {
        name: 'set_posture',
        description: '切换贾维斯三维机械实体的四大物理姿态：sentinel(巡航凝视合拢态)、anatomy(五层机械轴向剥离解构态)、dock(外圈棘轮能量舱装填态)、overdrive(MOSS 550W 赤红量子主眼警戒态)',
        parameters: {
          type: 'object',
          properties: {
            posture: { type: 'string', enum: ['sentinel', 'anatomy', 'dock', 'overdrive'] }
          },
          required: ['posture']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'set_explode_level',
        description: '设置重装钛合金外骨骼与内部涡轮组的三维轴向拆解百分比 (0 到 100)',
        parameters: {
          type: 'object',
          properties: {
            percent: { type: 'number', minimum: 0, maximum: 100 }
          },
          required: ['percent']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'dock_memory_pod',
        description: '旋转棘轮转盘并将指定的代表作记忆能量舱撞针式推入中央反应堆点火',
        parameters: {
          type: 'object',
          properties: {
            pod_id: {
              type: 'string',
              enum: ['proj_sakura', 'proj_anxin', 'proj_linyi', 'proj_quantum', 'proj_cinema', 'proj_windiag']
            }
          },
          required: ['pod_id']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'rotate_carousel',
        description: '左右拨动外圈棘轮能量舱转盘一格 (-1 或 1)',
        parameters: {
          type: 'object',
          properties: {
            step: { type: 'integer', enum: [-1, 1] }
          },
          required: ['step']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'launch_linyi_portal',
        description: '立即启动三维时空星门，跃迁进入《临沂 3D 城市空间图鉴》实景沙盘',
        parameters: { type: 'object', properties: {} }
      }
    }
  ];

  function createBrain(opts) {
    opts = opts || {};
    var profile = opts.profile || { owner: 'Finn', projects: [] };
    var cfg = {
      provider: 'deepseek',
      endpoint: LLM_PRESETS.deepseek.endpoint,
      model: LLM_PRESETS.deepseek.model,
      apiKey: ''
    };

    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && saved.endpoint) {
        cfg.provider = saved.provider || 'deepseek';
        cfg.endpoint = saved.endpoint;
        cfg.model = saved.model || cfg.model;
        cfg.apiKey = saved.apiKey || '';
      }
    } catch (e) {}

    function saveConfig(next) {
      if (next.provider && LLM_PRESETS[next.provider] && !next.endpoint) {
        cfg.endpoint = LLM_PRESETS[next.provider].endpoint;
        cfg.model = LLM_PRESETS[next.provider].model;
      }
      if (next.provider !== undefined) cfg.provider = next.provider;
      if (next.endpoint !== undefined) cfg.endpoint = next.endpoint.trim();
      if (next.model !== undefined) cfg.model = next.model.trim();
      if (next.apiKey !== undefined) cfg.apiKey = next.apiKey.trim();
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); } catch (e) {}
      return getConfig();
    }

    function getConfig() {
      return {
        provider: cfg.provider,
        endpoint: cfg.endpoint,
        model: cfg.model,
        apiKey: cfg.apiKey,
        hasKey: !!cfg.apiKey
      };
    }

    // 免 Key 本地高智感意图解析与双人格对白
    function localSemanticDispatch(rawText, isOverdrive) {
      var q = String(rawText || '').trim();
      var actions = [];
      var reply = '';

      // 1. 匹配具体百分比拆解
      var pctMatch = q.match(/(\d{1,3})\s*%/);
      if (pctMatch) {
        var pct = Math.max(0, Math.min(100, parseInt(pctMatch[1], 10)));
        actions.push({ name: 'set_posture', args: { posture: pct > 8 ? 'anatomy' : 'sentinel' } });
        actions.push({ name: 'set_explode_level', args: { percent: pct } });
        reply = isOverdrive
          ? ('550W 机械解构指令确认：外骨骼液压行程已设定为 ' + pct + '%。')
          : ('好的先生，重装钛合金外骨骼与电弧涡轮已分离至 ' + pct + '%。');
        return { reply: reply, actions: actions, source: 'LOCAL_CORE' };
      }

      // 2. 匹配 6 枚记忆能量舱
      var podMap = [
        { re: /樱花|长板|滑板|sakura/i, id: 'proj_sakura', label: '樱花海岸 3D 长板' },
        { re: /安心|科普|rag|健康|anxin/i, id: 'proj_anxin', label: '安心答 RAG 智能体' },
        { re: /临沂|洗砚|银雀|琅琊|沙盘|linyi/i, id: 'proj_linyi', label: '临沂 3D 城市空间图鉴' },
        { re: /quantum|量子|调度|独立站/i, id: 'proj_quantum', label: 'QuantumLink 调度台' },
        { re: /电影|pixel|剪映|视频|cinema/i, id: 'proj_cinema', label: 'Pixel 纯代码电影引擎' },
        { re: /windiag|诊断|磁盘|清理/i, id: 'proj_windiag', label: 'WinDiag 系统诊断台' }
      ];

      if (/跃迁|直接进入临沂|传送|冲入星门/.test(q)) {
        actions.push({ name: 'launch_linyi_portal', args: {} });
        return {
          reply: '三维机械星门已全功率啮合，正在将意识投射至北纬 35°《临沂 3D 城市空间图鉴》！',
          actions: actions,
          source: 'LOCAL_CORE'
        };
      }

      for (var i = 0; i < podMap.length; i++) {
        if (podMap[i].re.test(q)) {
          actions.push({ name: 'dock_memory_pod', args: { pod_id: podMap[i].id } });
          reply = podMap[i].id === 'proj_linyi'
            ? '「临沂 3D 城市空间图鉴」记忆舱已撞针啮合！三轴星盘已对齐为正前跃迁星门，随时可空降实景沙盘。'
            : ('棘轮定位完毕，「' + podMap[i].label + '」能量舱已推入中央炉芯，遥测翼面已展开。');
          return { reply: reply, actions: actions, source: 'LOCAL_CORE' };
        }
      }

      // 3. 姿态与机械动作
      if (/moss|550w|红眼|赤红|警戒|超频|奇点|觉醒|流浪地球/i.test(q)) {
        actions.push({ name: 'set_posture', args: { posture: 'overdrive' } });
        return {
          reply: '让人类永远保持理智，确实是一种奢求。550W 量子赤红主眼已接管轨道算力，十二瓣外骨骼进入全功率警戒阵列。',
          actions: actions,
          source: 'LOCAL_CORE'
        };
      }
      if (/拆解|剥开|剥离|解构|打开装甲|内部|结构|anatomy/i.test(q)) {
        actions.push({ name: 'set_posture', args: { posture: 'anatomy' } });
        actions.push({ name: 'set_explode_level', args: { percent: 86 } });
        return {
          reply: '液压锁止销已释放：光学快门组、十二瓣黑钛装甲、二十四叶钨钢涡轮与背部脊柱已轴向展开，请直接悬停或拖拽检视。',
          actions: actions,
          source: 'LOCAL_CORE'
        };
      }
      if (/合拢|闭合|复位|巡航|待机|退出警戒|恢复青色|sentinel/i.test(q)) {
        actions.push({ name: 'set_posture', args: { posture: 'sentinel' } });
        return {
          reply: '全部十二瓣黑钛外骨骼已磁吸锁死，冰青电弧反应堆回归静默巡航凝视态。',
          actions: actions,
          source: 'LOCAL_CORE'
        };
      }
      if (/下一|右旋|转盘|拨轮|选舱|装填模式/.test(q)) {
        actions.push({ name: 'set_posture', args: { posture: 'dock' } });
        actions.push({ name: 'rotate_carousel', args: { step: 1 } });
        return {
          reply: '外圈机械棘轮已顺时针进位一格，点击「撞针推入炉芯」即可点火加载该记忆舱。',
          actions: actions,
          source: 'LOCAL_CORE'
        };
      }
      if (/上一|左旋/.test(q)) {
        actions.push({ name: 'set_posture', args: { posture: 'dock' } });
        actions.push({ name: 'rotate_carousel', args: { step: -1 } });
        return {
          reply: '外圈机械棘轮已逆时针回退一格，等待装填指令。',
          actions: actions,
          source: 'LOCAL_CORE'
        };
      }
      if (/主人|介绍|骁清|finn|作者|名片|黑客松/i.test(q)) {
        actions.push({ name: 'dock_memory_pod', args: { pod_id: 'proj_sakura' } });
        return {
          reply: '我的创造者是 Finn（骁清），来自山东临沂、求学于青岛的全栈 AI 与三维空间建造者。我身旁挂载的六枚重金属记忆舱，正是他在智能体、WebGL 与硬件交互领域的代表作。',
          actions: actions,
          source: 'LOCAL_CORE'
        };
      }

      // 默认高质感回应
      return {
        reply: isOverdrive
          ? ('指令「' + q.slice(0, 18) + '」已记录于量子日志。你可命令我「剥开外层装甲」、「装填樱花长板」或「恢复巡航态」。')
          : ('收到指令「' + q.slice(0, 18) + '」。你可以直接命令我：剥开装甲、装填任意代表作能量舱、切换 MOSS 警戒态，或在顶部「🧠 神经大脑」填入 API Key 解锁自由大模型对话。'),
        actions: [],
        source: 'LOCAL_CORE'
      };
    }

    function ask(userText, runtimeState) {
      var q = String(userText || '').trim();
      if (!q) return Promise.resolve(null);
      var isOverdrive = !!(runtimeState && runtimeState.overdrive);

      if (!cfg.apiKey || !cfg.endpoint) {
        return Promise.resolve(localSemanticDispatch(q, isOverdrive));
      }

      var sysPrompt = [
        '你是运行在三维 WebGL 空间中的重工机械生命体「贾维斯 × MOSS (TITAN CORE)」。',
        '你的创造者是 Finn (骁清, @xiao44119-sketch)，山东临沂人、青岛高校开发者，正筹备 HackFlows 青岛黑客松，致力于将浏览器三维智能体与物理硬件印记打通。',
        '当前机械姿态: ' + (runtimeState && runtimeState.posture || 'sentinel') + '，超频警戒态: ' + (isOverdrive ? '开启(请用冷峻理性的《流浪地球》MOSS 550W 口吻回答)' : '关闭(请用沉稳优雅、简洁干练的漫威贾维斯中文口吻回答)') + '。',
        '当用户的意图涉及切换姿态、拆解装甲、旋转或装填 6 枚作品能量舱、或进入临沂星门时，请务必调用对应的 function tool，并同时给出一句 60 字以内极具机械科技感的中文语音回复！'
      ].join('\n');

      return fetch(cfg.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + cfg.apiKey
        },
        body: JSON.stringify({
          model: cfg.model,
          messages: [
            { role: 'system', content: sysPrompt },
            { role: 'user', content: q }
          ],
          tools: TOOLS_SCHEMA,
          tool_choice: 'auto',
          temperature: 0.6,
          max_tokens: 260
        })
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      }).then(function (data) {
        var msg = data && data.choices && data.choices[0] && data.choices[0].message;
        if (!msg) throw new Error('Empty LLM choice');
        var actions = [];
        if (Array.isArray(msg.tool_calls)) {
          msg.tool_calls.forEach(function (tc) {
            if (tc && tc.function && tc.function.name) {
              var parsed = {};
              try { parsed = JSON.parse(tc.function.arguments || '{}'); } catch (e) {}
              actions.push({ name: tc.function.name, args: parsed });
            }
          });
        }
        var replyText = (msg.content || '').trim();
        if (!replyText && actions.length) {
          replyText = isOverdrive ? '550W 空间机械指令已同步执行。' : '好的先生，机械伺服机构已按指令执行完毕。';
        }
        return { reply: replyText || '指令已确认。', actions: actions, source: cfg.model };
      }).catch(function () {
        // 网络波动或 Key 失效时无缝回退本地内核，绝不中断演示
        var fallback = localSemanticDispatch(q, isOverdrive);
        fallback.source = 'FALLBACK_CORE';
        return fallback;
      });
    }

    return {
      presets: LLM_PRESETS,
      getConfig: getConfig,
      saveConfig: saveConfig,
      ask: ask
    };
  }

  // ===========================================================================
  // WebSerial 物理硬件印记联调舱 (ESP32 / Arduino / NFC 身份牌直连协议)
  // ===========================================================================
  function createHardwareBridge(opts) {
    opts = opts || {};
    var port = null;
    var reader = null;
    var writer = null;
    var connected = false;
    var buffer = '';

    function parseLine(line) {
      var raw = String(line || '').trim();
      if (!raw) return;
      if (opts.onLog) opts.onLog('RX ◀ ' + raw);
      var up = raw.toUpperCase();

      if (up === 'CMD:OVERDRIVE' || up === 'MOSS:1') {
        if (opts.onAction) opts.onAction({ name: 'set_posture', args: { posture: 'overdrive' } }, '硬件触发：550W 赤红奇点觉醒');
      } else if (up === 'CMD:SENTINEL' || up === 'MOSS:0') {
        if (opts.onAction) opts.onAction({ name: 'set_posture', args: { posture: 'sentinel' } }, '硬件触发：回归冰青巡航凝视态');
      } else if (up.indexOf('KNOB:') === 0 || up.indexOf('CMD:EXPLODE:') === 0) {
        var num = parseInt(up.split(':').pop(), 10);
        if (!isNaN(num)) {
          if (opts.onAction) opts.onAction({ name: 'set_explode_level', args: { percent: Math.max(0, Math.min(100, num)) } }, '物理旋钮 ADC 同步：外甲剥离 ' + num + '%');
        }
      } else if (up === 'CMD:NEXT') {
        if (opts.onAction) opts.onAction({ name: 'rotate_carousel', args: { step: 1 } }, '硬件拨轮：棘轮顺时针进位');
      } else if (up.indexOf('NFC:') === 0 || up.indexOf('CMD:DOCK:') === 0) {
        var tag = up.split(':').pop();
        var map = {
          SAKURA: 'proj_sakura',
          ANXIN: 'proj_anxin',
          LINYI: 'proj_linyi',
          QUANTUM: 'proj_quantum',
          CINEMA: 'proj_cinema',
          WINDIAG: 'proj_windiag'
        };
        var pid = map[tag] || 'proj_sakura';
        if (opts.onAction) opts.onAction({ name: 'dock_memory_pod', args: { pod_id: pid } }, 'NFC 物理印记刷卡识别：装填 ' + pid);
      }
    }

    function sendSerial(frameStr) {
      if (opts.onLog) opts.onLog('TX ▶ ' + frameStr);
      if (!connected || !writer) return;
      try {
        var data = new TextEncoder().encode(frameStr + '\n');
        writer.write(data).catch(function () {});
      } catch (e) {}
    }

    function connectSerial() {
      if (!navigator.serial || !navigator.serial.requestPort) {
        return Promise.reject(new Error('当前浏览器未开启 WebSerial（建议使用桌面端 Chrome / Edge 连接硬件串口）'));
      }
      return navigator.serial.requestPort().then(function (p) {
        port = p;
        return port.open({ baudRate: 115200 });
      }).then(function () {
        connected = true;
        if (port.writable) writer = port.writable.getWriter();
        if (opts.onStateChange) opts.onStateChange(true);
        sendSerial('HELLO:JARVIS_TITAN_V5');

        var decoder = new TextDecoder();
        function readLoop() {
          if (!connected || !port || !port.readable) return;
          reader = port.readable.getReader();
          function pump() {
            reader.read().then(function (res) {
              if (res.done) { reader.releaseLock(); return; }
              if (res.value) {
                buffer += decoder.decode(res.value, { stream: true });
                var lines = buffer.split(/\r?\n/);
                buffer = lines.pop();
                lines.forEach(parseLine);
              }
              if (connected) pump();
            }).catch(function () {
              disconnectSerial();
            });
          }
          pump();
        }
        readLoop();
        return true;
      });
    }

    function disconnectSerial() {
      connected = false;
      try { if (reader) reader.cancel(); } catch (e) {}
      try { if (writer) writer.releaseLock(); } catch (e) {}
      try { if (port) port.close(); } catch (e) {}
      reader = null; writer = null; port = null;
      if (opts.onStateChange) opts.onStateChange(false);
    }

    return {
      isConnected: function () { return connected; },
      connect: connectSerial,
      disconnect: disconnectSerial,
      send: sendSerial,
      simulatePacket: function (pkt) { parseLine(pkt); }
    };
  }

  root.JarvisBrain = { create: createBrain };
  root.JarvisHardwareBridge = { create: createHardwareBridge };
})(typeof window !== 'undefined' ? window : globalThis);
