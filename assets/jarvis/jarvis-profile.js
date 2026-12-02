/* 贾维斯 TITAN CORE · 个人数字印记与实体记忆能量舱配置 (window.JARVIS_PROFILE)
 * 6 枚挂载在棘轮机械环上的重金属「记忆能量舱（Memory Pods）」。
 */
(function (root) {
  'use strict';

  var PROFILE = {
    owner: 'Finn (骁清)',
    handle: '@xiao44119-sketch',
    city: '山东临沂 · 青岛求学',
    tagline: '全栈 AI 智能体与三维空间交互建造者 · 让比特拥抱原子',
    githubUrl: 'https://github.com/xiao44119-sketch',
    portfolioUrl: 'https://xiao44119-sketch.github.io/',
    projects: [
      {
        id: 'proj_sakura',
        code: 'POD-01',
        name: '樱花海岸 3D 长板',
        en: 'SAKURA COAST 3D',
        badge: 'WaytoAGI 万物皆可交互 · 三等奖',
        color: '#ff6ba8',
        metrics: '12 招真实舞步 · 双骨骼手写 IK · 零外部素材',
        liveUrl: 'https://xiao44119-sketch.github.io/sakura-longboard/',
        repoUrl: 'https://github.com/xiao44119-sketch/sakura-longboard',
        summary: '高校滑板社社长亲手构建：纯 TypeScript + Three.js 手写双骨骼逆运动学 IK 与竹木滑板弹性形变物理，112 BPM 实时合成音轨驱动海岸巡航。',
        layers: [
          '01 竹木板身形变与轮组抓地物理核',
          '02 手写双骨骼 IK 与 12 招长板舞步机',
          '03 三阶赛璐璐光影与海风樱花粒子场',
          '04 112 BPM City-Pop 实时合成器总线'
        ]
      },
      {
        id: 'proj_anxin',
        code: 'POD-02',
        name: '安心答 RAG 智能体',
        en: 'ANXIN-DA AGENT',
        badge: 'GOAI 世界人工智能大赛 · 前 7.81%',
        color: '#34ebb1',
        metrics: '25 权威医学信源 · 47 红队攻防护栏 · 152 评测集',
        liveUrl: 'https://xiao44119-sketch.github.io/anxin-da/',
        repoUrl: 'https://github.com/xiao44119-sketch/anxin-da',
        summary: '分龄科学健康与亲密关系科普智能体，内置青少/成人双轨适龄分流状态机、权威医学信源检索增强与四层伦理危机转介护栏。',
        layers: [
          '01 青少与成人双轨适龄分流状态机',
          '02 25 条权威医学与社会学信源 RAG',
          '03 四层伦理过滤与危机热线实时转介',
          '04 152 条基准评测 + 47 项红队攻防验证'
        ]
      },
      {
        id: 'proj_linyi',
        code: 'POD-03',
        name: '临沂 3D 城市空间图鉴',
        en: 'LINYI SPATIAL ATLAS',
        badge: '真实城市地理 × 两千年琅琊文脉',
        color: '#ff9442',
        isPortalPod: true,
        metrics: 'WGS84 真实路网 · 汉简考古修复 · 洗砚池 GLSL',
        liveUrl: './',
        repoUrl: 'https://github.com/xiao44119-sketch/waytoagi-linyi-3d',
        summary: '装填此舱将直接激活三维星门！基于真实 OpenStreetMap 兰山主城三维沙盘，融合银雀山汉简刷土兵法推演与王羲之洗砚池水墨古琴交互。',
        layers: [
          '01 WGS84 真实城市路网与沂河水系模型',
          '02 八大文化地标与兰田夜巷第一人称漫游',
          '03 银雀山汉简 UV 刷土考古与兵法全息推演',
          '04 洗砚池 GLSL 水墨晕染与古琴泛音合成'
        ]
      },
      {
        id: 'proj_quantum',
        code: 'POD-04',
        name: 'QuantumLink 调度台',
        en: 'QUANTUM-LINK OS',
        badge: '独立全栈商业化闭环系统',
        color: '#ffc247',
        metrics: 'Next.js 16 · 沙盒预检引擎 · 自动履约闭环',
        liveUrl: 'https://quantum-link-two.vercel.app/',
        repoUrl: 'https://github.com/xiao44119-sketch/quantum-link',
        summary: '基于 Next.js 16 与 React 19 构建的订阅自主调度系统，内置零冲突沙盒预检引擎、双语收银台与无人值守自动履约遥测。',
        layers: [
          '01 Next.js 16 全栈订单与事务状态总线',
          '02 会话隔离与零冲突沙盒前置预检引擎',
          '03 多端实时遥测流与 Webhook 异步推送',
          '04 深空量子环三维可视化监控终端'
        ]
      },
      {
        id: 'proj_cinema',
        code: 'POD-05',
        name: 'Pixel 纯代码电影引擎',
        en: 'CODE CINEMA V6',
        badge: '确定性 60fps 影视工业管线',
        color: '#38d6ff',
        metrics: '6x 子帧运动模糊 · 48kHz 声学拟音 · 剪映直出',
        liveUrl: 'https://github.com/xiao44119-sketch/pixel-code-video-workflow',
        repoUrl: 'https://github.com/xiao44119-sketch/pixel-code-video-workflow',
        summary: '以纯数学时间函数替代随机盲盒抽卡，内置 6x 子帧运动模糊、48kHz 空间声学拟音混响与剪映专业版 7 轨无损草稿自动注入。',
        layers: [
          '01 纯函数帧时间轴与确定性摄像机调度',
          '02 6x 子帧运动模糊与高对比物理渲染层',
          '03 48kHz 空间混响与程序化拟音合成器',
          '04 纯净母版与剪映专业版多轨注入总线'
        ]
      },
      {
        id: 'proj_windiag',
        code: 'POD-06',
        name: 'WinDiag 系统诊断台',
        en: 'WINDIAG TRANSPARENT',
        badge: '反流氓软件透明开源工具',
        color: '#b388ff',
        metrics: '零恐吓白名单 · 磁盘矩形树图 · 一键无损回滚',
        liveUrl: 'https://github.com/xiao44119-sketch/windiag',
        repoUrl: 'https://github.com/xiao44119-sketch/windiag',
        summary: '轻量透明的本地系统遥测与磁盘空间矩形树图分析工具，彻底拒绝虚假红点恐吓，每一次清理均生成快照支持无损回滚。',
        layers: [
          '01 原生底层磁盘 I/O 与进程遥测探针',
          '02 交互式多级空间占用矩形树图引擎',
          '03 零恐吓透明白名单安全审计规则库',
          '04 全量操作快照日志与一键无损回滚层'
        ]
      }
    ]
  };

  root.JARVIS_PROFILE = PROFILE;
})(typeof window !== 'undefined' ? window : globalThis);
