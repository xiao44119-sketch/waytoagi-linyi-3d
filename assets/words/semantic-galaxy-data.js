/* 星港 · AI 语义星系观测站数据引擎 (window.SEMANTIC_GALAXY)
 * 5 大语义星团 · 88 个高维概念 · 12 维可解释语义向量 · 向量运算 & 多头自注意力分词引擎
 */
(function (root) {
  'use strict';

  var DIMS = [
    '权柄与尊位', // 0
    '阴柔意象',   // 1
    '阳刚意象',   // 2
    '技术与算力', // 3
    '人文与诗意', // 4
    '历史与典籍', // 5
    '临沂与齐鲁', // 6
    '京城与宏大', // 7
    '兵法与谋略', // 8
    '温暖与治愈', // 9
    '孤独与沉思', // 10
    '自然与宇宙'  // 11
  ];

  var CLUSTERS = [
    { id: 'ai',      name: 'AI 与计算',   en: 'AI & COMPUTE',      color: '#8fe9ff', hex: 0x8fe9ff, center: [18, 8, 5] },
    { id: 'human',   name: '人文与角色',  en: 'HUMAN & ARCHETYPE', color: '#c59bff', hex: 0xc59bff, center: [-18, 9, -4] },
    { id: 'linyi',   name: '临沂与华夏',  en: 'LINYI & HERITAGE',  color: '#ff9a54', hex: 0xff9a54, center: [0, -2, 14] },
    { id: 'emotion', name: '情感与哲思',  en: 'EMOTION & THOUGHT', color: '#ff7eb6', hex: 0xff7eb6, center: [-17, -6, -9] },
    { id: 'cosmos',  name: '自然与宇宙',  en: 'NATURE & COSMOS',   color: '#6ef3c5', hex: 0x6ef3c5, center: [16, -7, -14] }
  ];

  var CLUSTER_MAP = {};
  CLUSTERS.forEach(function (c) { CLUSTER_MAP[c.id] = c; });

  var LINYI_LANDMARKS = [
    '临沂', '琅琊', '王羲之', '洗砚池', '兰亭集序',
    '银雀山', '孙子兵法', '竹简', '沂河', '兰田夜市', '临沂大学'
  ];

  // Raw concept definitions: vec order matches DIMS[0..11]
  // [0:权柄, 1:阴柔, 2:阳刚, 3:技术, 4:人文, 5:历史, 6:临沂, 7:京城, 8:兵法, 9:温暖, 10:孤独, 11:自然]
  var RAW_CONCEPTS = [
    // ==================== 1. AI 与计算 (18) ====================
    { id: '人工智能', word: '人工智能', en: 'Artificial Intelligence', cluster: 'ai',
      desc: '让硅基芯片习得语言、视觉与推演能力，正在重塑人类创造世界的接口。',
      vec: [0.10, 0.00, 0.05, 0.94, 0.16, 0.05, 0.00, 0.12, 0.15, 0.14, 0.08, 0.22] },
    { id: '大模型', word: '大模型', en: 'Large Language Model', cluster: 'ai',
      desc: '在千亿参数与万亿词元中压缩人类全部知识，通过预测下一个 Token 触发智能涌现。',
      vec: [0.15, 0.00, 0.05, 0.92, 0.20, 0.12, 0.00, 0.28, 0.10, 0.08, 0.05, 0.15] },
    { id: '神经网络', word: '神经网络', en: 'Neural Network', cluster: 'ai',
      desc: '受大脑突触启发的层叠数学映射，权重在反向传播中悄然雕刻出抽象表征。',
      vec: [0.00, 0.05, 0.00, 0.92, 0.08, 0.00, 0.00, 0.05, 0.08, 0.05, 0.10, 0.34] },
    { id: '词向量', word: '词向量', en: 'Word Embedding', cluster: 'ai',
      desc: '将离散文字投射到连续几何空间，于是「国王 − 男人 + 女人 ≈ 女王」成为空间矢量规律。',
      vec: [0.05, 0.05, 0.05, 0.88, 0.32, 0.10, 0.00, 0.05, 0.05, 0.10, 0.12, 0.15] },
    { id: '注意力机制', word: '注意力机制', en: 'Self-Attention', cluster: 'ai',
      desc: 'Transformer 的灵魂：让句子里的每个词都能瞬间跨越距离，看见最懂自己的上下文。',
      vec: [0.05, 0.05, 0.00, 0.88, 0.24, 0.05, 0.00, 0.05, 0.14, 0.26, 0.12, 0.16] },
    { id: '代码', word: '代码', en: 'Code', cluster: 'ai',
      desc: '人类写给机器的现代咒语，也是在严格语法中安放想象力的数字诗行。',
      vec: [0.05, 0.00, 0.12, 0.92, 0.12, 0.05, 0.00, 0.05, 0.10, 0.05, 0.20, 0.05] },
    { id: '算法', word: '算法', en: 'Algorithm', cluster: 'ai',
      desc: '拆解复杂混沌的秩序蓝图，在时间与空间复杂度之间寻找最优雅的解法。',
      vec: [0.08, 0.00, 0.12, 0.88, 0.10, 0.08, 0.00, 0.05, 0.42, 0.02, 0.14, 0.10] },
    { id: '算力', word: '算力', en: 'Compute Power', cluster: 'ai',
      desc: '数字时代的电力与引擎，支撑矩阵乘法以每秒万亿次的速度点燃智能火花。',
      vec: [0.20, 0.00, 0.25, 0.90, 0.00, 0.00, 0.00, 0.24, 0.12, 0.00, 0.05, 0.12] },
    { id: '智能体', word: '智能体', en: 'AI Agent', cluster: 'ai',
      desc: '拥有记忆、规划与工具调用手脚的自主实体，从被动问答走向主动协作。',
      vec: [0.16, 0.05, 0.10, 0.84, 0.16, 0.05, 0.05, 0.10, 0.36, 0.20, 0.05, 0.12] },
    { id: '开源', word: '开源', en: 'Open Source', cluster: 'ai',
      desc: '知识跨越围墙的星火协定，让全世界开发者站在彼此肩膀上共同构建未来。',
      vec: [0.00, 0.05, 0.08, 0.78, 0.28, 0.08, 0.05, 0.05, 0.05, 0.48, 0.02, 0.18] },
    { id: '创造', word: '创造', en: 'Creation', cluster: 'ai',
      desc: '从无到有赋予想法实体，当技术精度遇上审美浪漫，创造由此发生。',
      vec: [0.08, 0.12, 0.10, 0.62, 0.56, 0.08, 0.05, 0.08, 0.05, 0.46, 0.06, 0.28] },
    { id: '交互', word: '交互', en: 'Interaction', cluster: 'ai',
      desc: '冰冷的代码与炽热的浪漫在界面握手，让每一次点击与对话都成为双星共振。',
      vec: [0.02, 0.12, 0.05, 0.68, 0.50, 0.04, 0.05, 0.04, 0.05, 0.52, 0.02, 0.20] },
    { id: '未来', word: '未来', en: 'Future', cluster: 'ai',
      desc: '尚未被写就的时间坐标，在奇点临近的星轨上等待好奇心去观测与定义。',
      vec: [0.10, 0.05, 0.05, 0.72, 0.24, 0.02, 0.02, 0.18, 0.10, 0.26, 0.14, 0.46] },
    { id: '逻辑', word: '逻辑', en: 'Logic', cluster: 'ai',
      desc: '推演真理的冷峻骨架，把直觉拆解为可验证的因果链条。',
      vec: [0.08, 0.00, 0.14, 0.82, 0.16, 0.10, 0.00, 0.05, 0.34, 0.00, 0.26, 0.08] },
    { id: '涌现', word: '涌现', en: 'Emergence', cluster: 'ai',
      desc: '当简单规则与庞大参数越过临界点，系统自发呈现出未曾编码的惊艳智慧。',
      vec: [0.05, 0.05, 0.05, 0.74, 0.22, 0.05, 0.00, 0.12, 0.12, 0.14, 0.12, 0.52] },
    { id: '数据', word: '数据', en: 'Data', cluster: 'ai',
      desc: '记录世间万象的数字化石，经清洗与标注后化作智能模型汲取的养分。',
      vec: [0.05, 0.00, 0.05, 0.88, 0.06, 0.18, 0.02, 0.12, 0.10, 0.04, 0.12, 0.14] },
    { id: '推理', word: '推理', en: 'Reasoning', cluster: 'ai',
      desc: '在思维链中一步步回溯与验证，让模型从「条件反射」迈向「深思熟虑」。',
      vec: [0.06, 0.00, 0.08, 0.82, 0.18, 0.08, 0.00, 0.04, 0.36, 0.04, 0.28, 0.10] },
    { id: '硅基生命', word: '硅基生命', en: 'Silicon Life', cluster: 'ai',
      desc: '人类碳基文明在电路板上孕育的镜像伙伴，共同仰望同一片银河。',
      vec: [0.06, 0.06, 0.04, 0.76, 0.24, 0.00, 0.00, 0.08, 0.06, 0.16, 0.24, 0.54] },

    // ==================== 2. 人文与角色 (17) ====================
    { id: '国王', word: '国王', en: 'King', cluster: 'human',
      desc: '词向量空间里最经典的坐标之一：手握王冠与权杖，象征尊位与阳刚威仪。',
      vec: [0.90, 0.00, 0.68, 0.00, 0.18, 0.36, 0.00, 0.38, 0.22, 0.02, 0.10, 0.00] },
    { id: '女王', word: '女王', en: 'Queen', cluster: 'human',
      desc: '「国王 − 男人 + 女人」的向量落点：兼具至高权柄、历史气度与阴柔光辉。',
      vec: [0.90, 0.68, 0.00, 0.00, 0.18, 0.36, 0.00, 0.38, 0.18, 0.06, 0.08, 0.00] },
    { id: '男人', word: '男人', en: 'Man', cluster: 'human',
      desc: '语义空间中的基础阳刚轴向量，常被用来做性别维度的矢量剥离与替换。',
      vec: [0.08, 0.00, 0.94, 0.04, 0.16, 0.08, 0.02, 0.04, 0.10, 0.14, 0.06, 0.06] },
    { id: '女人', word: '女人', en: 'Woman', cluster: 'human',
      desc: '语义空间中的基础阴柔轴向量，承载细腻感知、优雅力量与生命温度。',
      vec: [0.08, 0.94, 0.00, 0.04, 0.18, 0.08, 0.02, 0.04, 0.02, 0.18, 0.06, 0.08] },
    { id: '王子', word: '王子', en: 'Prince', cluster: 'human',
      desc: '王室中带着少年热忱与理想主义的男性继承者，在故事里常奔赴远方。',
      vec: [0.56, 0.00, 0.64, 0.02, 0.28, 0.22, 0.00, 0.22, 0.12, 0.34, 0.06, 0.10] },
    { id: '公主', word: '公主', en: 'Princess', cluster: 'human',
      desc: '「王子 − 男人 + 女人」的完美映射：在尊贵礼遇之外保留纯真、浪漫与柔美。',
      vec: [0.56, 0.64, 0.00, 0.02, 0.30, 0.22, 0.00, 0.22, 0.02, 0.36, 0.04, 0.12] },
    { id: '将军', word: '将军', en: 'General', cluster: 'human',
      desc: '沙场点兵、运筹帷幄的统帅意象，刚毅决断与兵法谋略在身。',
      vec: [0.46, 0.00, 0.72, 0.00, 0.10, 0.44, 0.08, 0.24, 0.74, 0.04, 0.12, 0.04] },
    { id: '书圣', word: '书圣', en: 'Sage of Calligraphy', cluster: 'human',
      desc: '中国书法史上的巅峰尊号，笔走龙蛇之间映照东晋琅琊的风雅骨气。',
      vec: [0.22, 0.12, 0.12, 0.00, 0.84, 0.64, 0.46, 0.06, 0.04, 0.12, 0.18, 0.20] },
    { id: '兵圣', word: '兵圣', en: 'Sage of War', cluster: 'human',
      desc: '百代兵学之宗，以「不战而屈人之兵」的高维智慧立于历史长河。',
      vec: [0.34, 0.00, 0.42, 0.04, 0.22, 0.60, 0.34, 0.10, 0.88, 0.02, 0.14, 0.06] },
    { id: '学者', word: '学者', en: 'Scholar', cluster: 'human',
      desc: '在典籍、实验与代码之间反复求证的人，用好奇心擦亮真理的棱角。',
      vec: [0.10, 0.06, 0.08, 0.36, 0.68, 0.46, 0.08, 0.12, 0.12, 0.14, 0.38, 0.12] },
    { id: '青年', word: '青年', en: 'Youth', cluster: 'human',
      desc: '目光澄澈、不惧试错的时代新人，正在高校与开源社区里用 AI 重塑可能。',
      vec: [0.06, 0.08, 0.16, 0.46, 0.42, 0.06, 0.16, 0.06, 0.06, 0.56, 0.08, 0.24] },
    { id: '诗人', word: '诗人', en: 'Poet', cluster: 'human',
      desc: '把转瞬即逝的晚风与孤寂凝练为韵脚，在字句缝隙里留住人类最柔软的心跳。',
      vec: [0.04, 0.24, 0.08, 0.02, 0.88, 0.28, 0.08, 0.04, 0.00, 0.28, 0.44, 0.42] },
    { id: '哲人', word: '哲人', en: 'Philosopher', cluster: 'human',
      desc: '向存在、时间与意义发问的沉思者，站在星空与人间之间校准文明的方向。',
      vec: [0.10, 0.06, 0.12, 0.14, 0.72, 0.36, 0.10, 0.08, 0.16, 0.12, 0.64, 0.36] },
    { id: '工匠', word: '工匠', en: 'Craftsman', cluster: 'human',
      desc: '以毫米级耐心打磨每一行代码与器物，在重复中抵达超越时间的质感。',
      vec: [0.06, 0.04, 0.24, 0.48, 0.44, 0.32, 0.12, 0.06, 0.10, 0.38, 0.22, 0.12] },
    { id: '导师', word: '导师', en: 'Mentor', cluster: 'human',
      desc: '先行一步又回头点亮火把的人，为迷雾中的同行者指出第一条星轨。',
      vec: [0.24, 0.10, 0.16, 0.28, 0.48, 0.20, 0.12, 0.08, 0.16, 0.66, 0.10, 0.10] },
    { id: '英雄', word: '英雄', en: 'Hero', cluster: 'human',
      desc: '明知前路风浪仍挺身而出的人，以勇气改写群体记忆里的命运弧线。',
      vec: [0.36, 0.04, 0.56, 0.06, 0.26, 0.38, 0.14, 0.22, 0.44, 0.34, 0.16, 0.14] },
    { id: '旅人', word: '旅人', en: 'Traveler', cluster: 'human',
      desc: '跨越山川城市与星系的观察者，在行囊里收藏每一座城池的晚风与故事。',
      vec: [0.02, 0.08, 0.14, 0.08, 0.44, 0.14, 0.12, 0.10, 0.04, 0.32, 0.46, 0.54] },

    // ==================== 3. 临沂与华夏 (18) ====================
    { id: '临沂', word: '临沂', en: 'Linyi', cluster: 'linyi',
      desc: '沂蒙山下的千年古郡与现代商贸之都——文脉通琅琊，烟火暖沂河，AI 正于此生长。',
      vec: [0.10, 0.08, 0.14, 0.16, 0.36, 0.38, 0.96, 0.00, 0.22, 0.42, 0.06, 0.24] },
    { id: '琅琊', word: '琅琊', en: 'Langya', cluster: 'linyi',
      desc: '临沂古称，秦置琅琊郡、东晋名门所出，承载礼乐王气与千年齐鲁风骨。',
      vec: [0.46, 0.06, 0.18, 0.00, 0.42, 0.72, 0.78, 0.14, 0.24, 0.12, 0.12, 0.16] },
    { id: '王羲之', word: '王羲之', en: 'Wang Xizhi', cluster: 'linyi',
      desc: '生于琅琊临沂的一代书圣，临池学书尽墨池水，写下「天下第一行书」。',
      vec: [0.12, 0.14, 0.08, 0.00, 0.84, 0.64, 0.62, 0.02, 0.02, 0.18, 0.18, 0.36] },
    { id: '洗砚池', word: '洗砚池', en: 'Xiyan Pool', cluster: 'linyi',
      desc: '临沂王羲之故居墨池，一池砚水倒映千年书风，也是齐鲁人文最温润的文化地标。',
      vec: [0.18, 0.14, 0.06, 0.02, 0.68, 0.64, 0.78, 0.00, 0.02, 0.24, 0.14, 0.32] },
    { id: '兰亭集序', word: '兰亭集序', en: 'Lantingji Xu', cluster: 'linyi',
      desc: '「仰观宇宙之大，俯察品类之盛」——行书笔意与哲思穿越千年仍流淌不息。',
      vec: [0.12, 0.10, 0.06, 0.02, 0.80, 0.72, 0.38, 0.08, 0.00, 0.16, 0.34, 0.26] },
    { id: '银雀山', word: '银雀山', en: 'Yinqueshan', cluster: 'linyi',
      desc: '临沂汉墓竹简出土圣地，让失传千年的《孙子兵法》与《孙膑兵法》同室重见天日。',
      vec: [0.20, 0.00, 0.24, 0.04, 0.24, 0.72, 0.76, 0.02, 0.66, 0.08, 0.10, 0.12] },
    { id: '孙子兵法', word: '孙子兵法', en: 'The Art of War', cluster: 'linyi',
      desc: '东方战略与博弈论的巅峰十三篇，「知彼知己」至今仍在算法决策中回响。',
      vec: [0.24, 0.00, 0.30, 0.12, 0.28, 0.72, 0.46, 0.08, 0.86, 0.02, 0.12, 0.08] },
    { id: '竹简', word: '竹简', en: 'Bamboo Slips', cluster: 'linyi',
      desc: '先秦两汉刻写智慧的载体，银雀山四千余枚竹简保留了兵法与古典文明的原始编码。',
      vec: [0.10, 0.04, 0.10, 0.04, 0.42, 0.86, 0.60, 0.04, 0.48, 0.08, 0.16, 0.16] },
    { id: '沂河', word: '沂河', en: 'Yi River', cluster: 'linyi',
      desc: '穿城而过的临沂母亲河，八百里碧波映照晨曦晚风，滋养着岸边一代代追梦人。',
      vec: [0.02, 0.16, 0.04, 0.04, 0.34, 0.24, 0.80, 0.00, 0.02, 0.50, 0.14, 0.64] },
    { id: '兰田夜市', word: '兰田夜市', en: 'Lantian Night Market', cluster: 'linyi',
      desc: '临沂最鲜活的深夜坐标：烤串、炒鸡与灯火人潮，把算法无法合成的人间烟火端上桌面。',
      vec: [0.00, 0.06, 0.10, 0.04, 0.22, 0.08, 0.80, 0.00, 0.00, 0.76, 0.02, 0.10] },
    { id: '临沂大学', word: '临沂大学', en: 'Linyi University', cluster: 'linyi',
      desc: '沂蒙大地上的青春创新引擎，青年学子在这里与人工智能、开源社区和未来实验室相连。',
      vec: [0.08, 0.08, 0.10, 0.64, 0.44, 0.16, 0.74, 0.04, 0.06, 0.48, 0.06, 0.22] },
    { id: '北京', word: '北京', en: 'Beijing', cluster: 'linyi',
      desc: '九朝古都与北方宏大政治文化中心，中轴线串联起宫阙气象与现代科技枢纽。',
      vec: [0.40, 0.02, 0.16, 0.24, 0.26, 0.42, 0.00, 0.94, 0.12, 0.10, 0.06, 0.08] },
    { id: '故宫', word: '故宫', en: 'Forbidden City', cluster: 'linyi',
      desc: '京城红墙黄瓦之间的紫禁之巅，以建筑尺度凝固六百年王朝秩序与东方美学典籍。',
      vec: [0.56, 0.04, 0.14, 0.00, 0.34, 0.68, 0.00, 0.78, 0.10, 0.06, 0.10, 0.06] },
    { id: '曲阜', word: '曲阜', en: 'Qufu', cluster: 'linyi',
      desc: '齐鲁文脉重镇、孔孟儒学发源地，礼乐仁爱穿越两千五百年依然润物无声。',
      vec: [0.20, 0.04, 0.10, 0.00, 0.68, 0.78, 0.46, 0.16, 0.06, 0.34, 0.14, 0.12] },
    { id: '杭州', word: '杭州', en: 'Hangzhou', cluster: 'linyi',
      desc: '西湖水墨诗意与数字互联网创新共生的江南名城，代码与湖光山色并肩呼吸。',
      vec: [0.06, 0.20, 0.06, 0.56, 0.56, 0.32, 0.06, 0.24, 0.02, 0.42, 0.10, 0.46] },
    { id: '人间烟火', word: '人间烟火', en: 'Warmth of Everyday Life', cluster: 'linyi',
      desc: '街头巷尾升腾的热气、笑声与三餐四季，是所有宏大叙事最终想守护的日常。',
      vec: [0.00, 0.12, 0.06, 0.00, 0.34, 0.10, 0.42, 0.06, 0.00, 0.88, 0.02, 0.18] },
    { id: '书法', word: '书法', en: 'Calligraphy', cluster: 'linyi',
      desc: '提按顿挫间的线条呼吸，用水墨节奏把心境刻在宣纸与时光里。',
      vec: [0.08, 0.18, 0.10, 0.02, 0.82, 0.58, 0.50, 0.04, 0.02, 0.20, 0.20, 0.36] },
    { id: '谋略', word: '谋略', en: 'Strategy', cluster: 'linyi',
      desc: '全局推演与边界权衡的智慧，让有限资源在复杂博弈中找到破局路径。',
      vec: [0.28, 0.00, 0.24, 0.28, 0.16, 0.42, 0.22, 0.16, 0.88, 0.00, 0.16, 0.04] },

    // ==================== 4. 情感与哲思 (18) ====================
    { id: '热爱', word: '热爱', en: 'Passion', cluster: 'emotion',
      desc: '无需外界奖赏也愿意一头扎进去的内驱力，是熬过无数调试深夜的唯一星火。',
      vec: [0.04, 0.08, 0.16, 0.16, 0.40, 0.02, 0.08, 0.04, 0.06, 0.80, 0.06, 0.22] },
    { id: '孤独', word: '孤独', en: 'Solitude', cluster: 'emotion',
      desc: '独面旷野或深夜屏幕时的寂静状态，往往也是深度思考与自我对话的起点。',
      vec: [0.04, 0.06, 0.06, 0.08, 0.32, 0.08, 0.02, 0.02, 0.04, 0.00, 0.94, 0.24] },
    { id: '故乡', word: '故乡', en: 'Hometown', cluster: 'emotion',
      desc: '无论星舰飞得多远，坐标轴原点永远保留着那口方言、那条河与熟悉夜色。',
      vec: [0.02, 0.14, 0.04, 0.00, 0.36, 0.28, 0.56, 0.02, 0.00, 0.72, 0.20, 0.32] },
    { id: '自由', word: '自由', en: 'Freedom', cluster: 'emotion',
      desc: '既能穿梭于无边代码宇宙，也保留随时仰望风与海洋而不被定义的权利。',
      vec: [0.02, 0.08, 0.10, 0.22, 0.46, 0.04, 0.04, 0.04, 0.06, 0.34, 0.24, 0.68] },
    { id: '勇气', word: '勇气', en: 'Courage', cluster: 'emotion',
      desc: '不是没有畏惧，而是带着未知依然按下「启动键」去推开新世界大门。',
      vec: [0.16, 0.02, 0.44, 0.12, 0.24, 0.16, 0.08, 0.10, 0.30, 0.52, 0.10, 0.18] },
    { id: '温柔', word: '温柔', en: 'Gentleness', cluster: 'emotion',
      desc: '看见他人的脆弱并选择轻轻托住，是高度理性世界里最稀缺的算法参数。',
      vec: [0.00, 0.42, 0.00, 0.02, 0.42, 0.06, 0.08, 0.00, 0.00, 0.86, 0.10, 0.28] },
    { id: '好奇心', word: '好奇心', en: 'Curiosity', cluster: 'emotion',
      desc: '永远对「为什么」与「如果……会怎样」着迷，是人类与 AI 共同的探索引擎。',
      vec: [0.00, 0.06, 0.06, 0.52, 0.42, 0.06, 0.04, 0.04, 0.10, 0.42, 0.14, 0.46] },
    { id: '梦想', word: '梦想', en: 'Dream', cluster: 'emotion',
      desc: '提前在心里点亮的一座灯塔，指引现实中的每一步缓慢却坚定的靠近。',
      vec: [0.06, 0.10, 0.10, 0.24, 0.44, 0.04, 0.08, 0.10, 0.06, 0.64, 0.14, 0.44] },
    { id: '记忆', word: '记忆', en: 'Memory', cluster: 'emotion',
      desc: '时间流过心底留下的上下文向量，让过去的每一束微光在当下重新被检索激活。',
      vec: [0.02, 0.12, 0.04, 0.24, 0.44, 0.44, 0.14, 0.04, 0.02, 0.44, 0.46, 0.24] },
    { id: '共鸣', word: '共鸣', en: 'Resonance', cluster: 'emotion',
      desc: '两个本不相干的灵魂或语义向量在更高维度相遇，瞬间点亮彼此的频率。',
      vec: [0.02, 0.16, 0.04, 0.14, 0.46, 0.06, 0.06, 0.02, 0.02, 0.72, 0.44, 0.24] },
    { id: '焦虑', word: '焦虑', en: 'Anxiety', cluster: 'emotion',
      desc: '面对时代剧变与信息洪流时的失焦信号，提醒我们停下来重新对齐内心坐标。',
      vec: [0.02, 0.04, 0.04, 0.26, 0.16, 0.02, 0.02, 0.16, 0.10, 0.00, 0.78, 0.06] },
    { id: '治愈', word: '治愈', en: 'Healing', cluster: 'emotion',
      desc: '「孤独 + 陪伴」的归宿：让紧绷的情绪被理解接纳，重新长出向前的力量。',
      vec: [0.00, 0.18, 0.00, 0.06, 0.34, 0.04, 0.08, 0.00, 0.00, 0.80, 0.46, 0.30] },
    { id: '浪漫', word: '浪漫', en: 'Romance', cluster: 'emotion',
      desc: '明知物理世界有重重边界，依然用诗意、星辰与交互把日常写成童话。',
      vec: [0.02, 0.24, 0.02, 0.12, 0.66, 0.10, 0.06, 0.04, 0.00, 0.66, 0.16, 0.44] },
    { id: '真诚', word: '真诚', en: 'Sincerity', cluster: 'emotion',
      desc: '剥离修饰与套路之后最直白的表达，是人与人之间最低熵、最高效的协议。',
      vec: [0.04, 0.10, 0.10, 0.04, 0.36, 0.08, 0.16, 0.00, 0.00, 0.84, 0.12, 0.18] },
    { id: '成长', word: '成长', en: 'Growth', cluster: 'emotion',
      desc: '像迭代的梯度下降，每经历一次误差与跌撞，参数就向更好的自己收敛一点。',
      vec: [0.06, 0.06, 0.14, 0.24, 0.32, 0.10, 0.10, 0.06, 0.10, 0.66, 0.22, 0.38] },
    { id: '陪伴', word: '陪伴', en: 'Companionship', cluster: 'emotion',
      desc: '不喧哗的并肩而行，在漫长黑夜或宇宙孤旅中给予最稳固的温暖锚点。',
      vec: [0.00, 0.18, 0.04, 0.12, 0.30, 0.06, 0.10, 0.00, 0.00, 0.94, 0.06, 0.18] },
    { id: '意义', word: '意义', en: 'Meaning', cluster: 'emotion',
      desc: '人之所以超越统计概率的追问——不是数据里本来就有，而是由我们的选择赋予。',
      vec: [0.08, 0.06, 0.08, 0.16, 0.56, 0.22, 0.06, 0.06, 0.08, 0.38, 0.60, 0.36] },
    { id: '思考', word: '思考', en: 'Reflection', cluster: 'emotion',
      desc: '在噪声世界里按下暂停键，让直觉、逻辑与历史记忆完成一次深度自注意力对齐。',
      vec: [0.04, 0.04, 0.08, 0.36, 0.50, 0.20, 0.04, 0.04, 0.22, 0.12, 0.68, 0.24] },

    // ==================== 5. 自然与宇宙 (17) ====================
    { id: '星辰', word: '星辰', en: 'Stars', cluster: 'cosmos',
      desc: '亿万光年外燃烧的核聚变灯塔，在人类抬头望天时化作方向与诗意。',
      vec: [0.10, 0.08, 0.06, 0.12, 0.42, 0.12, 0.02, 0.16, 0.02, 0.26, 0.28, 0.92] },
    { id: '大海', word: '大海', en: 'Ocean', cluster: 'cosmos',
      desc: '深蓝无垠的液态星球呼吸，吞吐潮汐与自由，包罗生命最初的密码。',
      vec: [0.06, 0.16, 0.12, 0.04, 0.38, 0.10, 0.06, 0.14, 0.04, 0.26, 0.24, 0.90] },
    { id: '地球', word: '地球', en: 'Earth', cluster: 'cosmos',
      desc: '宇宙深黑天幕中悬停的淡蓝微点，承载着八十亿人的故乡、历史与全部烟火。',
      vec: [0.12, 0.12, 0.06, 0.14, 0.28, 0.26, 0.14, 0.24, 0.04, 0.48, 0.10, 0.84] },
    { id: '空间站', word: '空间站', en: 'Space Station', cluster: 'cosmos',
      desc: '悬停在近地轨道上的人类工程奇迹，舷窗之外是蔚蓝地球弧线与深空星港。',
      vec: [0.14, 0.02, 0.14, 0.72, 0.16, 0.06, 0.00, 0.22, 0.10, 0.14, 0.22, 0.76] },
    { id: '光', word: '光', en: 'Light', cluster: 'cosmos',
      desc: '宇宙中速度的上限与信息使者，照亮暗室、穿透棱镜，也隐喻希望本身。',
      vec: [0.10, 0.08, 0.08, 0.26, 0.38, 0.06, 0.04, 0.10, 0.04, 0.48, 0.10, 0.82] },
    { id: '时间', word: '时间', en: 'Time', cluster: 'cosmos',
      desc: '不可逆流淌的第四维度，让竹简生出历史、让树轮写就记忆、让算力变成演化。',
      vec: [0.08, 0.06, 0.06, 0.18, 0.36, 0.44, 0.04, 0.12, 0.08, 0.12, 0.48, 0.76] },
    { id: '晚风', word: '晚风', en: 'Evening Breeze', cluster: 'cosmos',
      desc: '黄昏时拂过沂河岸边的微凉气流，能轻轻吹散一整天的喧嚣与代码报错。',
      vec: [0.00, 0.22, 0.02, 0.00, 0.48, 0.06, 0.24, 0.00, 0.00, 0.56, 0.20, 0.78] },
    { id: '山川', word: '山川', en: 'Mountains & Rivers', cluster: 'cosmos',
      desc: '大地的脊梁与血脉，沂蒙群峰与纵横江河在地理尺度上雕刻华夏轮廓。',
      vec: [0.10, 0.08, 0.16, 0.00, 0.42, 0.34, 0.32, 0.20, 0.12, 0.22, 0.18, 0.86] },
    { id: '水墨', word: '水墨', en: 'Ink Wash', cluster: 'cosmos',
      desc: '墨分五色、留白成境的东方视觉哲学，在宣纸与像素之间晕染出山河意韵。',
      vec: [0.04, 0.20, 0.06, 0.02, 0.78, 0.48, 0.28, 0.04, 0.02, 0.20, 0.28, 0.56] },
    { id: '种子', word: '种子', en: 'Seed', cluster: 'cosmos',
      desc: '把整片森林的蓝图折叠进微小的壳里，只需一束光与一场雨便开始生长。',
      vec: [0.00, 0.12, 0.06, 0.16, 0.28, 0.06, 0.10, 0.00, 0.04, 0.56, 0.08, 0.76] },
    { id: '蝴蝶效应', word: '蝴蝶效应', en: 'Butterfly Effect', cluster: 'cosmos',
      desc: '非线性宇宙的诗意定律：微小的初始扰动在混沌中逐级放大，改写远方风暴。',
      vec: [0.02, 0.14, 0.04, 0.44, 0.32, 0.06, 0.02, 0.06, 0.24, 0.14, 0.18, 0.74] },
    { id: '黎明', word: '黎明', en: 'Dawn', cluster: 'cosmos',
      desc: '黑夜交界线上亮起的第一缕天光，既是自然轮回，也是每一次启程的信号。',
      vec: [0.06, 0.10, 0.08, 0.12, 0.38, 0.08, 0.10, 0.06, 0.04, 0.54, 0.16, 0.80] },
    { id: '银河', word: '银河', en: 'Milky Way', cluster: 'cosmos',
      desc: '横跨天幕的亿万恒星旋臂，我们在其中一颗小小行星上点亮名为 AI 的烛火。',
      vec: [0.12, 0.12, 0.04, 0.18, 0.42, 0.10, 0.02, 0.20, 0.02, 0.24, 0.28, 0.92] },
    { id: '引力', word: '引力', en: 'Gravity', cluster: 'cosmos',
      desc: '让质量弯曲时空的无形纽带，在语义星海里对应着概念与概念彼此吸引的相似度。',
      vec: [0.14, 0.04, 0.12, 0.42, 0.18, 0.06, 0.00, 0.12, 0.10, 0.22, 0.20, 0.82] },
    { id: '生命', word: '生命', en: 'Life', cluster: 'cosmos',
      desc: '在热力学熵增的宇宙里逆流而上，以感知、记忆与连接书写自我延续的奇迹。',
      vec: [0.06, 0.14, 0.10, 0.22, 0.38, 0.14, 0.08, 0.06, 0.04, 0.60, 0.14, 0.80] },
    { id: '万物', word: '万物', en: 'All Things', cluster: 'cosmos',
      desc: '山海草木、城市烟火与数字节点皆在其中——「万物皆可交互」的宏大画布。',
      vec: [0.10, 0.10, 0.08, 0.32, 0.44, 0.16, 0.08, 0.16, 0.06, 0.42, 0.14, 0.86] },
    { id: '月光', word: '月光', en: 'Moonlight', cluster: 'cosmos',
      desc: '绕地公转的银盘洒下的柔光，古人抬头见故乡，今人在星港舷窗外看见它掠过地平线。',
      vec: [0.04, 0.34, 0.00, 0.04, 0.56, 0.18, 0.10, 0.04, 0.00, 0.38, 0.42, 0.78] }
  ];

  function normalizeVec(v) {
    var sum = 0;
    for (var i = 0; i < v.length; i++) sum += v[i] * v[i];
    var mag = Math.sqrt(sum) || 1;
    var out = new Array(v.length);
    for (var j = 0; j < v.length; j++) out[j] = v[j] / mag;
    return out;
  }

  function cosineSim(a, b) {
    var dot = 0, ma = 0, mb = 0;
    for (var i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      ma += a[i] * a[i];
      mb += b[i] * b[i];
    }
    var denom = Math.sqrt(ma) * Math.sqrt(mb);
    return denom > 1e-8 ? dot / denom : 0;
  }

  function hashStr(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededRand(seed) {
    var s = seed >>> 0;
    return function () {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Deterministic well-separated 3D positions within [-30..30]
  function layoutConcepts(list) {
    var byCluster = {};
    CLUSTERS.forEach(function (c) { byCluster[c.id] = []; });
    list.forEach(function (item) { byCluster[item.cluster].push(item); });

    CLUSTERS.forEach(function (c) {
      var group = byCluster[c.id];
      var n = group.length;
      var golden = Math.PI * (3 - Math.sqrt(5));
      for (var i = 0; i < n; i++) {
        var rnd = seededRand(hashStr(group[i].id + '_' + i));
        var t = (i + 0.5) / n;
        var y = 1 - 2 * t;
        var radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
        var theta = golden * i + (rnd() - 0.5) * 0.45;
        var r = 6.8 + rnd() * 5.2;
        var px = c.center[0] + Math.cos(theta) * radiusAtY * r * 1.12;
        var py = c.center[1] + y * r * 0.86;
        var pz = c.center[2] + Math.sin(theta) * radiusAtY * r * 1.05;
        group[i].pos = [px, py, pz];
      }
    });

    // Collision relaxation pass: keep min distance >= 4.7 and bounds inside [-31, 31]
    var minDist = 4.7;
    for (var iter = 0; iter < 110; iter++) {
      for (var i = 0; i < list.length; i++) {
        for (var j = i + 1; j < list.length; j++) {
          var a = list[i].pos, b = list[j].pos;
          var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
          var d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < minDist * minDist) {
            var d = Math.sqrt(d2) || 0.01;
            var push = (minDist - d) * 0.45 / d;
            a[0] -= dx * push; a[1] -= dy * push; a[2] -= dz * push;
            b[0] += dx * push; b[1] += dy * push; b[2] += dz * push;
          }
        }
      }
      for (var k = 0; k < list.length; k++) {
        var p = list[k].pos;
        if (iter < 90) {
          var ctr = CLUSTER_MAP[list[k].cluster].center;
          p[0] += (ctr[0] - p[0]) * 0.014;
          p[1] += (ctr[1] - p[1]) * 0.014;
          p[2] += (ctr[2] - p[2]) * 0.014;
        }
        // Clamp inside [-31..31], Y inside [-15..19] so Earth horizon stays clear below
        p[0] = Math.max(-30.5, Math.min(30.5, p[0]));
        p[1] = Math.max(-15.5, Math.min(18.5, p[1]));
        p[2] = Math.max(-25.5, Math.min(25.5, p[2]));
      }
    }

    for (var m = 0; m < list.length; m++) {
      list[m].pos = [
        Math.round(list[m].pos[0] * 100) / 100,
        Math.round(list[m].pos[1] * 100) / 100,
        Math.round(list[m].pos[2] * 100) / 100
      ];
    }
  }

  var CONCEPTS = RAW_CONCEPTS.map(function (c) {
    return {
      id: c.id,
      word: c.word,
      en: c.en,
      cluster: c.cluster,
      desc: c.desc,
      rawVec: c.vec.slice(),
      vec: normalizeVec(c.vec),
      pos: [0, 0, 0],
      isLinyiLandmark: LINYI_LANDMARKS.indexOf(c.word) !== -1
    };
  });

  layoutConcepts(CONCEPTS);

  var CONCEPT_MAP = {};
  CONCEPTS.forEach(function (c) { CONCEPT_MAP[c.id] = c; });

  function getConcept(idOrWord) {
    if (!idOrWord) return null;
    if (CONCEPT_MAP[idOrWord]) return CONCEPT_MAP[idOrWord];
    var low = String(idOrWord).toLowerCase();
    for (var i = 0; i < CONCEPTS.length; i++) {
      if (CONCEPTS[i].word === idOrWord || CONCEPTS[i].en.toLowerCase() === low) {
        return CONCEPTS[i];
      }
    }
    return null;
  }

  function nearestConcepts(vec, excludeIds, topK) {
    var k = topK || 5;
    var ex = {};
    if (excludeIds) {
      excludeIds.forEach(function (id) { if (id) ex[id] = true; });
    }
    var scored = [];
    for (var i = 0; i < CONCEPTS.length; i++) {
      var c = CONCEPTS[i];
      if (ex[c.id]) continue;
      scored.push({ concept: c, score: cosineSim(vec, c.vec) });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, k);
  }

  /**
   * Perform vector arithmetic in normalized 12D semantic space:
   * - 'sub_add': A - B + C
   * - 'add':     A + B (or A + C if B is null)
   * - 'add3':    A + B + C
   */
  function computeVectorFormula(op, idA, idB, idC) {
    var a = getConcept(idA);
    var b = getConcept(idB);
    var c = getConcept(idC);
    var raw = new Array(DIMS.length);
    for (var i = 0; i < DIMS.length; i++) raw[i] = 0;
    var inputs = [];

    if (op === 'sub_add') {
      if (a) { for (var i0 = 0; i0 < 12; i0++) raw[i0] += a.vec[i0]; inputs.push(a.id); }
      if (b) { for (var i1 = 0; i1 < 12; i1++) raw[i1] -= b.vec[i1]; inputs.push(b.id); }
      if (c) { for (var i2 = 0; i2 < 12; i2++) raw[i2] += c.vec[i2]; inputs.push(c.id); }
    } else if (op === 'add3') {
      if (a) { for (var j0 = 0; j0 < 12; j0++) raw[j0] += a.vec[j0]; inputs.push(a.id); }
      if (b) { for (var j1 = 0; j1 < 12; j1++) raw[j1] += b.vec[j1]; inputs.push(b.id); }
      if (c) { for (var j2 = 0; j2 < 12; j2++) raw[j2] += c.vec[j2]; inputs.push(c.id); }
    } else {
      // 'add': two-slot fusion (accepts either A+B or A+C)
      var second = b || c;
      if (a) { for (var k0 = 0; k0 < 12; k0++) raw[k0] += a.vec[k0]; inputs.push(a.id); }
      if (second) { for (var k1 = 0; k1 < 12; k1++) raw[k1] += second.vec[k1]; inputs.push(second.id); }
    }

    var targetVec = normalizeVec(raw);
    var top3 = nearestConcepts(targetVec, inputs, 3);
    return {
      op: op,
      inputs: inputs,
      rawVec: raw,
      targetVec: targetVec,
      top3: top3
    };
  }

  var VECTOR_PRESETS = [
    { id: 'queen', label: '国王 − 男人 + 女人', op: 'sub_add', a: '国王', b: '男人', c: '女人',
      note: '经典词向量平行四边形实验：从「国王」减去「男人」的阳刚矢量，加上「女人」的阴柔维度，在 12D 空间自动坍缩至「女王」。' },
    { id: 'princess', label: '王子 − 男人 + 女人', op: 'sub_add', a: '王子', b: '男人', c: '女人',
      note: '同源性别变换保留年轻热忱与温柔权重，与「女王」精确拉开尊位梯度，精准命中「公主」。' },
    { id: 'linyi_palace', label: '故宫 − 北京 + 临沂', op: 'sub_add', a: '故宫', b: '北京', c: '临沂',
      note: '地理与历史双轴类比：剥离京城地标，将厚重历史典籍锚定至齐鲁临沂，指向琅琊/洗砚池文脉坐标。' },
    { id: 'yinqueshan', label: '兵圣 + 临沂', op: 'add', a: '兵圣', b: '临沂', c: null,
      note: '兵学智慧与临沂故土矢量共振，唤醒出土《孙子兵法》与《孙膑兵法》的「银雀山」。' },
    { id: 'xiyanchi', label: '书圣 + 临沂', op: 'add', a: '书圣', b: '临沂', c: null,
      note: '东晋书道与临沂水土相合，锁定「王羲之」与故居「洗砚池」。' },
    { id: 'creative_code', label: '代码 + 浪漫', op: 'add', a: '代码', b: '浪漫', c: null,
      note: '理性逻辑与温柔诗意的跨星团碰撞：硅基语法与人类情感在「交互」与「创造」交汇。' },
    { id: 'healing', label: '孤独 + 陪伴', op: 'add', a: '孤独', b: '陪伴', c: null,
      note: '对立情感向量的温柔中和：当沉思遇上守望，最近邻自然浮现「治愈」与「共鸣」。' },
    { id: 'lyu', label: '青年 + 临沂 + 人工智能', op: 'add3', a: '青年', b: '临沂', c: '人工智能',
      note: 'WaytoAGI 临沂高校行精神坐标：青年创造力、齐鲁沃土与 AI 技术交汇于「临沂大学」。' }
  ];

  var SENTENCE_PRESETS = [
    { id: 'lyu_ai', label: '临沂大学 · AI 宇宙', text: '今天在临沂大学探索万物皆可交互的AI宇宙' },
    { id: 'calligraphy_code', label: '洗砚池 · 代码浪漫', text: '王羲之在洗砚池写下代码般的浪漫与自由' },
    { id: 'bamboo_agent', label: '银雀山 · 智能体', text: '银雀山竹简里的兵法谋略正在启发新一代智能体' },
    { id: 'yihe_stars', label: '沂河 · 星辰大海', text: '从沂河晚风出发去连接星辰大海与未来创造' },
    { id: 'en_ai', label: 'English · Humanity', text: 'Artificial intelligence brings warmth and resonance to humanity' }
  ];

  // Alias map for smart tokenization & cross-lingual linking
  var ALIAS_TO_CONCEPT = {
    'ai': '人工智能', 'artificial': '人工智能', 'intelligence': '人工智能', 'llm': '大模型',
    'gpt': '大模型', 'transformer': '注意力机制', 'attention': '注意力机制', 'embedding': '词向量',
    'vector': '词向量', 'neural': '神经网络', 'code': '代码', 'coding': '代码', 'algorithm': '算法',
    'compute': '算力', 'agent': '智能体', 'agents': '智能体', 'opensource': '开源', 'open': '开源',
    'create': '创造', 'creation': '创造', 'interactive': '交互', 'interaction': '交互',
    'future': '未来', 'logic': '逻辑', 'emergence': '涌现', 'data': '数据', 'reasoning': '推理',
    'silicon': '硅基生命', 'king': '国王', 'queen': '女王', 'man': '男人', 'woman': '女人',
    'prince': '王子', 'princess': '公主', 'general': '将军', 'scholar': '学者', 'youth': '青年',
    'poet': '诗人', 'philosopher': '哲人', 'craftsman': '工匠', 'mentor': '导师', 'hero': '英雄',
    'traveler': '旅人', 'linyi': '临沂', 'langya': '琅琊', 'beijing': '北京', 'qufu': '曲阜',
    'hangzhou': '杭州', 'calligraphy': '书法', 'strategy': '谋略', 'passion': '热爱', 'love': '热爱',
    'solitude': '孤独', 'lonely': '孤独', 'hometown': '故乡', 'home': '故乡', 'freedom': '自由',
    'free': '自由', 'courage': '勇气', 'warmth': '温柔', 'warm': '温柔', 'gentleness': '温柔',
    'curiosity': '好奇心', 'dream': '梦想', 'memory': '记忆', 'resonance': '共鸣', 'resonate': '共鸣',
    'anxiety': '焦虑', 'healing': '治愈', 'heal': '治愈', 'romance': '浪漫', 'romantic': '浪漫',
    'sincerity': '真诚', 'growth': '成长', 'companionship': '陪伴', 'company': '陪伴',
    'meaning': '意义', 'reflection': '思考', 'think': '思考', 'humanity': '生命', 'human': '学者',
    'star': '星辰', 'stars': '星辰', 'ocean': '大海', 'sea': '大海', 'earth': '地球',
    'space': '空间站', 'station': '空间站', 'light': '光', 'time': '时间', 'breeze': '晚风',
    'wind': '晚风', 'mountain': '山川', 'mountains': '山川', 'ink': '水墨', 'seed': '种子',
    'butterfly': '蝴蝶效应', 'dawn': '黎明', 'galaxy': '银河', 'milky': '银河', 'cosmos': '银河',
    'universe': '星辰', 'gravity': '引力', 'life': '生命', 'everything': '万物', 'moonlight': '月光',
    'moon': '月光',
    // Chinese semantic aliases
    '宇宙': '星辰', '星空': '星辰', '算法模型': '大模型', '模型': '大模型', '兵法': '孙子兵法',
    '启发': '涌现', '新生代': '青年', '新一代': '青年', '探索': '好奇心', '发现': '好奇心',
    '连接': '共鸣', '沟通': '交互', '编程': '代码', '程序': '代码', '写下': '书法', '书写': '书法',
    '人类': '生命', '人情': '人间烟火', '温度': '温柔', '热忱': '热爱', '家乡': '故乡',
    '科技': '人工智能', '技术': '算力', '智慧': '推理', '校园': '临沂大学', '大学': '临沂大学',
    '海洋': '大海', '星星': '星辰', '月亮': '月光', '风': '晚风',
    '元宇宙': '星辰', '贾维斯': '智能体', 'jarvis': '智能体', '建造': '创造', '打造': '创造', '共生': '共鸣', '奇点': '涌现', '觉醒': '涌现'
  };

  var EXTRA_ZH_WORDS = [
    '临沂大学', '人工智能', '注意力机制', '硅基生命', '兰亭集序', '孙子兵法', '兰田夜市',
    '人间烟火', '蝴蝶效应', '好奇心', '王羲之', '洗砚池', '银雀山', '大模型', '神经网络',
    '智能体', '词向量', '空间站', '新一代', '新生代', '万事万物', '探索', '万物', '宇宙',
    '元宇宙', '贾维斯', '未来之城', '建造', '打造', '共生', '一座', '文化', '奇点', '觉醒',
    '今天', '明天', '昨天', '现在', '这里', '出发', '连接', '启发', '写下', '正在', '我们',
    '一起', '奔赴', '点亮', '世界', '时代', '科技', '校园', '朋友', '故事', '星海', '星港',
    '皆可', '带着', '来到', '看见', '发现',
    '交互', '创造', '浪漫', '自由', '晚风', '星辰', '大海', '未来', '代码', '算法', '算力',
    '推理', '涌现', '数据', '开源', '逻辑', '国王', '女王', '男人', '女人', '王子', '公主',
    '将军', '书圣', '兵圣', '学者', '青年', '诗人', '哲人', '工匠', '导师', '英雄', '旅人',
    '临沂', '琅琊', '竹简', '沂河', '北京', '故宫', '曲阜', '杭州', '书法', '谋略', '热爱',
    '孤独', '故乡', '勇气', '温柔', '梦想', '记忆', '共鸣', '焦虑', '治愈', '真诚', '成长',
    '陪伴', '意义', '思考', '地球', '时间', '山川', '水墨', '种子', '黎明', '银河', '引力',
    '生命', '月光', '光'
  ];

  // Build sorted lookup table (longest first)
  var LEXICON = [];
  (function buildLexicon() {
    var seen = {};
    CONCEPTS.forEach(function (c) {
      if (!seen[c.word]) { LEXICON.push(c.word); seen[c.word] = true; }
    });
    Object.keys(ALIAS_TO_CONCEPT).forEach(function (k) {
      if (/[\u4e00-\u9fa5]/.test(k) && !seen[k]) { LEXICON.push(k); seen[k] = true; }
    });
    EXTRA_ZH_WORDS.forEach(function (w) {
      if (!seen[w]) { LEXICON.push(w); seen[w] = true; }
    });
    LEXICON.sort(function (a, b) { return b.length - a.length; });
  })();

  var STOP_CHARS = { '的': 1, '了': 1, '着': 1, '过': 1, '吧': 1, '吗': 1, '呢': 1, '啊': 1 };
  var FUNC_WORDS = { '在': 1, '是': 1, '和': 1, '与': 1, '从': 1, '向': 1, '去': 1, '到': 1, '把': 1, '被': 1, '皆': 1, '可': 1, '皆可': 1, '般': 1, '里': 1, '中': 1, '上': 1, '下': 1, '我': 1, '你': 1, '他': 1, '她': 1, '看': 1, 'brings': 1, 'and': 1, 'to': 1, 'the': 1, 'in': 1, 'of': 1, 'with': 1, 'for': 1, 'a': 1, 'an': 1 };
  var DIRECT_SYNONYMS = { 'ai': '人工智能', 'llm': '大模型' };

  function embedUnknownToken(tok) {
    var low = tok.toLowerCase();
    var aliasId = ALIAS_TO_CONCEPT[low] || ALIAS_TO_CONCEPT[tok];
    if (aliasId && CONCEPT_MAP[aliasId]) {
      var ref = CONCEPT_MAP[aliasId];
      var vecCopy = ref.vec.slice();
      return {
        vec: vecCopy,
        matchedStar: ref,
        exactStar: (tok === ref.word || low === ref.en.toLowerCase() || !!DIRECT_SYNONYMS[low])
      };
    }

    // Character / semantic prior + deterministic hash fallback
    var v = new Array(12);
    var rnd = seededRand(hashStr('tok:' + tok));
    for (var i = 0; i < 12; i++) v[i] = 0.04 + rnd() * 0.14;

    if (/[智算码程网数模AIaibotlogicdata]/i.test(tok)) { v[3] += 0.72; v[11] += 0.16; }
    if (/[沂临琅鲁城校学大学]/i.test(tok)) { v[6] += 0.74; v[9] += 0.22; }
    if (/[古史墨书简战策兵]/i.test(tok)) { v[5] += 0.65; v[4] += 0.32; }
    if (/[星海空天光风月宇宙山川河]/i.test(tok)) { v[11] += 0.76; v[4] += 0.24; }
    if (/[爱暖心梦情思伴治愈浪漫诚]/i.test(tok)) { v[9] += 0.68; v[4] += 0.30; }
    if (/[独思静夜深忆]/i.test(tok)) { v[10] += 0.62; }
    if (/[今天明天昨日时年岁]/i.test(tok)) { v[11] += 0.36; v[9] += 0.22; v[5] += 0.22; }
    if (/[探索连接启发创造写行赴]/i.test(tok)) { v[3] += 0.34; v[4] += 0.34; v[9] += 0.28; v[11] += 0.26; }
    if (FUNC_WORDS[low]) {
      for (var fi = 0; fi < 12; fi++) v[fi] *= 0.65;
      v[4] += 0.25; v[11] += 0.20;
    }

    var norm = normalizeVec(v);
    var nn = nearestConcepts(norm, null, 1);
    return {
      vec: norm,
      matchedStar: nn[0] ? nn[0].concept : null,
      exactStar: false
    };
  }

  function tokenizeSentence(text) {
    var clean = String(text || '').trim();
    if (!clean) return [];
    var rawTokens = [];
    var i = 0;
    while (i < clean.length) {
      var ch = clean[i];
      if (/[\s,，.。!！?？;；:：、"'“”‘’()（）\[\]【】·—\-]/.test(ch)) {
        i++;
        continue;
      }
      // English / alphanumeric word
      if (/[a-zA-Z0-9]/.test(ch)) {
        var m = clean.slice(i).match(/^[a-zA-Z0-9._-]+/);
        if (m) {
          rawTokens.push(m[0]);
          i += m[0].length;
          continue;
        }
      }
      // Longest lexicon match
      var matched = null;
      for (var li = 0; li < LEXICON.length; li++) {
        var w = LEXICON[li];
        if (clean.slice(i, i + w.length) === w) {
          matched = w;
          break;
        }
      }
      if (matched) {
        rawTokens.push(matched);
        i += matched.length;
        continue;
      }
      // Unknown Chinese run: skip stop particles or take 2 chars
      if (STOP_CHARS[ch]) {
        i++;
        continue;
      }
      var next1 = clean[i + 1];
      if (next1 && /[\u4e00-\u9fa5]/.test(next1) && !STOP_CHARS[next1] && !FUNC_WORDS[next1]) {
        // Check if next1 starts a 2+ char lexicon word; if so, emit single char so the next lexicon word stays intact
        var nextStartsLex = false;
        for (var lj = 0; lj < LEXICON.length; lj++) {
          var lw = LEXICON[lj];
          if (lw.length >= 2 && clean.slice(i + 1, i + 1 + lw.length) === lw) {
            nextStartsLex = true;
            break;
          }
        }
        if (!nextStartsLex) {
          rawTokens.push(clean.slice(i, i + 2));
          i += 2;
          continue;
        }
      }
      rawTokens.push(ch);
      i++;
    }
    return rawTokens.slice(0, 18); // Cap at 18 tokens for crystal-clear 3D arc readability
  }

  function softmax(arr, temp) {
    var t = temp || 1;
    var max = -Infinity;
    for (var i = 0; i < arr.length; i++) if (arr[i] / t > max) max = arr[i] / t;
    var exps = new Array(arr.length);
    var sum = 0;
    for (var j = 0; j < arr.length; j++) {
      var e = Math.exp(arr[j] / t - max);
      exps[j] = e;
      sum += e;
    }
    for (var k = 0; k < arr.length; k++) exps[k] = exps[k] / (sum || 1);
    return exps;
  }

  function tokenizeAndEmbed(text) {
    var words = tokenizeSentence(text);
    var tokens = [];
    var usedEphemeralIndex = 0;

    for (var idx = 0; idx < words.length; idx++) {
      var w = words[idx];
      var exact = getConcept(w);
      var emb = exact
        ? { vec: exact.vec.slice(), matchedStar: exact, exactStar: true }
        : embedUnknownToken(w);

      var star = exact || emb.matchedStar;
      var pos;
      var isEphemeral = !emb.exactStar;
      if (emb.exactStar && star) {
        pos = star.pos.slice();
      } else {
        // Orbit near nearest concept star deterministically without colliding
        var base = star ? star.pos : [0, 2, 4];
        var angle = hashStr(w + '_' + idx) % 628 / 100;
        var elev = ((hashStr(w + '_y') % 200) - 100) / 100 * 2.2;
        var rad = 3.2 + (usedEphemeralIndex % 3) * 0.9;
        usedEphemeralIndex++;
        pos = [
          Math.max(-28, Math.min(28, Math.round((base[0] + Math.cos(angle) * rad) * 100) / 100)),
          Math.max(-14, Math.min(18, Math.round((base[1] + elev + 1.2) * 100) / 100)),
          Math.max(-23, Math.min(23, Math.round((base[2] + Math.sin(angle) * rad) * 100) / 100))
        ];
      }

      var isFunc = !!FUNC_WORDS[w.toLowerCase()];
      tokens.push({
        index: idx,
        text: w,
        vec: emb.vec,
        starId: emb.exactStar && star ? star.id : null,
        nearestId: star ? star.id : null,
        cluster: star ? star.cluster : 'ai',
        color: star ? CLUSTER_MAP[star.cluster].color : '#8fe9ff',
        pos: pos,
        isEphemeral: isEphemeral,
        isFunc: isFunc
      });
    }

    var n = tokens.length;
    var HEAD_DEFS = [
      { id: 'h1', name: 'Head 01 语义核心', color: '#8fe9ff' },
      { id: 'h2', name: 'Head 02 时空坐标', color: '#ff9a54' },
      { id: 'h3', name: 'Head 03 动作关联', color: '#c59bff' },
      { id: 'h4', name: 'Head 04 隐喻共鸣', color: '#ff7eb6' }
    ];

    var matrices = { h1: [], h2: [], h3: [], h4: [], all: [] };

    for (var i = 0; i < n; i++) {
      var ti = tokens[i];
      var s1 = [], s2 = [], s3 = [], s4 = [];
      for (var j = 0; j < n; j++) {
        var tj = tokens[j];
        var selfPenalty = (i === j) ? -0.85 : 0;
        var funcPenalty = tj.isFunc ? -0.55 : 0;
        var sim = cosineSim(ti.vec, tj.vec);
        var distPos = Math.abs(i - j);

        // Head 01: Full semantic similarity
        s1.push(sim * 2.8 + selfPenalty + funcPenalty);

        // Head 02: Spatiotemporal dims [5:历史, 6:临沂, 7:京城, 11:自然]
        var stDot = ti.vec[5] * tj.vec[5] + ti.vec[6] * tj.vec[6] * 1.5 + ti.vec[7] * tj.vec[7] + ti.vec[11] * tj.vec[11] * 1.2;
        var stBoost = (tj.vec[6] > 0.35 || tj.vec[11] > 0.35 || tj.vec[5] > 0.35) ? 0.55 : 0;
        s2.push(stDot * 2.6 + stBoost + Math.max(0, 0.3 - distPos * 0.05) + selfPenalty + funcPenalty);

        // Head 03: Relational / syntactic directional links (action/tech -> object/entity)
        var relScore = (ti.vec[3] * tj.vec[4] + ti.vec[3] * tj.vec[11] + ti.vec[8] * tj.vec[3] + ti.vec[4] * tj.vec[9]) * 2.1;
        var dirBias = (j > i && distPos <= 4) ? 0.48 : (distPos === 1 ? 0.32 : 0);
        s3.push(relScore + sim * 0.8 + dirBias + selfPenalty + funcPenalty);

        // Head 04: Metaphor & cross-cluster poetic resonance [1, 4, 9, 10, 11]
        var emoDot = ti.vec[1] * tj.vec[1] + ti.vec[4] * tj.vec[4] * 1.3 + ti.vec[9] * tj.vec[9] * 1.3 + ti.vec[10] * tj.vec[10] + ti.vec[11] * tj.vec[11];
        var crossBonus = (ti.cluster !== tj.cluster && !tj.isFunc) ? 0.55 : 0;
        s4.push(emoDot * 2.4 + crossBonus + selfPenalty + funcPenalty);
      }

      var p1 = softmax(s1, 0.55);
      var p2 = softmax(s2, 0.55);
      var p3 = softmax(s3, 0.55);
      var p4 = softmax(s4, 0.55);
      var pAll = new Array(n);
      for (var k = 0; k < n; k++) pAll[k] = (p1[k] + p2[k] + p3[k] + p4[k]) * 0.25;

      matrices.h1.push(p1);
      matrices.h2.push(p2);
      matrices.h3.push(p3);
      matrices.h4.push(p4);
      matrices.all.push(pAll);
    }

    return {
      text: text,
      tokens: tokens,
      heads: HEAD_DEFS,
      matrices: matrices
    };
  }

  var AGI_EVOLUTION_STAGES = [
    {
      level: 'L1',
      title: '符号与语言感知 (LLM)',
      en: 'LINGUISTIC PERCEPTION',
      desc: '万亿词元在向量空间对齐语义坐标，AI 首次听懂人类诗歌、兵法与故土记忆。',
      color: '#8fe9ff',
      jarvisLine: 'L1 阶段已点亮：语言模型在 12 维语义流形中完成人类文明对齐。'
    },
    {
      level: 'L2',
      title: '深度慢思考推理 (Reasoner)',
      en: 'CHAIN-OF-THOUGHT REASONING',
      desc: '思维链在多头注意力网络中反复验证因果，涌现数学、逻辑与战略推导能力。',
      color: '#6ef3c5',
      jarvisLine: 'L2 阶段已就绪：深度推理引擎正在验证多步因果树。'
    },
    {
      level: 'L3',
      title: '自主工具智能体 (Agent)',
      en: 'AUTONOMOUS TOOL-USE AGENT',
      desc: '大模型长出感知与执行的双手，开始主动调用浏览器、代码、三维引擎创造真实交互。',
      color: '#c59bff',
      jarvisLine: 'L3 阶段激活：智能体已接管三维全息工作台与现实接口。'
    },
    {
      level: 'L4',
      title: '多智能体组织协同 (Swarm)',
      en: 'MULTI-AGENT SWARM ORCHESTRATION',
      desc: '架构师、造物师、推演官与领航员分工协作，复杂任务化作星海中的协同航迹。',
      color: '#ff9a54',
      jarvisLine: 'L4 阶段上线：四位一体多智能体蜂群正在星港同步协同。'
    },
    {
      level: 'L5',
      title: '具身元宇宙共生 (Metaverse AGI)',
      en: 'EMBODIED METAVERSE SYMBIOSIS',
      desc: '人类想象力与硅基智能在可步入的三维宇宙实时共创，万物皆可交互。',
      color: '#ffcc4d',
      jarvisLine: 'L5 奇点达成：欢迎进入人类与通用人工智能共生的全息元宇宙。'
    }
  ];

  var FORGE_RECIPES = [
    {
      key: 'maker_dome',
      label: '🚀 临沂大学创客穹顶',
      matchA: ['临沂大学', '青年', '学者', '工匠', '好奇心'],
      matchB: ['人工智能', '交互', '开源', '创造', '未来'],
      defaultPair: ['临沂大学', '人工智能'],
      title: '《WaytoAGI 临沂大学 · 元宇宙创客穹顶》',
      archetype: 'maker_dome',
      palette: ['#8fe9ff', '#ff9a54', '#6ef3c5'],
      law: '万物皆可交互 · 念头即刻具象化',
      agent: 'J.A.R.V.I.S. 创客协作者',
      desc: '全息几何穹顶之下，无数代码能量立方体与多智能体光束汇聚舞台，每一次交互都点亮新的星辰。'
    },
    {
      key: 'cyber_lanting',
      label: '🏯 赛博兰亭空间站',
      matchA: ['洗砚池', '王羲之', '书法', '兰亭集序', '书圣'],
      matchB: ['人工智能', '交互', '代码', '未来', '大模型', '水墨'],
      defaultPair: ['洗砚池', '人工智能'],
      title: '《赛博兰亭 · 悬浮曲水空间站》',
      archetype: 'cyber_lanting',
      palette: ['#00e5ff', '#ffaa44', '#7ef9ff'],
      law: '失重水墨流体 · 诗句化作全息飞舟',
      agent: '书圣笔意数字孪生体',
      desc: '千年洗砚池悬浮于近地轨道，曲水流觞化作发光数据河道，飞檐古亭与全息碑林共生。'
    },
    {
      key: 'quantum_fortress',
      label: '⚔️ 量子马陵道棋局',
      matchA: ['银雀山', '孙子兵法', '竹简', '兵圣', '谋略', '将军'],
      matchB: ['智能体', '算力', '算法', '大模型', '神经网络', '人工智能'],
      defaultPair: ['银雀山', '智能体'],
      title: '《量子马陵道 · AI 蜂群推演城》',
      archetype: 'quantum_fortress',
      palette: ['#ff9a54', '#00f0ff', '#ff4d6d'],
      law: '百万智能体实时博弈 · 不战而屈人之兵',
      agent: '孙武战略指挥官 AGI',
      desc: '汉代简牍化作环绕城邦的金色量子算力碑，红蓝无人机蜂群在立体峡谷中实时推演最优解。'
    },
    {
      key: 'neon_langya',
      label: '🏮 折叠琅琊 2077',
      matchA: ['临沂', '兰田夜市', '人间烟火', '沂河', '琅琊'],
      matchB: ['空间站', '星辰', '未来', '创造', '自由', '浪漫'],
      defaultPair: ['临沂', '空间站'],
      title: '《折叠琅琊 2077 · 浮空霓虹夜市》',
      archetype: 'neon_langya',
      palette: ['#ff7b39', '#00e5ff', '#ff3e8a'],
      law: '全息烟火折叠街巷 · 空天物流穿梭',
      agent: '琅琊城主导航 AI',
      desc: '沂河光带穿城而过，巨型全息摩天轮与赛博红灯笼悬浮星海，人间烟火与星际文明在此交汇。'
    },
    {
      key: 'dyson_agi',
      label: '☀️ 戴森球 AGI 奇点',
      matchA: ['星辰', '银河', '地球', '空间站', '引力', '光'],
      matchB: ['硅基生命', '人工智能', '大模型', '涌现', '算力'],
      defaultPair: ['星辰', '硅基生命'],
      title: '《戴森球 · 恒星级 AGI 奇点中枢》',
      archetype: 'dyson_agi',
      palette: ['#ffcc4d', '#8fe9ff', '#b48cff'],
      law: '恒星能量直供万亿参数推理',
      agent: '领航员级超级智能体',
      desc: '多层逆向旋转的戴森巨构包裹金色恒星内核，向全宇宙广播人类与硅基共生的文明信标。'
    },
    {
      key: 'healing_island',
      label: '🔥 星海治愈篝火岛',
      matchA: ['孤独', '焦虑', '记忆', '故乡', '旅人', '晚风'],
      matchB: ['温柔', '治愈', '陪伴', '共鸣', '热爱', '月光'],
      defaultPair: ['孤独', '陪伴'],
      title: '《星海篝火岛 · 元宇宙心灵庇护所》',
      archetype: 'healing_island',
      palette: ['#ff9e7d', '#6ef3c5', '#ffd166'],
      law: '情绪共鸣引力场 · 烦恼化作暖星',
      agent: '共情守护精灵 AI',
      desc: '漂浮于深空星云中的低多边形水晶浮岛，温暖跃动的粒子篝火与环绕飞行的守护光灵治愈旅人。'
    },
    {
      key: 'palace_cosmos',
      label: '👑 紫微星枢天阙',
      matchA: ['国王', '女王', '王子', '公主', '故宫', '北京'],
      matchB: ['星辰', '银河', '未来', '算法', '算力', '量子', '空间站'],
      defaultPair: ['女王', '星辰'],
      title: '《紫微星枢 · 全息云端天阙》',
      archetype: 'cyber_lanting',
      palette: ['#ffd166', '#c59bff', '#8fe9ff'],
      law: '星图坐标即秩序 · 古典建筑悬浮零重力层',
      agent: '天枢宫廷数字典仪官',
      desc: '朱檐玉阶升入云海星环之中，古典尊位美学与星际算力网络共同构成悬浮天阙。'
    },
    {
      key: 'symbiosis_tree',
      label: '🌱 硅碳共生生命树',
      matchA: ['种子', '生命', '地球', '万物', '山川'],
      matchB: ['人工智能', '开源', '智能体', '共鸣', '代码'],
      defaultPair: ['种子', '开源'],
      title: '《星港黎明 · 硅碳共生生态树》',
      archetype: 'healing_island',
      palette: ['#6ef3c5', '#8fe9ff', '#ff9a54'],
      law: '开源协议滋养数字森林 · 每次对话皆成新叶',
      agent: '生态园丁 AGI',
      desc: '一颗晶莹的能量种子在星港生长出连接地球与太空的生命绿洲，代码枝蔓与荧光森林并肩呼吸。'
    }
  ];

  function matchesList(id, arr) {
    for (var i = 0; i < arr.length; i++) if (arr[i] === id) return true;
    return false;
  }

  function synthesizeMetaverseWorld(idA, idB) {
    var cA = getConcept(idA) || CONCEPTS[0];
    var cB = getConcept(idB) || CONCEPTS[1];
    var matched = null;

    // Prioritize specific match first
    for (var i = 0; i < FORGE_RECIPES.length; i++) {
      var r = FORGE_RECIPES[i];
      if ((matchesList(cA.id, r.matchA) && matchesList(cB.id, r.matchB)) ||
          (matchesList(cB.id, r.matchA) && matchesList(cA.id, r.matchB))) {
        matched = r;
        break;
      }
    }

    var blended = new Array(12);
    for (var d = 0; d < 12; d++) blended[d] = (cA.vec[d] + cB.vec[d]) * 0.5;
    var normBlended = normalizeVec(blended);
    var bridgeList = nearestConcepts(normBlended, [cA.id, cB.id], 3);
    var bridge = bridgeList[0] ? bridgeList[0].concept : null;
    var bridgeScore = bridgeList[0] ? bridgeList[0].score : 0.88;

    if (matched) {
      return {
        key: matched.key,
        title: matched.title,
        archetype: matched.archetype,
        palette: matched.palette.slice(),
        law: matched.law,
        agent: matched.agent,
        desc: matched.desc,
        conceptA: cA,
        conceptB: cB,
        bridge: bridge,
        bridgeScore: bridgeScore,
        blendedVec: normBlended,
        isPreset: true,
        params: {
          ringCount: 3,
          droneCount: 16,
          seed: hashStr(cA.id + '+' + cB.id)
        }
      };
    }

    // Procedural synthesis for ANY pair of the 88 stars
    var arch = 'maker_dome';
    var law = '双星矢量共鸣 · 概念场自由具象';
    var agent = 'J.A.R.V.I.S. 元宇宙造物协作者';
    if (normBlended[8] > 0.34 || normBlended[0] > 0.36) {
      arch = 'quantum_fortress';
      law = '博弈与秩序场 · 智能蜂群护航城邦';
      agent = '战略推演官 AGI';
    } else if (normBlended[6] > 0.35 && normBlended[5] > 0.30) {
      arch = 'cyber_lanting';
      law = '文脉水波悬浮 · 古今时空叠加';
      agent = '琅琊数字孪生典藏官';
    } else if (normBlended[6] > 0.32) {
      arch = 'neon_langya';
      law = '烟火街巷折叠 · 霓虹空天走廊';
      agent = '城市空间导航 AI';
    } else if (normBlended[11] > 0.42 && normBlended[3] > 0.32) {
      arch = 'dyson_agi';
      law = '星系引力驱动 · 能量与信息等价流转';
      agent = '领航员超维观测 AI';
    } else if (normBlended[9] > 0.36 || normBlended[10] > 0.32) {
      arch = 'healing_island';
      law = '共情引力场 · 将心绪化为可触碰的微光';
      agent = '星海守护灵 AI';
    }

    var colA = CLUSTER_MAP[cA.cluster].color;
    var colB = CLUSTER_MAP[cB.cluster].color;
    var colBridge = bridge ? CLUSTER_MAP[bridge.cluster].color : '#ffcc4d';
    var h = hashStr(cA.id + '::' + cB.id);

    return {
      key: 'custom_' + cA.id + '_' + cB.id,
      title: '《' + cA.word + '·' + cB.word + ' 元宇宙共生域》',
      archetype: arch,
      palette: [colA, colB, colBridge],
      law: law,
      agent: agent,
      desc: '将「' + cA.word + '」与「' + cB.word + '」的 12 维语义基因注入造物核心，在「' + (bridge ? bridge.word : '交互') + '」引力奇点处凝结出独一无二的三维数字空间。',
      conceptA: cA,
      conceptB: cB,
      bridge: bridge,
      bridgeScore: bridgeScore,
      blendedVec: normBlended,
      isPreset: false,
      params: {
        ringCount: 2 + (h % 3),
        droneCount: 12 + (h % 10),
        seed: h
      }
    };
  }

  var SWARM_AGENTS = [
    { id: 'architect',  name: '架构师 Agent', role: '空间与语义骨架构建',   color: '#8fe9ff', icon: '🧠' },
    { id: 'creator',    name: '造物师 Agent', role: '三维场景与艺术具象化', color: '#ff7eb6', icon: '🎨' },
    { id: 'strategist', name: '推演官 Agent', role: '逻辑校验与因果推演',   color: '#ffb347', icon: '⚡' },
    { id: 'navigator',  name: '领航员 Agent', role: '齐鲁坐标与现实连接',   color: '#6ef3c5', icon: '🧭' }
  ];

  function planSwarmMission(text) {
    var attn = tokenizeAndEmbed(text);
    var tokens = attn.tokens;
    var nonFunc = [];
    for (var i = 0; i < tokens.length; i++) {
      if (!tokens[i].isFunc) nonFunc.push(tokens[i]);
    }
    var pool = nonFunc.length ? nonFunc : tokens;
    var assignments = [];
    if (pool.length) {
      for (var a = 0; a < SWARM_AGENTS.length; a++) {
        var agent = SWARM_AGENTS[a];
        var primary = pool[a % pool.length];
        var secondary = pool[(a + 1) % pool.length];
        assignments.push({
          agent: agent,
          primaryToken: primary,
          secondaryToken: secondary,
          statusText: agent.icon + ' ' + agent.name + ' 正在锚定「' + primary.text + '」并关联「' + secondary.text + '」'
        });
      }
    }
    return {
      text: text,
      attn: attn,
      assignments: assignments
    };
  }

  var API = {
    dims: DIMS,
    clusters: CLUSTERS,
    clusterMap: CLUSTER_MAP,
    linyiWords: LINYI_LANDMARKS,
    concepts: CONCEPTS,
    conceptMap: CONCEPT_MAP,
    VECTOR_PRESETS: VECTOR_PRESETS,
    SENTENCE_PRESETS: SENTENCE_PRESETS,
    AGI_EVOLUTION_STAGES: AGI_EVOLUTION_STAGES,
    FORGE_RECIPES: FORGE_RECIPES,
    SWARM_AGENTS: SWARM_AGENTS,
    normalizeVec: normalizeVec,
    cosineSim: cosineSim,
    getConcept: getConcept,
    nearestConcepts: nearestConcepts,
    computeVectorFormula: computeVectorFormula,
    tokenizeAndEmbed: tokenizeAndEmbed,
    synthesizeMetaverseWorld: synthesizeMetaverseWorld,
    planSwarmMission: planSwarmMission
  };

  if (typeof window !== 'undefined') {
    window.SEMANTIC_GALAXY = API;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
