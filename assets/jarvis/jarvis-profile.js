/* JarvisOS · 个人数字印记与旗舰作品星环配置 (window.JARVIS_PROFILE)
 * 任何人 Fork 仓库后只需修改此文件，即可一键生成专属的「3D 空间贾维斯数字名片」。
 */
(function (root) {
  'use strict';

  var PROFILE = {
    owner: 'Finn (骁清)',
    handle: '@xiao44119-sketch',
    city: '山东临沂 → 青岛求学',
    tagline: '全栈 AI 智能体与 WebGL 三维交互建造者 · 让比特拥抱原子',
    githubUrl: 'https://github.com/xiao44119-sketch',
    portfolioUrl: 'https://xiao44119-sketch.github.io/',
    projects: [
      {
        id: 'proj_sakura',
        name: '樱花海岸 3D 长板',
        en: 'SAKURA COAST 3D',
        badge: 'WaytoAGI 万物皆可交互 · 三等奖',
        color: '#ff7eb6',
        archetype: 'healing_island',
        palette: ['#ff7eb6', '#8fe9ff', '#ffd166'],
        orbitAngle: 0.2,
        orbitRadius: 9.6,
        orbitY: 4.2,
        liveUrl: 'https://xiao44119-sketch.github.io/sakura-longboard/',
        repoUrl: 'https://github.com/xiao44119-sketch/sakura-longboard',
        summary: '作为高校滑板社社长，用纯 TypeScript + Three.js 手写双骨骼 IK 与 12 招真实长板舞步/平花系统，零外部素材离线可玩。',
        layers: [
          '01 运动学滑板物理与竹板形变层',
          '02 手写双骨骼 IK 与 12 招舞步层',
          '03 三阶赛璐璐着色与樱花粒子层',
          '04 112 BPM City-Pop 实时合成器'
        ]
      },
      {
        id: 'proj_anxin',
        name: '安心答 RAG 智能体',
        en: 'ANXIN-DA AGENT',
        badge: 'GOAI 世界人工智能大赛 · 前 7.81%',
        color: '#6ef3c5',
        archetype: 'maker_dome',
        palette: ['#6ef3c5', '#8fe9ff', '#ff9a54'],
        orbitAngle: 1.25,
        orbitRadius: 9.8,
        orbitY: 3.6,
        liveUrl: 'https://xiao44119-sketch.github.io/anxin-da/',
        repoUrl: 'https://github.com/xiao44119-sketch/anxin-da',
        summary: '分龄性健康教育与亲密关系科普 AI 系统，构建适龄分流状态机、25 条权威信源 RAG 与 47 条红队攻防安全护栏。',
        layers: [
          '01 青少/成人双轨适龄分流状态机',
          '02 25 信源权威医学与社会学 RAG',
          '03 四层伦理过滤与危机热线转介层',
          '04 152 条评测集 + 47 红队攻防验证'
        ]
      },
      {
        id: 'proj_quantum',
        name: 'QuantumLink 调度台',
        en: 'QUANTUM-LINK OS',
        badge: '独立全栈商业化闭环',
        color: '#ffcc4d',
        archetype: 'dyson_agi',
        palette: ['#ffcc4d', '#00e5ff', '#c59bff'],
        orbitAngle: 2.3,
        orbitRadius: 9.5,
        orbitY: 4.5,
        liveUrl: 'https://quantum-link-two.vercel.app/',
        repoUrl: 'https://github.com/xiao44119-sketch/quantum-link',
        summary: '基于 Next.js 16 + React 19 的 AI 订阅自主调度独立站，内置沙盒前置预检、中英双语商店与无人值守自动履约。',
        layers: [
          '01 Next.js 16 全栈状态与订单总线',
          '02 Session 零冲突沙盒预检引擎',
          '03 多端实时遥测与 Webhook 推送层',
          '04 3D 量子环粒子深空交互界面'
        ]
      },
      {
        id: 'proj_linyi',
        name: '临沂 3D 城市空间图鉴',
        en: 'LINYI SPATIAL ATLAS',
        badge: '真实地理 × 两千年文脉',
        color: '#ff9a54',
        archetype: 'cyber_lanting',
        palette: ['#ff9a54', '#00e5ff', '#6ef3c5'],
        orbitAngle: 3.35,
        orbitRadius: 9.8,
        orbitY: 2.9,
        liveUrl: './',
        repoUrl: 'https://github.com/xiao44119-sketch/waytoagi-linyi-3d',
        summary: '基于真实 OpenStreetMap 兰山主城三维沙盘，融合银雀山汉简 UV 刷土修复兵法全息推演与王羲之洗砚池 GLSL 水墨古琴交互。',
        layers: [
          '01 WGS84 真实城市路网与沂河水系层',
          '02 八大地标程序化建筑与兰田夜巷',
          '03 银雀山汉简 UV 考古与兵法沙盘',
          '04 洗砚池 GLSL 水墨扩散与古琴泛音'
        ]
      },
      {
        id: 'proj_cinema',
        name: 'Pixel 纯代码电影引擎',
        en: 'CODE CINEMA V6',
        badge: '确定性 60fps 渲染管线',
        color: '#8fe9ff',
        archetype: 'neon_langya',
        palette: ['#8fe9ff', '#ffb347', '#ff3e8a'],
        orbitAngle: 4.4,
        orbitRadius: 9.6,
        orbitY: 4.0,
        liveUrl: 'https://github.com/xiao44119-sketch/pixel-code-video-workflow',
        repoUrl: 'https://github.com/xiao44119-sketch/pixel-code-video-workflow',
        summary: '用时间函数确定性数学映射替代显卡盲盒抽卡，具备 6x 运动模糊、48kHz 声学拟音与剪映专业版多轨无损注入总线。',
        layers: [
          '01 纯函数帧时间轴与确定性镜头层',
          '02 6x 子帧运动模糊与物理材质层',
          '03 48kHz 空间声学混响与 Foley 拟音',
          '04 Clean Feed 剪映多轨草稿注入总线'
        ]
      },
      {
        id: 'proj_windiag',
        name: 'WinDiag 系统诊断台',
        en: 'WINDIAG TRANSPARENT',
        badge: '反流氓软件开源工具',
        color: '#c59bff',
        archetype: 'quantum_fortress',
        palette: ['#c59bff', '#8fe9ff', '#6ef3c5'],
        orbitAngle: 5.45,
        orbitRadius: 9.5,
        orbitY: 3.4,
        liveUrl: 'https://github.com/xiao44119-sketch/windiag',
        repoUrl: 'https://github.com/xiao44119-sketch/windiag',
        summary: '轻量、透明的 Windows 本地 Web 诊断与磁盘矩形树图分析工具，拒绝虚假红点恐吓，所有操作全程透明可回滚。',
        layers: [
          '01 Node.js 原生磁盘与进程遥测探针',
          '02 Recharts 交互式空间矩形树图',
          '03 零恐吓白名单安全清理规则库',
          '04 操作快照日志与一键无损回滚层'
        ]
      }
    ]
  };

  root.JARVIS_PROFILE = PROFILE;
})(typeof window !== 'undefined' ? window : globalThis);
