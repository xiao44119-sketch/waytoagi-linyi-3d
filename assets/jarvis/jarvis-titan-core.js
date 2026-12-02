/* 贾维斯 V5.0 ·《实体机神 TITAN CORE》三维重工机械生命体引擎 (window.JarvisTitanCore)
 * 方案 C 双态融合：
 *   - 常规态 (JARVIS CYAN) : 哑光黑钛外骨骼 + 香槟钨金卡钳 + 冰青色高能电弧炉芯 + 10 叶片追踪虹膜
 *   - 觉醒态 (MOSS CRIMSON): 12 瓣装甲逆向翻开成捕食者阵列 + 快门收缩锁定为深空赤红/熔金 550W 量子主眼
 *
 * 五大真实实体机械层（全 PBR 金属反射 + Extrude 倒角装甲 + Lathe 车削镜筒 + 棘轮能量舱）：
 *   [0] 伺服光学主眼 (OPTICAL IRIS TURRET) —— 阻尼伺服跟随视线、微扫视、10 片物理快门缩放
 *   [1] 12 瓣黑钛外骨骼装甲 (TITANIUM EXOSKELETON) —— 悬停单瓣微弹起、轴向剥离、超频逆向张开
 *   [2] 24 叶钨钢散热涡轮与电弧炉芯 (ARC TURBINE CORE) —— 内部高对比等离子约束环与散热鳍片
 *   [3] 三轴重工齿轮星盘 (ASTROLABE GIMBALS) —— 实体齿槽、四向铜金卡钳、姿态切换高速咬合归位
 *   [4] 棘轮挂载环与 6 枚重金属记忆能量舱 (RATCHET POD CAROUSEL) —— 棘轮阻尼选舱 + 撞针式推入炉芯点火
 */
