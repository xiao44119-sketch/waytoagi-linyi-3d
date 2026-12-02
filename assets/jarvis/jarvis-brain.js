/* 贾维斯 V6.0 · 漫威神经核心控场大脑 (Function Calling) & WebSerial 硬件桥接器
 * 支持四大原生全息能力：神经皮质解构、全息造物沙盘、个人数字印记、实时系统与硬件同步。
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'jarvis_marvel_llm_v6';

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
        name: 'set_cortex_expand',
        description: '控制贾维斯 18 片弧面全息皮质层与突触网络的悬浮展开程度 (0 为聚拢成高密度晶球，100 为完全散开检视神经元)',
        parameters: {
          type: 'object',
          properties: { percent: { type: 'number', minimum: 0, maximum: 100 } },
          required: ['percent']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'set_spectrum',
        description: '切换贾维斯三维意识球体的全息光谱：0(经典漫威暖金琥珀态)、1(史塔克冰青超算态)、2(赤金高能觉醒态)',
        parameters: {
          type: 'object',
          properties: { index: { type: 'integer', enum: [0, 1, 2] } },
          required: ['index']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'summon_blueprint',
        description: '在全息球体内部召唤三维几何全息蓝图：reactor(电弧聚变环)、swarm(多面体蜂群拓扑)、lattice(空间八面晶格)、none(收起蓝图)',
        parameters: {
          type: 'object',
          properties: { kind: { type: 'string', enum: ['reactor', 'swarm', 'lattice', 'none'] } },
          required: ['kind']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'open_module',
        description: '打开指定的贾维斯全息功能面板：cortex(神经皮质解构)、sandbox(全息造物沙盘)、projects(创造者数字印记)、system(实时系统遥测与硬件连接)',
        parameters: {
          type: 'object',
          properties: { module: { type: 'string', enum: ['cortex', 'sandbox', 'projects', 'system'] } },
          required: ['module']
        }
      }
    }
  ];

  function createBrain() {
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

    function localSemanticDispatch(rawText) {
      var q = String(rawText || '').trim();
      var actions = [];

      var pctMatch = q.match(/(\d{1,3})\s*%/);
      if (pctMatch) {
        var pct = Math.max(0, Math.min(100, parseInt(pctMatch[1], 10)));
        actions.push({ name: 'set_cortex_expand', args: { percent: pct } });
        return {
          reply: '好的先生，全息意识皮质扇区已悬浮展开至 ' + pct + '%，内部突触传导路径清晰可见。',
          actions: actions
        };
      }

      if (/蓝|青|超算|cyan/i.test(q)) {
        actions.push({ name: 'set_spectrum', args: { index: 1 } });
        return { reply: '已切换至史塔克冰青超算光谱，全息推演通道就绪。', actions: actions };
      }
      if (/红|赤|高能|警戒|过载|overdrive/i.test(q)) {
        actions.push({ name: 'set_spectrum', args: { index: 2 } });
        actions.push({ name: 'set_cortex_expand', args: { percent: 65 } });
        return { reply: '已切入赤金高能觉醒光谱，神经元脉冲传导速率提升至峰值。', actions: actions };
      }
      if (/金|琥珀|经典|默认|漫威/i.test(q)) {
        actions.push({ name: 'set_spectrum', args: { index: 0 } });
        return { reply: '已回归经典漫威暖金琥珀意识矩阵。', actions: actions };
      }

      if (/反应堆|电弧|聚变|reactor/i.test(q)) {
        actions.push({ name: 'summon_blueprint', args: { kind: 'reactor' } });
        actions.push({ name: 'set_cortex_expand', args: { percent: 72 } });
        return { reply: '已在意识核心内部投射「电弧聚变环」三维全息蓝图，你可以用双指捏合缩放检视。', actions: actions };
      }
      if (/蜂群|拓扑|无人机|swarm/i.test(q)) {
        actions.push({ name: 'summon_blueprint', args: { kind: 'swarm' } });
        actions.push({ name: 'set_cortex_expand', args: { percent: 68 } });
        return { reply: '已构建二十面体多智能体蜂群拓扑网格。', actions: actions };
      }
      if (/沙盘|造物|蓝图|设计/i.test(q)) {
        actions.push({ name: 'open_module', args: { module: 'sandbox' } });
        return { reply: '全息造物沙盘已展开，请选择或口述你想投射的三维结构蓝图。', actions: actions };
      }

      if (/展开|拆解|剥开|神经元|内部|皮质/i.test(q)) {
        actions.push({ name: 'set_cortex_expand', args: { percent: 85 } });
        actions.push({ name: 'open_module', args: { module: 'cortex' } });
        return { reply: '十八片弧面全息皮质已沿径向散开，正在展示三层立体突触脉冲网络。', actions: actions };
      }
      if (/聚拢|合拢|复位|收起/i.test(q)) {
        actions.push({ name: 'set_cortex_expand', args: { percent: 12 } });
        actions.push({ name: 'summon_blueprint', args: { kind: 'none' } });
        return { reply: '全息意识矩阵已重新凝聚为紧凑球体。', actions: actions };
      }

      if (/作品|项目|印记|主人|骁清|finn|名片/i.test(q)) {
        actions.push({ name: 'open_module', args: { module: 'projects' } });
        return { reply: '已为您调取 Finn（骁清）的数字印记档案，所有项目均可按需独立查看，不会强制跳转离开当前中枢。', actions: actions };
      }
      if (/系统|状态|帧率|遥测|硬件|串口/i.test(q)) {
        actions.push({ name: 'open_module', args: { module: 'system' } });
        return { reply: '正在汇报当前终端实时渲染帧率、传感器遥测与 WebSerial 硬件联调状态。', actions: actions };
      }

      return {
        reply: '随时待命，先生。你可以命令我「展开神经元皮质」、「投射电弧反应堆蓝图」、「切换冰青光谱」，或打开镜头直接用手势与我互动。',
        actions: []
      };
    }

    function ask(userText) {
      var q = String(userText || '').trim();
      if (!q) return Promise.resolve(null);
      if (!cfg.apiKey || !cfg.endpoint) {
        return Promise.resolve(localSemanticDispatch(q));
      }

      var sysPrompt = [
        '你是漫威电影中托尼·史塔克的全息人工智能管家「贾维斯」，本体是一颗悬浮在三维空间中的暖金琥珀色立体神经元全息球体。',
        '你的创造者与主人是 Finn (骁清, @xiao44119-sketch)，来自山东临沂、求学于青岛的全栈 AI 与空间交互开发者。',
        '请用温和、睿智、简洁优雅的中文管家口吻回答（控制在 55 字以内），并根据用户意图主动调用工具控制你的全息球体展开、变色或投射三维蓝图。'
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
          max_tokens: 240
        })
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      }).then(function (data) {
        var msg = data && data.choices && data.choices[0] && data.choices[0].message;
        if (!msg) throw new Error('Empty');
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
        return {
          reply: (msg.content || '').trim() || '好的先生，全息神经元矩阵已同步响应。',
          actions: actions
        };
      }).catch(function () {
        return localSemanticDispatch(q);
      });
    }

    return {
      presets: LLM_PRESETS,
      getConfig: getConfig,
      saveConfig: saveConfig,
      ask: ask
    };
  }

  // WebSerial 115200 双向硬件桥接器（支持旋钮、按键、NFC 胸牌碰一碰）
  function createHardwareBridge(opts) {
    opts = opts || {};
    var port = null, reader = null, writer = null, connected = false, buffer = '';

    function parseLine(line) {
      var raw = String(line || '').trim();
      if (!raw) return;
      if (opts.onLog) opts.onLog('RX ◀ ' + raw);
      var up = raw.toUpperCase();

      if (up.indexOf('KNOB:') === 0) {
        var val = parseInt(up.split(':')[1], 10);
        if (!isNaN(val) && opts.onAction) {
          opts.onAction({ name: 'set_cortex_expand', args: { percent: Math.max(0, Math.min(100, val)) } }, '物理旋钮同步：全息皮质展开 ' + val + '%');
        }
      } else if (up.indexOf('SPECTRUM:') === 0) {
        var idx = parseInt(up.split(':')[1], 10) || 0;
        if (opts.onAction) opts.onAction({ name: 'set_spectrum', args: { index: idx } }, '硬件按键触发：切换贾维斯全息光谱');
      } else if (up.indexOf('NFC:') === 0) {
        if (opts.onAction) opts.onAction({ name: 'open_module', args: { module: 'projects' } }, 'NFC 物理印记碰一碰识别成功：已解锁创造者档案！');
      } else if (up === 'BLUEPRINT:REACTOR') {
        if (opts.onAction) opts.onAction({ name: 'summon_blueprint', args: { kind: 'reactor' } }, '硬件指令：投射电弧聚变环全息蓝图');
      }
    }

    function sendSerial(str) {
      if (opts.onLog) opts.onLog('TX ▶ ' + str);
      if (!connected || !writer) return;
      try { writer.write(new TextEncoder().encode(str + '\n')).catch(function () {}); } catch (e) {}
    }

    function connectSerial() {
      if (!navigator.serial || !navigator.serial.requestPort) {
        return Promise.reject(new Error('请使用桌面 Chrome / Edge 开启 WebSerial 直连硬件'));
      }
      return navigator.serial.requestPort().then(function (p) {
        port = p;
        return port.open({ baudRate: 115200 });
      }).then(function () {
        connected = true;
        if (port.writable) writer = port.writable.getWriter();
        if (opts.onStateChange) opts.onStateChange(true);
        sendSerial('READY:JARVIS_NEURAL_V6');

        var decoder = new TextDecoder();
        reader = port.readable.getReader();
        (function pump() {
          reader.read().then(function (res) {
            if (res.done) { reader.releaseLock(); return; }
            if (res.value) {
              buffer += decoder.decode(res.value, { stream: true });
              var lines = buffer.split(/\r?\n/);
              buffer = lines.pop();
              lines.forEach(parseLine);
            }
            if (connected) pump();
          }).catch(function () { disconnectSerial(); });
        })();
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
      simulatePacket: parseLine
    };
  }

  root.JarvisBrain = { create: createBrain };
  root.JarvisHardwareBridge = { create: createHardwareBridge };
})(typeof window !== 'undefined' ? window : globalThis);