(function (root) {
  'use strict';

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  // 生成高对比度航天暗房金属反射环境贴图 (PMREM)，让黑钛与钨金呈现刀锋级高光
  function buildMetallicEnvironment(renderer, THREE) {
    if (!THREE.PMREMGenerator) return null;
    var pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    var envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x030509);

    function addStrip(colorHex, intensity, w, h, pos, look) {
      var m = new THREE.MeshBasicMaterial({
        color: new THREE.Color(colorHex).multiplyScalar(intensity)
      });
      var p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      p.position.set(pos[0], pos[1], pos[2]);
      p.lookAt(look[0], look[1], look[2]);
      envScene.add(p);
    }

    // 顶部主冷白柔光箱（打出利落的金属倒角顶光）
    addStrip(0xeaf6ff, 5.5, 26, 6, [0, 18, 6], [0, 0, 0]);
    // 左侧冰青轮廓硬光条
    addStrip(0x00d8ff, 4.8, 5, 24, [-19, 4, 8], [0, 0, 0]);
    // 右侧香槟暖金轮廓硬光条
    addStrip(0xff9d42, 4.2, 5, 22, [19, 3, 6], [0, 0, 0]);
    // 背部深海蓝反光板
    addStrip(0x285680, 2.4, 30, 14, [0, -14, -12], [0, 0, 0]);
    // 正前方微弱补光条（让正面光学玻璃有通透高光点）
    addStrip(0xffffff, 6.5, 2.2, 2.2, [-4.5, 5.5, 20], [0, 0, 0]);

    var rt = pmrem.fromScene(envScene, 0.032);
    pmrem.dispose();
    return rt.texture;
  }

  function createTitanCore(opts) {
    var THREE = root.THREE;
    var scene = opts.scene;
    var renderer = opts.renderer;
    var projects = (opts.projects && opts.projects.length) ? opts.projects : [];

    var envTex = buildMetallicEnvironment(renderer, THREE);
    if (envTex) scene.environment = envTex;

    var rootGroup = new THREE.Group();
    rootGroup.position.set(0, 0.35, 0);
    scene.add(rootGroup);

    // ===== PBR 重工业材质库 =====
    var matDarkTitanium = new THREE.MeshPhysicalMaterial({
      color: 0x1d2736,
      metalness: 0.90,
      roughness: 0.26,
      clearcoat: 0.42,
      clearcoatRoughness: 0.20,
      envMapIntensity: 1.85
    });

    var matObsidian = new THREE.MeshStandardMaterial({
      color: 0x121824,
      metalness: 0.88,
      roughness: 0.31,
      envMapIntensity: 1.55
    });

    var matTungstenSteel = new THREE.MeshStandardMaterial({
      color: 0x2c3748,
      metalness: 0.95,
      roughness: 0.19,
      envMapIntensity: 1.85
    });

    var matChampagneBrass = new THREE.MeshStandardMaterial({
      color: 0xd49642,
      metalness: 0.96,
      roughness: 0.17,
      envMapIntensity: 1.9
    });

    var matShutterBlade = new THREE.MeshStandardMaterial({
      color: 0x18202c,
      metalness: 0.94,
      roughness: 0.21,
      envMapIntensity: 1.75
    });

    var matLensGlass = new THREE.MeshPhysicalMaterial({
      color: 0x050b14,
      metalness: 0.08,
      roughness: 0.04,
      transparent: true,
      opacity: 0.62,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      envMapIntensity: 2.6
    });

    // 动态受控等离子发光材质（高对比锐利灯带，绝不泛白糊屏）
    var matCorePlasma = new THREE.MeshStandardMaterial({
      color: 0x9ef6ff,
      emissive: 0x00d8ff,
      emissiveIntensity: 2.35,
      roughness: 0.15,
      metalness: 0.1
    });

    var matPupilRetina = new THREE.MeshStandardMaterial({
      color: 0xdffcff,
      emissive: 0x00e5ff,
      emissiveIntensity: 2.8,
      roughness: 0.1,
      metalness: 0.05
    });

    var matVeinGlow = new THREE.MeshStandardMaterial({
      color: 0x7ceeff,
      emissive: 0x00b8ff,
      emissiveIntensity: 1.85,
      roughness: 0.2,
      metalness: 0.2
    });

    var corePointLight = new THREE.PointLight(0x00d8ff, 3.2, 28, 1.6);
    corePointLight.position.set(0, 0, 2.4);
    rootGroup.add(corePointLight);

    var rimBackLight = new THREE.PointLight(0x3a88ff, 2.4, 24, 1.5);
    rimBackLight.position.set(0, 3.5, -6.5);
    rootGroup.add(rimBackLight);

    // 交互拾取集合
    var interactiveMeshes = [];
    function tagPart(mesh, partType, partIndex, label, detail) {
      mesh.userData.titanPart = {
        type: partType,
        index: partIndex,
        label: label,
        detail: detail
      };
      interactiveMeshes.push(mesh);
    }

    // =========================================================================
    // [LAYER 0] 中央伺服光学主眼 (MOSS × 贾维斯 车削镜筒 + 10叶片物理光圈 + 折射透镜)
    // =========================================================================
    var turretGimbal = new THREE.Group();
    rootGroup.add(turretGimbal);

    var opticalAssembly = new THREE.Group();
    turretGimbal.add(opticalAssembly);

    // Lathe 车削阶梯式重金属镜筒
    var lathePts = [
      new THREE.Vector2(1.42, -0.85),
      new THREE.Vector2(2.38, -0.85),
      new THREE.Vector2(2.55, -0.35),
      new THREE.Vector2(2.55, 0.42),
      new THREE.Vector2(2.26, 0.72),
      new THREE.Vector2(1.98, 0.72),
      new THREE.Vector2(1.86, 0.52),
      new THREE.Vector2(1.86, -0.45),
      new THREE.Vector2(1.42, -0.65)
    ];
    var barrelGeo = new THREE.LatheGeometry(lathePts, 48);
    barrelGeo.rotateX(Math.PI / 2);
    var barrelMesh = new THREE.Mesh(barrelGeo, matDarkTitanium);
    opticalAssembly.add(barrelMesh);
    tagPart(barrelMesh, 'optic', 0, '01 伺服量子光学镜筒 · MOSS/JARVIS EYE', '双轴阻尼伺服追踪凝视 · 车削黑钛镜身与多层消光螺纹');

    // 香槟金滚花对焦环（带 32 颗精密凸齿）
    var focusRingGroup = new THREE.Group();
    focusRingGroup.position.z = 0.54;
    var focusBase = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.075, 16, 64), matChampagneBrass);
    focusRingGroup.add(focusBase);
    var knurlGeo = new THREE.BoxGeometry(0.07, 0.14, 0.18);
    for (var ki = 0; ki < 32; ki++) {
      var ka = (ki / 32) * Math.PI * 2;
      var kn = new THREE.Mesh(knurlGeo, ki % 4 === 0 ? matChampagneBrass : matTungstenSteel);
      kn.position.set(Math.cos(ka) * 2.18, Math.sin(ka) * 2.18, 0);
      kn.rotation.z = ka;
      focusRingGroup.add(kn);
    }
    opticalAssembly.add(focusRingGroup);

    // 眼底深渊反应腔 + 核心视网膜瞳孔
    var eyeBackPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.78, 0.2, 40), matObsidian);
    eyeBackPlate.rotation.x = Math.PI / 2;
    eyeBackPlate.position.z = -0.52;
    opticalAssembly.add(eyeBackPlate);

    var pupilDisc = new THREE.Mesh(new THREE.SphereGeometry(0.76, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), matPupilRetina);
    pupilDisc.rotation.x = Math.PI / 2;
    pupilDisc.position.z = -0.36;
    opticalAssembly.add(pupilDisc);
    tagPart(pupilDisc, 'optic', 0, '01 量子视网膜瞳孔 · QUANTUM RETINA', '随语音、思考与警戒态实时收缩扩张的核心感光核');

    var pupilRingInner = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.045, 14, 56), matCorePlasma);
    pupilRingInner.position.z = -0.05;
    opticalAssembly.add(pupilRingInner);

    var pupilRingOuter = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.03, 12, 56), matChampagneBrass);
    pupilRingOuter.position.z = 0.06;
    opticalAssembly.add(pupilRingOuter);

    // 10 片实体倒角机械快门叶片 (Articulated Iris Shutter Blades)
    var irisBlades = [];
    var bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.lineTo(1.18, -0.14);
    bladeShape.lineTo(1.36, 0.34);
    bladeShape.lineTo(0.28, 0.48);
    bladeShape.closePath();
    var bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 2
    });

    var BLADE_COUNT = 10;
    for (var bi = 0; bi < BLADE_COUNT; bi++) {
      var ba = (bi / BLADE_COUNT) * Math.PI * 2;
      var pivot = new THREE.Group();
      pivot.position.set(Math.cos(ba) * 1.66, Math.sin(ba) * 1.66, 0.16 + (bi % 2) * 0.018);
      pivot.rotation.z = ba + Math.PI * 0.72;
      var bladeMesh = new THREE.Mesh(bladeGeo, bi % 2 === 0 ? matShutterBlade : matTungstenSteel);
      pivot.add(bladeMesh);
      opticalAssembly.add(pivot);
      irisBlades.push({ pivot: pivot, baseAngle: ba + Math.PI * 0.72 });
      tagPart(bladeMesh, 'optic', bi, '01 十叶片钛金机械快门 · IRIS SHUTTER', '物理铰链联动光圈叶片，控制核心能量通量与视觉聚焦');
    }

    // 外层微凸深色高折射蓝宝石物镜玻璃
    var frontGlass = new THREE.Mesh(
      new THREE.SphereGeometry(1.88, 40, 24, 0, Math.PI * 2, 0, 0.48),
      matLensGlass
    );
    frontGlass.rotation.x = Math.PI / 2;
    frontGlass.position.z = -1.08;
    frontGlass.scale.set(1, 1, 0.95);
    opticalAssembly.add(frontGlass);

    // =========================================================================
    // [LAYER 1] 24 叶钨钢散热涡轮与高能电弧炉芯 (ARC TURBINE CORE)
    // =========================================================================
    var turbineGroup = new THREE.Group();
    rootGroup.add(turbineGroup);

    var coreShell = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.15, 1.55, 36, 1, true), matObsidian);
    coreShell.rotation.x = Math.PI / 2;
    coreShell.position.z = -0.35;
    turbineGroup.add(coreShell);

    // 高能等离子电弧环（深嵌在钨钢散热片内部，明暗对比强烈）
    var plasmaTorus = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.16, 20, 72), matCorePlasma);
    plasmaTorus.position.z = -0.15;
    turbineGroup.add(plasmaTorus);

    var finRotor = new THREE.Group();
    turbineGroup.add(finRotor);
    var finGeo = new THREE.BoxGeometry(0.11, 0.72, 1.48);
    var FIN_COUNT = 24;
    for (var fi = 0; fi < FIN_COUNT; fi++) {
      var fa = (fi / FIN_COUNT) * Math.PI * 2;
      var fin = new THREE.Mesh(finGeo, fi % 3 === 0 ? matChampagneBrass : matTungstenSteel);
      fin.position.set(Math.cos(fa) * 2.92, Math.sin(fa) * 2.92, -0.18);
      fin.rotation.z = fa + 0.22;
      finRotor.add(fin);
      tagPart(fin, 'turbine', fi, '02 二十四叶钨钢电弧涡轮 · ARC TURBINE', '高密度等离子磁场约束环与径向钨铜散热鳍片组');
    }

    // =========================================================================
    // [LAYER 2] 12 瓣重装黑钛磁悬浮外骨骼装甲 (12 ARTICULATED ARMOR PETALS)
    // =========================================================================
    var armorGroup = new THREE.Group();
    rootGroup.add(armorGroup);

    // 倒角梯形机甲盾片截面
    var shieldShape = new THREE.Shape();
    shieldShape.moveTo(-0.56, 0.0);
    shieldShape.lineTo(0.56, 0.0);
    shieldShape.lineTo(0.92, 1.85);
    shieldShape.lineTo(0.48, 2.38);
    shieldShape.lineTo(-0.48, 2.38);
    shieldShape.lineTo(-0.92, 1.85);
    shieldShape.closePath();

    var shieldGeo = new THREE.ExtrudeGeometry(shieldShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.065,
      bevelSize: 0.055,
      bevelSegments: 3
    });
    shieldGeo.center();

    var armorPetals = [];
    var PETAL_COUNT = 12;
    var pistonGeo = new THREE.CylinderGeometry(0.065, 0.085, 1.45, 10);
    var slitGeo = new THREE.BoxGeometry(0.62, 0.075, 0.08);
    var clampBlockGeo = new THREE.BoxGeometry(0.32, 0.42, 0.46);

    for (var pi = 0; pi < PETAL_COUNT; pi++) {
      var pa = (pi / PETAL_COUNT) * Math.PI * 2;
      var anchor = new THREE.Group();
      anchor.rotation.z = pa;
      armorGroup.add(anchor);

      var carrier = new THREE.Group();
      carrier.position.set(0, 3.82, 0.28);
      carrier.rotation.x = -0.34;
      anchor.add(carrier);

      var plate = new THREE.Mesh(shieldGeo, pi % 2 === 0 ? matDarkTitanium : matObsidian);
      carrier.add(plate);

      // 装甲表面战术钨钢脊梁筋、压块与受控导光窄缝
      var spineRib = new THREE.Mesh(new THREE.BoxGeometry(0.20, 1.72, 0.42), matTungstenSteel);
      spineRib.position.set(0, 0.12, 0.08);
      carrier.add(spineRib);

      var clampMesh = new THREE.Mesh(clampBlockGeo, pi % 3 === 0 ? matChampagneBrass : matTungstenSteel);
      clampMesh.position.set(0, -0.78, 0.18);
      carrier.add(clampMesh);

      var slitMesh = new THREE.Mesh(slitGeo, matVeinGlow);
      slitMesh.position.set(0, 0.72, 0.24);
      carrier.add(slitMesh);

      // 背部液压推杆活塞
      var piston = new THREE.Mesh(pistonGeo, matChampagneBrass);
      piston.position.set(0, -0.55, -0.55);
      piston.rotation.x = 0.52;
      carrier.add(piston);

      var petalObj = {
        index: pi,
        angle: pa,
        anchor: anchor,
        carrier: carrier,
        plate: plate,
        hoverAmt: 0,
        curRadial: 3.82,
        curZ: 0.28,
        curTiltX: -0.34
      };
      armorPetals.push(petalObj);

      var pLabel = '03 重装黑钛外骨骼装甲 #' + (pi < 9 ? '0' + (pi + 1) : (pi + 1));
      tagPart(plate, 'armor', pi, pLabel, '磁悬浮液压铰链装甲瓣 · 悬停可单独电磁弹起，超频态逆向翻开 52°');
      tagPart(clampMesh, 'armor', pi, pLabel, '钨铜高强锁止卡扣与导轨滑块');
    }

    // =========================================================================
    // [LAYER 3] 三轴重工齿轮咬合星盘 (HEAVY ASTROLABE GIMBALS)
    // =========================================================================
    var gimbalGroup = new THREE.Group();
    rootGroup.add(gimbalGroup);

    function buildMachinedRing(radius, tube, toothCount, matMain, matAccent, partTitle) {
      var g = new THREE.Group();
      var ringMesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 18, 96), matMain);
      g.add(ringMesh);
      tagPart(ringMesh, 'gimbal', 0, partTitle, '三轴陀螺稳定环与电磁定位卡钳');

      var tGeo = new THREE.BoxGeometry(tube * 1.4, tube * 2.8, tube * 2.2);
      for (var i = 0; i < toothCount; i++) {
        var a = (i / toothCount) * Math.PI * 2;
        var isCardinal = (i % (toothCount / 4) === 0);
        var tooth = new THREE.Mesh(tGeo, isCardinal ? matAccent : matTungstenSteel);
        var rOff = radius + (isCardinal ? tube * 1.35 : -tube * 1.15);
        tooth.position.set(Math.cos(a) * rOff, Math.sin(a) * rOff, 0);
        tooth.rotation.z = a;
        if (isCardinal) tooth.scale.set(2.4, 2.2, 2.6);
        g.add(tooth);
      }
      return g;
    }

    var gimbalInner = buildMachinedRing(5.35, 0.14, 36, matTungstenSteel, matChampagneBrass, '04 内环重工刻度陀螺仪 · INNER GIMBAL');
    var gimbalMid = buildMachinedRing(6.15, 0.16, 48, matDarkTitanium, matChampagneBrass, '04 中环双轴咬合星盘 · MID ASTROLABE');
    var gimbalOuter = buildMachinedRing(6.95, 0.12, 60, matObsidian, matChampagneBrass, '04 外环磁暴偏航导轨 · OUTER YAW TRACK');
    gimbalInner.rotation.set(0.38, -0.24, 0);
    gimbalMid.rotation.set(-0.52, 0.42, 0.2);
    gimbalOuter.rotation.set(0.18, 0.12, -0.3);
    gimbalGroup.add(gimbalInner, gimbalMid, gimbalOuter);

    // =========================================================================
    // [LAYER 4] 背部磁暴推进尾喷阵列 (REAR THRUSTER CHASSIS — 解构态清晰可见)
    // =========================================================================
    var rearChassisGroup = new THREE.Group();
    rearChassisGroup.position.z = -1.85;
    rootGroup.add(rearChassisGroup);

    var spineHub = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 1.95, 1.8, 12), matDarkTitanium);
    spineHub.rotation.x = Math.PI / 2;
    rearChassisGroup.add(spineHub);
    tagPart(spineHub, 'chassis', 0, '05 背部量子算力脊柱与散热阵列 · REAR SPINE', '重型六棱散热脊柱与辅助姿态喷口总成');

    for (var ri = 0; ri < 6; ri++) {
      var ra = (ri / 6) * Math.PI * 2 + Math.PI / 6;
      var strut = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.2, 0.48), matTungstenSteel);
      strut.position.set(Math.cos(ra) * 2.5, Math.sin(ra) * 2.5, -0.35);
      strut.rotation.z = ra;
      rearChassisGroup.add(strut);
    }

    // =========================================================================
    // [LAYER 5] 外圈棘轮机械转盘 + 6 枚重金属「记忆能量舱」(RATCHET POD CAROUSEL)
    // =========================================================================
    var carouselWrapper = new THREE.Group();
    carouselWrapper.rotation.x = 0.22; // 微倾仰角，富有立体纵深
    rootGroup.add(carouselWrapper);

    var ratchetRing = new THREE.Group();
    carouselWrapper.add(ratchetRing);

    var CAROUSEL_R = 8.85;
    var trackTorus = new THREE.Mesh(new THREE.TorusGeometry(CAROUSEL_R, 0.095, 14, 120), matTungstenSteel);
    trackTorus.rotation.x = Math.PI / 2;
    ratchetRing.add(trackTorus);

    // 72 颗精密棘轮卡齿
    var rToothGeo = new THREE.BoxGeometry(0.08, 0.14, 0.22);
    for (var rti = 0; rti < 72; rti++) {
      var rta = (rti / 72) * Math.PI * 2;
      var rtMesh = new THREE.Mesh(rToothGeo, rti % 6 === 0 ? matChampagneBrass : matDarkTitanium);
      rtMesh.position.set(Math.cos(rta) * (CAROUSEL_R - 0.18), 0, Math.sin(rta) * (CAROUSEL_R - 0.18));
      rtMesh.rotation.y = -rta;
      ratchetRing.add(rtMesh);
    }

    // 正前方固定装填准星卡座 (Docking Caliper Gate at +Z)
    var dockGate = new THREE.Group();
    dockGate.position.set(0, 0, CAROUSEL_R);
    var jawL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.55, 0.65), matChampagneBrass);
    jawL.position.x = -1.15;
    var jawR = jawL.clone();
    jawR.position.x = 1.15;
    dockGate.add(jawL, jawR);
    carouselWrapper.add(dockGate);

    function makePodBadgeSprite(codeText, titleText, hexStr) {
      var c = document.createElement('canvas');
      c.width = 360; c.height = 84;
      var x = c.getContext('2d');
      x.clearRect(0, 0, 360, 84);
      // 45° 斜切战术底板
      x.beginPath();
      x.moveTo(18, 8); x.lineTo(348, 8); x.lineTo(348, 58); x.lineTo(330, 76); x.lineTo(8, 76); x.lineTo(8, 18);
      x.closePath();
      x.fillStyle = 'rgba(6, 11, 18, 0.88)';
      x.fill();
      x.strokeStyle = hexStr;
      x.lineWidth = 2.5;
      x.stroke();

      x.fillStyle = hexStr;
      x.font = '700 16px "Space Mono", monospace';
      x.fillText(codeText + ' // READY', 24, 31);
      x.fillStyle = '#f2fbff';
      x.font = '700 24px "Space Grotesk", "PingFang SC", sans-serif';
      x.fillText(titleText, 24, 60);

      var tex = new THREE.CanvasTexture(c);
      if (tex.colorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tex, transparent: true, opacity: 0.0, depthWrite: false, depthTest: false
      }));
      sp.scale.set(3.5, 0.82, 1);
      sp.position.set(0, 1.58, 0);
      return sp;
    }

    var podCapsules = [];
    var podCapGeo = new THREE.CylinderGeometry(0.62, 0.56, 0.36, 8);
    var podCoreGeo = new THREE.CylinderGeometry(0.44, 0.44, 1.38, 16);
    var podCageRibGeo = new THREE.BoxGeometry(0.10, 1.52, 0.14);

    projects.forEach(function (proj, idx) {
      // 第 0 枚默认处于 +Z 正前方 (angle = 0 -> x = sin(0)*R, z = cos(0)*R)
      var slotAngle = (idx / projects.length) * Math.PI * 2;
      var slotAnchor = new THREE.Group();
      slotAnchor.rotation.y = slotAngle;
      ratchetRing.add(slotAnchor);

      // 机械悬臂连杆
      var armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 1.6), matObsidian);
      armMesh.position.set(0, -0.35, CAROUSEL_R - 0.85);
      slotAnchor.add(armMesh);

      var podHolder = new THREE.Group();
      podHolder.position.set(0, 0, CAROUSEL_R);
      slotAnchor.add(podHolder);

      // 重金属上下端盖 + 三根防爆护肋 + 内部高纯能量晶体柱
      var podColor = new THREE.Color(proj.color || '#00e5ff');
      var podCrystalMat = new THREE.MeshStandardMaterial({
        color: podColor,
        emissive: podColor,
        emissiveIntensity: 1.55,
        roughness: 0.16,
        metalness: 0.2
      });

      var capTop = new THREE.Mesh(podCapGeo, matDarkTitanium);
      capTop.position.y = 0.78;
      var capBot = new THREE.Mesh(podCapGeo, matDarkTitanium);
      capBot.rotation.x = Math.PI;
      capBot.position.y = -0.78;
      var crystal = new THREE.Mesh(podCoreGeo, podCrystalMat);
      var glassSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 1.36, 16, 1, true), matLensGlass);
      podHolder.add(capTop, capBot, crystal, glassSleeve);

      for (var rbi = 0; rbi < 3; rbi++) {
        var rba = (rbi / 3) * Math.PI * 2;
        var rib = new THREE.Mesh(podCageRibGeo, rbi === 0 ? matChampagneBrass : matTungstenSteel);
        rib.position.set(Math.cos(rba) * 0.56, 0, Math.sin(rba) * 0.56);
        rib.rotation.y = -rba;
        podHolder.add(rib);
      }

      var hitBox = new THREE.Mesh(
        new THREE.CylinderGeometry(1.08, 1.08, 2.3, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitBox.userData.podIndex = idx;
      podHolder.add(hitBox);
      interactiveMeshes.push(hitBox);

      var badgeSprite = makePodBadgeSprite(proj.code || ('POD-0' + (idx + 1)), proj.name, proj.color || '#00e5ff');
      podHolder.add(badgeSprite);

      podCapsules.push({
        index: idx,
        proj: proj,
        slotAngle: slotAngle,
        holder: podHolder,
        crystalMat: podCrystalMat,
        badge: badgeSprite,
        dockProgress: 0 // 0: 在外圈棘轮轨, 1: 撞针式推入核心插槽!
      });
    });

    // =========================================================================
    // 状态机与物理弹簧驱动参数
    // =========================================================================
    var state = {
      posture: 'sentinel',      // 'sentinel' | 'anatomy' | 'dock' | 'overdrive'
      overdrive: false,         // MOSS 550W 赤红/熔金觉醒态
      explodeTarget: 0,         // 0..1 解构剥离度
      explodeCurrent: 0,
      apertureTarget: 0.55,     // 0(全闭) .. 1(全开)
      apertureCurrent: 0.55,
      gazeTargetX: 0,           // -1..1 光标/手掌水平视线
      gazeTargetY: 0,           // -1..1 光标/手掌垂直视线
      gazeYaw: 0,
      gazePitch: 0,
      saccadeX: 0,
      saccadeY: 0,
      nextSaccadeAt: 1.8,
      hoveredPetalIdx: -1,
      hoveredPodIdx: -1,
      activePodIdx: 0,
      dockedPodIdx: -1,
      carouselTargetRotY: 0,
      carouselCurrentRotY: 0,
      gimbalSnapBoost: 0,
      portalGateActive: false,  // 当装填临沂空间舱时，三轴陀螺环对齐成正前星门
      speakingEnergy: 0
    };

    var PALETTES = {
      jarvis: {
        plasma: 0x00d8ff,
        plasmaBase: 0x9ef6ff,
        retina: 0x00e5ff,
        vein: 0x00b8ff,
        light: 0x00d8ff,
        rim: 0x3a88ff
      },
      moss: {
        plasma: 0xff1e38,
        plasmaBase: 0xff9aa6,
        retina: 0xff1a30,
        vein: 0xff8c24,
        light: 0xff2638,
        rim: 0xff7b1c
      }
    };

    function applyColorTheme(customHex) {
      if (state.overdrive) {
        matCorePlasma.color.setHex(PALETTES.moss.plasmaBase);
        matCorePlasma.emissive.setHex(PALETTES.moss.plasma);
        matCorePlasma.emissiveIntensity = 3.1;
        matPupilRetina.emissive.setHex(PALETTES.moss.retina);
        matPupilRetina.emissiveIntensity = 3.6;
        matVeinGlow.emissive.setHex(PALETTES.moss.vein);
        matVeinGlow.emissiveIntensity = 1.45;
        corePointLight.color.setHex(PALETTES.moss.light);
        corePointLight.intensity = 4.6;
        rimBackLight.color.setHex(PALETTES.moss.rim);
        return;
      }
      if (customHex) {
        var c = new THREE.Color(customHex);
        matCorePlasma.color.copy(c).lerp(new THREE.Color(0xffffff), 0.45);
        matCorePlasma.emissive.copy(c);
        matCorePlasma.emissiveIntensity = 2.55;
        matPupilRetina.emissive.copy(c);
        matPupilRetina.emissiveIntensity = 3.0;
        matVeinGlow.emissive.copy(c);
        corePointLight.color.copy(c);
        corePointLight.intensity = 3.8;
        return;
      }
      matCorePlasma.color.setHex(PALETTES.jarvis.plasmaBase);
      matCorePlasma.emissive.setHex(PALETTES.jarvis.plasma);
      matCorePlasma.emissiveIntensity = 2.35;
      matPupilRetina.emissive.setHex(PALETTES.jarvis.retina);
      matPupilRetina.emissiveIntensity = 2.8;
      matVeinGlow.emissive.setHex(PALETTES.jarvis.vein);
      matVeinGlow.emissiveIntensity = 1.85;
      corePointLight.color.setHex(PALETTES.jarvis.light);
      corePointLight.intensity = 3.2;
      rimBackLight.color.setHex(PALETTES.jarvis.rim);
    }

    function setPosture(postureName) {
      state.posture = postureName;
      state.gimbalSnapBoost = 1.0;

      if (postureName === 'sentinel') {
        state.overdrive = false;
        state.dockedPodIdx = -1;
        state.portalGateActive = false;
        state.explodeTarget = 0;
        state.apertureTarget = 0.56;
        applyColorTheme(null);
      } else if (postureName === 'anatomy') {
        state.overdrive = false;
        state.dockedPodIdx = -1;
        state.portalGateActive = false;
        if (state.explodeTarget < 0.25) state.explodeTarget = 0.82;
        state.apertureTarget = 0.74;
        applyColorTheme(null);
      } else if (postureName === 'dock') {
        state.overdrive = false;
        state.explodeTarget = 0.16;
        state.apertureTarget = 0.68;
        rotateToPod(state.activePodIdx);
        applyColorTheme(null);
      } else if (postureName === 'overdrive') {
        state.overdrive = true;
        state.dockedPodIdx = -1;
        state.portalGateActive = false;
        state.explodeTarget = 0.28;
        state.apertureTarget = 0.22; // MOSS 标志性冷酷收缩瞳孔！
        applyColorTheme(null);
      }
    }

    function setExplodeTarget(val) {
      state.explodeTarget = clamp(val, 0, 1);
      if (state.explodeTarget > 0.22 && state.posture === 'sentinel') {
        state.posture = 'anatomy';
      }
    }

    function rotateCarouselByStep(stepDelta) {
      var n = podCapsules.length || 6;
      state.activePodIdx = ((state.activePodIdx + stepDelta) % n + n) % n;
      state.dockedPodIdx = -1;
      state.portalGateActive = false;
      rotateToPod(state.activePodIdx);
      return podCapsules[state.activePodIdx] ? podCapsules[state.activePodIdx].proj : null;
    }

    function rotateToPod(podIdx) {
      var n = podCapsules.length || 6;
      state.activePodIdx = ((podIdx % n) + n) % n;
      var targetAngle = -(state.activePodIdx / n) * Math.PI * 2;
      // 取最短旋转角路径，保证棘轮顺滑就近转动
      var diff = targetAngle - state.carouselTargetRotY;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      state.carouselTargetRotY += diff;
    }

    function slamDockPod(podIdx) {
      var n = podCapsules.length;
      if (!n) return null;
      var idx = (podIdx !== undefined && podIdx !== null) ? podIdx : state.activePodIdx;
      idx = ((idx % n) + n) % n;
      if (state.posture !== 'dock') state.posture = 'dock';
      state.overdrive = false;
      rotateToPod(idx);
      state.dockedPodIdx = idx;
      state.gimbalSnapBoost = 1.35;
      state.apertureTarget = 0.88;
      var proj = podCapsules[idx].proj;
      state.portalGateActive = !!proj.isPortalPod;
      applyColorTheme(proj.color);
      return proj;
    }

    function undockPod() {
      state.dockedPodIdx = -1;
      state.portalGateActive = false;
      applyColorTheme(null);
    }

    function setPointerGaze(nx, ny) {
      state.gazeTargetX = clamp(nx, -1, 1);
      state.gazeTargetY = clamp(ny, -1, 1);
    }

    function setHoverFromIntersection(hitObj) {
      state.hoveredPetalIdx = -1;
      state.hoveredPodIdx = -1;
      if (!hitObj) return null;
      if (hitObj.userData.podIndex !== undefined) {
        state.hoveredPodIdx = hitObj.userData.podIndex;
        return { kind: 'pod', index: hitObj.userData.podIndex, proj: podCapsules[hitObj.userData.podIndex].proj };
      }
      if (hitObj.userData.titanPart) {
        var tp = hitObj.userData.titanPart;
        if (tp.type === 'armor') state.hoveredPetalIdx = tp.index;
        return { kind: 'part', part: tp };
      }
      return null;
    }

    function pulseAperture(speakLevel) {
      state.speakingEnergy = clamp(speakLevel, 0, 1);
    }

    // ===== 60fps 物理与运动学主更新 =====
    function update(dt, elapsed) {
      var kFast = Math.min(1, dt * 9.5);
      var kSpring = Math.min(1, dt * 6.8);

      state.explodeCurrent = lerp(state.explodeCurrent, state.explodeTarget, kSpring);
      state.gimbalSnapBoost = Math.max(0, state.gimbalSnapBoost - dt * 1.45);

      // 1. 伺服视线追踪 + 拟真微扫视 (Micro-saccades)
      if (elapsed > state.nextSaccadeAt) {
        state.nextSaccadeAt = elapsed + 2.1 + Math.random() * 2.4;
        state.saccadeX = (Math.random() - 0.5) * 0.07;
        state.saccadeY = (Math.random() - 0.5) * 0.05;
        focusRingGroup.rotation.z += (Math.random() - 0.5) * 0.45;
      } else {
        state.saccadeX = lerp(state.saccadeX, 0, dt * 3.2);
        state.saccadeY = lerp(state.saccadeY, 0, dt * 3.2);
      }

      var wantYaw = state.gazeTargetX * 0.44 + state.saccadeX;
      var wantPitch = -state.gazeTargetY * 0.34 + state.saccadeY;
      state.gazeYaw = lerp(state.gazeYaw, wantYaw, Math.min(1, dt * 7.2));
      state.gazePitch = lerp(state.gazePitch, wantPitch, Math.min(1, dt * 7.2));
      turretGimbal.rotation.y = state.gazeYaw;
      turretGimbal.rotation.x = state.gazePitch;

      // 2. 10 叶片机械光圈开合 + 对焦环联动
      var speakMod = state.speakingEnergy > 0.02
        ? (Math.sin(elapsed * 22) * 0.14 + Math.cos(elapsed * 13) * 0.08) * state.speakingEnergy
        : Math.sin(elapsed * 1.8) * 0.03;
      state.apertureCurrent = lerp(state.apertureCurrent, clamp(state.apertureTarget + speakMod, 0.12, 0.96), kFast);
      state.speakingEnergy = Math.max(0, state.speakingEnergy - dt * 1.8);

      for (var bi = 0; bi < irisBlades.length; bi++) {
        var b = irisBlades[bi];
        // apertureCurrent 越小，叶片向中心旋入闭合；越大，向外旋出张开
        b.pivot.rotation.z = b.baseAngle + (1 - state.apertureCurrent) * 0.62;
      }
      var pupilScale = 0.62 + state.apertureCurrent * 0.52;
      pupilDisc.scale.setScalar(pupilScale);
      focusRingGroup.rotation.z = lerp(focusRingGroup.rotation.z, (state.apertureCurrent - 0.5) * 1.2, dt * 5);

      // 3. 五层机械轴向解构位移 (Anatomy Explosion)
      var ex = state.explodeCurrent;
      opticalAssembly.position.z = ex * 3.35;
      turbineGroup.position.z = ex * 0.85;
      gimbalGroup.position.z = -ex * 1.65;
      rearChassisGroup.position.z = -1.85 - ex * 3.4;

      // 4. 12 瓣重装钛合金外骨骼运动学（待机呼吸 / 单瓣悬停微弹 / 装填张颌 / MOSS 52°逆向怒张）
      var breath = Math.sin(elapsed * 1.65) * 0.06;
      for (var pi = 0; pi < armorPetals.length; pi++) {
        var pt = armorPetals[pi];
        var wantHover = (state.hoveredPetalIdx === pi) ? 1 : 0;
        pt.hoverAmt = lerp(pt.hoverAmt, wantHover, kFast);

        var targetR = 3.82 + breath + ex * 2.55 + pt.hoverAmt * 0.62;
        var targetZ = 0.28 + ex * 1.15 + pt.hoverAmt * 0.38;
        var targetTilt = -0.34 - ex * 0.35 - pt.hoverAmt * 0.18;

        if (state.overdrive) {
          // MOSS 奇点超频：全部 12 瓣重装甲逆向猛烈翻开成放射状太阳帆皇冠！
          targetR = 4.55 + Math.sin(elapsed * 4.0 + pi * 0.5) * 0.08 + pt.hoverAmt * 0.45;
          targetZ = -0.25 + pt.hoverAmt * 0.3;
          targetTilt = 0.88; // 逆向外翻 50°+
        } else if (state.posture === 'dock' || state.dockedPodIdx !== -1) {
          // 装填态：上下左右装甲向外让出炉芯装填通道
          targetR = 4.38 + pt.hoverAmt * 0.45;
          targetZ = 0.42;
          targetTilt = -0.62;
        }

        pt.curRadial = lerp(pt.curRadial, targetR, kSpring);
        pt.curZ = lerp(pt.curZ, targetZ, kSpring);
        pt.curTiltX = lerp(pt.curTiltX, targetTilt, kSpring);
        pt.carrier.position.set(0, pt.curRadial, pt.curZ);
        pt.carrier.rotation.x = pt.curTiltX;
      }

      // 5. 钨钢涡轮与三轴重工星盘旋转 / 星门对齐
      var rpm = (state.overdrive ? 2.8 : 0.65) + state.gimbalSnapBoost * 3.2;
      finRotor.rotation.z -= dt * rpm * 1.15;
      plasmaTorus.rotation.z += dt * rpm * 0.8;

      if (state.portalGateActive) {
        // 临沂星门激活态：三道重工齿轮星盘全部归零对齐到正前方平面，高速同心旋转成星际虫洞门！
        gimbalInner.rotation.x = lerp(gimbalInner.rotation.x, 0, kSpring);
        gimbalInner.rotation.y = lerp(gimbalInner.rotation.y, 0, kSpring);
        gimbalInner.rotation.z += dt * 1.8;

        gimbalMid.rotation.x = lerp(gimbalMid.rotation.x, 0, kSpring);
        gimbalMid.rotation.y = lerp(gimbalMid.rotation.y, 0, kSpring);
        gimbalMid.rotation.z -= dt * 1.3;

        gimbalOuter.rotation.x = lerp(gimbalOuter.rotation.x, 0, kSpring);
        gimbalOuter.rotation.y = lerp(gimbalOuter.rotation.y, 0, kSpring);
        gimbalOuter.rotation.z += dt * 0.9;
      } else {
        gimbalInner.rotation.z += dt * 0.42 * rpm;
        gimbalInner.rotation.x = lerp(gimbalInner.rotation.x, 0.38 + Math.sin(elapsed * 0.5) * 0.18, dt * 2.5);
        gimbalMid.rotation.z -= dt * 0.31 * rpm;
        gimbalMid.rotation.y = lerp(gimbalMid.rotation.y, 0.42 + Math.cos(elapsed * 0.4) * 0.22, dt * 2.5);
        gimbalOuter.rotation.z += dt * 0.19 * rpm;
      }

      // 6. 外圈棘轮轨道阻尼定位 + 记忆能量舱撞针推入物理
      state.carouselCurrentRotY = lerp(state.carouselCurrentRotY, state.carouselTargetRotY, Math.min(1, dt * 8.2));
      ratchetRing.rotation.y = state.carouselCurrentRotY;

      for (var ci = 0; ci < podCapsules.length; ci++) {
        var pod = podCapsules[ci];
        var isDocked = (state.dockedPodIdx === ci);
        var isFront = (state.activePodIdx === ci);
        var isHov = (state.hoveredPodIdx === ci);

        var wantDock = isDocked ? 1 : 0;
        pod.dockProgress = lerp(pod.dockProgress, wantDock, Math.min(1, dt * 9.0));

        // 推入炉芯时从 R=8.85 沿径向猛推至 R=3.05 并水平横置啮合！
        var curPodR = lerp(CAROUSEL_R, 3.15, pod.dockProgress);
        var curPodY = isDocked ? 0.0 : Math.sin(elapsed * 2.0 + ci) * 0.12;
        pod.holder.position.set(0, curPodY, curPodR);
        pod.holder.rotation.x = lerp(0, Math.PI / 2, pod.dockProgress);
        pod.holder.rotation.y += dt * (isDocked ? 2.4 : (isFront ? 0.9 : 0.35));

        var sc = isDocked ? 1.18 : (isHov ? 1.16 : (isFront && state.posture === 'dock' ? 1.12 : 0.94));
        pod.holder.scale.setScalar(lerp(pod.holder.scale.x, sc, kFast));
        pod.crystalMat.emissiveIntensity = isDocked ? 3.0 : (isHov || isFront ? 2.1 : 1.2);

        // 零词云污染原则：仅在悬停或处于装填准星正前方时才浮现单个战术铭牌！
        var showBadge = isHov || (isFront && state.posture === 'dock' && !isDocked);
        pod.badge.material.opacity = lerp(pod.badge.material.opacity, showBadge ? 0.96 : 0.0, kFast);
      }

      // 整体机神轻微悬浮呼吸重量感
      rootGroup.position.y = 0.35 + Math.sin(elapsed * 1.15) * 0.14;
    }

    return {
      rootGroup: rootGroup,
      interactiveMeshes: interactiveMeshes,
      state: state,
      setPosture: setPosture,
      setExplodeTarget: setExplodeTarget,
      rotateCarouselByStep: rotateCarouselByStep,
      rotateToPod: rotateToPod,
      slamDockPod: slamDockPod,
      undockPod: undockPod,
      setPointerGaze: setPointerGaze,
      setHoverFromIntersection: setHoverFromIntersection,
      pulseAperture: pulseAperture,
      update: update
    };
  }

  root.JarvisTitanCore = { create: createTitanCore };
})(typeof window !== 'undefined' ? window : globalThis);
