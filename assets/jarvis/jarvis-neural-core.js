/* 贾维斯 V6.0 · 漫威级「虚拟实体化」立体神经元意识球体引擎 (window.JarvisNeuralCore)
 * 设计哲学（复刻《钢铁侠》与《复联2》托尼实验室中的贾维斯三维意识矩阵）：
 *   - 告别笨重死板的黑铁摄像头（去“人机感”），同时告别扁平模糊的二维光斑（去“虚无感”）；
 *   - 以「多面体高折射琥珀晶核 + 320 根三维立体突触神经束 + 48 颗高速传导神经脉冲光子 +
 *     18 片弧面半透明全息皮质切片 + 分段式精密星轨弧环」构筑既有通透光感、又有强立体纵深与雕塑体量感的虚拟生命体。
 *   - 极致 60FPS 性能优化：合并 BufferGeometry 批次，零全屏多重后处理负担，手机与开启摄像头时依然满帧丝滑。
 */
(function (root) {
  'use strict';

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  // 生成锐利纯净的径向星芒微粒纹理（中心锐利、边缘干净，绝不糊成白雾）
  function makeCrispSparkTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = c.height = 64;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(32, 32, 0, 32, 32, 30);
    g.addColorStop(0.0, 'rgba(255,255,255,1)');
    g.addColorStop(0.22, 'rgba(255,235,190,0.92)');
    g.addColorStop(0.55, 'rgba(255,180,75,0.28)');
    g.addColorStop(1.0, 'rgba(255,150,40,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  // 三套漫威全息光谱主题
  var SPECTRA = [
    {
      key: 'amber',
      name: 'MARVEL AMBER · 经典暖金意识态',
      coreHex: 0xffb844,
      coreEmissive: 0xff8c1a,
      synapseHex: 0xffaa33,
      shellFillHex: 0xff9d2e,
      shellEdgeHex: 0xffd479,
      ringMainHex: 0xffb84d,
      ringSubHex: 0x38e2ff,
      pulseHex: 0xfff0c2
    },
    {
      key: 'cyan',
      name: 'STARK CYAN · 冰青超算推演态',
      coreHex: 0x4ceeff,
      coreEmissive: 0x00a8ff,
      synapseHex: 0x1ee0ff,
      shellFillHex: 0x00c8ff,
      shellEdgeHex: 0x9ef6ff,
      ringMainHex: 0x38e8ff,
      ringSubHex: 0xffbe55,
      pulseHex: 0xe6fcff
    },
    {
      key: 'crimson',
      name: 'OVERDRIVE · 赤金高能觉醒态',
      coreHex: 0xff4d5e,
      coreEmissive: 0xff1e38,
      synapseHex: 0xff5247,
      shellFillHex: 0xff2e44,
      shellEdgeHex: 0xffb347,
      ringMainHex: 0xff3b52,
      ringSubHex: 0xffaa33,
      pulseHex: 0xffdfe2
    }
  ];

  function createNeuralCore(opts) {
    var THREE = root.THREE;
    var scene = opts.scene;
    var modules = opts.modules || [];

    var sparkTex = makeCrispSparkTexture(THREE);

    var rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 供手势缩放与掌心磁悬浮跟随的外层容器
    var floatRig = new THREE.Group();
    rootGroup.add(floatRig);

    var coreLight = new THREE.PointLight(0xffa834, 2.8, 32, 1.5);
    floatRig.add(coreLight);

    var interactiveTargets = [];

    // =========================================================================
    // [1] 中心多面体意识晶核 (CONSCIOUSNESS CRYSTAL NUCLEUS)
    // =========================================================================
    var nucleusGroup = new THREE.Group();
    floatRig.add(nucleusGroup);

    var innerCoreMat = new THREE.MeshBasicMaterial({
      color: 0xffe29e,
      transparent: true,
      opacity: 0.94
    });
    var innerCoreSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 2), innerCoreMat);
    nucleusGroup.add(innerCoreSphere);

    var crystalShellMat = new THREE.MeshPhysicalMaterial({
      color: 0xffb844,
      emissive: 0xff8c1a,
      emissiveIntensity: 0.65,
      roughness: 0.14,
      metalness: 0.15,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide
    });
    var crystalGeo = new THREE.IcosahedronGeometry(1.32, 1);
    var crystalMesh = new THREE.Mesh(crystalGeo, crystalShellMat);
    nucleusGroup.add(crystalMesh);

    var crystalEdgeMat = new THREE.LineBasicMaterial({
      color: 0xffdf8e,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending
    });
    var crystalEdges = new THREE.LineSegments(new THREE.EdgesGeometry(crystalGeo, 8), crystalEdgeMat);
    nucleusGroup.add(crystalEdges);

    // =========================================================================
    // [2] 三维立体突触神经束网络 + 48 颗高速传导光子 (3D SYNAPSE FIBER NETWORK)
    // =========================================================================
    var synapseGroup = new THREE.Group();
    floatRig.add(synapseGroup);

    var neuronNodes = [];
    var shellRadii = [1.45, 2.55, 3.72];
    var shellCounts = [22, 48, 72];
    var goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (var sIdx = 0; sIdx < shellRadii.length; sIdx++) {
      var rShell = shellRadii[sIdx];
      var cnt = shellCounts[sIdx];
      for (var ni = 0; ni < cnt; ni++) {
        var ny = 1 - (ni / Math.max(1, cnt - 1)) * 2;
        var rAtY = Math.sqrt(Math.max(0, 1 - ny * ny));
        var th = goldenAngle * (ni + sIdx * 13);
        var jitter = 0.88 + ((ni * 37 + sIdx * 19) % 24) / 100;
        var vx = Math.cos(th) * rAtY * rShell * jitter;
        var vy = ny * rShell * jitter;
        var vz = Math.sin(th) * rAtY * rShell * jitter;
        neuronNodes.push({
          shell: sIdx,
          base: new THREE.Vector3(vx, vy, vz),
          cur: new THREE.Vector3(vx, vy, vz)
        });
      }
    }

    // 在内外层神经元之间建立突触连接线
    var edgePairs = [];
    for (var a = 0; a < neuronNodes.length; a++) {
      var na = neuronNodes[a];
      var best1 = -1, best2 = -1, d1 = 999, d2 = 999;
      for (var b = a + 1; b < neuronNodes.length; b++) {
        var nb = neuronNodes[b];
        if (Math.abs(na.shell - nb.shell) > 1) continue;
        var dist = na.base.distanceTo(nb.base);
        if (dist < 2.25) {
          if (dist < d1) { d2 = d1; best2 = best1; d1 = dist; best1 = b; }
          else if (dist < d2) { d2 = dist; best2 = b; }
        }
      }
      if (best1 !== -1) edgePairs.push([a, best1]);
      if (best2 !== -1) edgePairs.push([a, best2]);
    }

    var linePositions = new Float32Array(edgePairs.length * 6);
    var synapseLineGeo = new THREE.BufferGeometry();
    synapseLineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    var synapseLineMat = new THREE.LineBasicMaterial({
      color: 0xffaa33,
      transparent: true,
      opacity: 0.44,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    var synapseLines = new THREE.LineSegments(synapseLineGeo, synapseLineMat);
    synapseGroup.add(synapseLines);

    // 神经元胞体发光微晶点
    var somaPositions = new Float32Array(neuronNodes.length * 3);
    var somaGeo = new THREE.BufferGeometry();
    somaGeo.setAttribute('position', new THREE.BufferAttribute(somaPositions, 3));
    var somaMat = new THREE.PointsMaterial({
      map: sparkTex,
      color: 0xffdf96,
      size: 0.34,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    var somaPoints = new THREE.Points(somaGeo, somaMat);
    synapseGroup.add(somaPoints);

    // 48 颗沿神经纤维高速传导的动作电位脉冲光子
    var PULSE_COUNT = 48;
    var pulsePositions = new Float32Array(PULSE_COUNT * 3);
    var pulseStates = [];
    for (var pi = 0; pi < PULSE_COUNT; pi++) {
      pulseStates.push({
        edgeIdx: (pi * 7) % Math.max(1, edgePairs.length),
        t: (pi / PULSE_COUNT),
        speed: 0.65 + (pi % 5) * 0.24
      });
    }
    var pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePositions, 3));
    var pulseMat = new THREE.PointsMaterial({
      map: sparkTex,
      color: 0xfff0c2,
      size: 0.52,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    synapseGroup.add(new THREE.Points(pulseGeo, pulseMat));

    // =========================================================================
    // [3] 18 片弧面半透明全息皮质切片 (CURVED VOLUMETRIC CORTEX SHELLS)
    //     “虚拟实体化”的关键：带真实球面曲率、折光面与锐利金边，绝不笨重死板！
    // =========================================================================
    var cortexGroup = new THREE.Group();
    floatRig.add(cortexGroup);

    var shellSurfaceMat = new THREE.MeshPhysicalMaterial({
      color: 0xff9d2e,
      emissive: 0xff8811,
      emissiveIntensity: 0.32,
      roughness: 0.18,
      metalness: 0.12,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    var shellBorderMat = new THREE.LineBasicMaterial({
      color: 0xffd479,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending
    });

    var cortexShells = [];
    var bands = [
      { count: 6, thetaStart: 0.38, thetaLen: 0.58, radius: 4.18, speed: 0.14 },
      { count: 6, thetaStart: 1.18, thetaLen: 0.72, radius: 4.35, speed: -0.11 },
      { count: 6, thetaStart: 2.08, thetaLen: 0.58, radius: 4.18, speed: 0.16 }
    ];

    bands.forEach(function (bd, bIdx) {
      for (var si = 0; si < bd.count; si++) {
        var phiSpan = (Math.PI * 2 / bd.count) * 0.74;
        var phiStart = (si / bd.count) * Math.PI * 2 + bIdx * 0.35;
        var patchGeo = new THREE.SphereGeometry(bd.radius, 18, 10, phiStart, phiSpan, bd.thetaStart, bd.thetaLen);

        var holder = new THREE.Group();
        var mesh = new THREE.Mesh(patchGeo, shellSurfaceMat);
        var border = new THREE.LineSegments(new THREE.EdgesGeometry(patchGeo, 22), shellBorderMat);
        holder.add(mesh, border);
        cortexGroup.add(holder);

        var midPhi = phiStart + phiSpan * 0.5;
        var midTheta = bd.thetaStart + bd.thetaLen * 0.5;
        var dir = new THREE.Vector3(
          -Math.cos(midPhi) * Math.sin(midTheta),
          Math.cos(midTheta),
          Math.sin(midPhi) * Math.sin(midTheta)
        ).normalize();

        mesh.userData.holoPart = {
          kind: 'cortex',
          index: cortexShells.length,
          title: '全息意识皮质扇区 #' + (cortexShells.length + 1)
        };
        interactiveTargets.push(mesh);

        cortexShells.push({
          holder: holder,
          dir: dir,
          spinSpeed: bd.speed,
          phase: si * 0.9 + bIdx * 1.4,
          hoverBoost: 0
        });
      }
    });

    // =========================================================================
    // [4] 分段式精密星轨数据环 + 全息造物变形层 (SEGMENTED ASTROLABE ARCS)
    // =========================================================================
    var astrolabeGroup = new THREE.Group();
    floatRig.add(astrolabeGroup);

    var ringMainMat = new THREE.MeshBasicMaterial({
      color: 0xffb84d, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
    });
    var ringSubMat = new THREE.MeshBasicMaterial({
      color: 0x38e2ff, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
    });

    var astroRings = [];
    var ringSpecs = [
      { r: 4.95, tube: 0.026, arcs: 3, gap: 0.28, mat: ringMainMat, rx: 1.22, ry: 0.25, spd: 0.32 },
      { r: 5.45, tube: 0.020, arcs: 4, gap: 0.36, mat: ringSubMat,  rx: -0.68, ry: 0.52, spd: -0.24 },
      { r: 6.05, tube: 0.024, arcs: 2, gap: 0.42, mat: ringMainMat, rx: 0.32, ry: -0.75, spd: 0.18 },
      { r: 6.65, tube: 0.015, arcs: 6, gap: 0.50, mat: ringSubMat,  rx: 1.52, ry: 0.08, spd: -0.14 }
    ];

    ringSpecs.forEach(function (rs) {
      var rg = new THREE.Group();
      rg.rotation.set(rs.rx, rs.ry, 0);
      var segArc = (Math.PI * 2 / rs.arcs) * (1 - rs.gap);
      for (var k = 0; k < rs.arcs; k++) {
        var arcMesh = new THREE.Mesh(new THREE.TorusGeometry(rs.r, rs.tube, 8, 48, segArc), rs.mat);
        arcMesh.rotation.z = (k / rs.arcs) * Math.PI * 2;
        rg.add(arcMesh);
      }
      astrolabeGroup.add(rg);
      astroRings.push({ group: rg, speed: rs.spd, baseScale: 1 });
    });

    // 全息沙盘动态拓扑投影层（在激活「⚡ 全息沙盘推演」时浮现不同三维几何拓扑）
    var blueprintGroup = new THREE.Group();
    blueprintGroup.visible = false;
    floatRig.add(blueprintGroup);
    var blueprintMat = new THREE.LineBasicMaterial({
      color: 0x38e2ff, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending
    });
    var blueprintMesh = null;

    function showHoloBlueprint(bpType) {
      while (blueprintGroup.children.length) {
        var c = blueprintGroup.children[0];
        blueprintGroup.remove(c);
        if (c.geometry) c.geometry.dispose();
      }
      if (!bpType) { blueprintGroup.visible = false; return; }
      blueprintGroup.visible = true;
      var geo;
      if (bpType === 'reactor') {
        geo = new THREE.TorusKnotGeometry(2.6, 0.52, 120, 16, 2, 3);
      } else if (bpType === 'swarm') {
        geo = new THREE.DodecahedronGeometry(3.2, 2);
      } else {
        geo = new THREE.OctahedronGeometry(3.0, 2);
      }
      blueprintMesh = new THREE.LineSegments(new THREE.WireframeGeometry(geo), blueprintMat);
      geo.dispose();
      blueprintGroup.add(blueprintMesh);
    }

    // =========================================================================
    // [5] 外围细微星尘旋涡 (1,000 颗锐利微粒，烘托立体空间体量)
    // =========================================================================
    var DUST_COUNT = 1000;
    var dustPos = new Float32Array(DUST_COUNT * 3);
    for (var di = 0; di < DUST_COUNT; di++) {
      var dr = 4.6 + Math.random() * 5.2;
      var du = (Math.random() - 0.5) * 2;
      var dth = Math.random() * Math.PI * 2;
      var dsq = Math.sqrt(Math.max(0, 1 - du * du));
      dustPos[di * 3] = Math.cos(dth) * dsq * dr;
      dustPos[di * 3 + 1] = du * dr * 0.72;
      dustPos[di * 3 + 2] = Math.sin(dth) * dsq * dr;
    }
    var dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    var dustMat = new THREE.PointsMaterial({
      map: sparkTex,
      color: 0xffd480,
      size: 0.16,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    var dustCloud = new THREE.Points(dustGeo, dustMat);
    floatRig.add(dustCloud);

    // =========================================================================
    // [6] 四颗环绕贾维斯原生能力晶片节点 + 食指三维全息激光束
    // =========================================================================
    var orbitNodesGroup = new THREE.Group();
    rootGroup.add(orbitNodesGroup);
    var moduleSatellites = [];

    function makeNodeLabel(titleStr, subStr, hexStr) {
      var c = document.createElement('canvas');
      c.width = 280; c.height = 68;
      var x = c.getContext('2d');
      x.fillStyle = 'rgba(6, 12, 22, 0.76)';
      x.strokeStyle = hexStr;
      x.lineWidth = 2;
      x.beginPath();
      x.roundRect ? x.roundRect(4, 6, 272, 56, 8) : x.rect(4, 6, 272, 56);
      x.fill();
      x.stroke();
      x.fillStyle = '#ffffff';
      x.font = '700 21px "Space Grotesk","PingFang SC",sans-serif';
      x.textAlign = 'center';
      x.fillText(titleStr, 140, 33);
      x.fillStyle = hexStr;
      x.font = '600 13px "Space Mono",monospace';
      x.fillText(subStr, 140, 52);
      var tex = new THREE.CanvasTexture(c);
      if (tex.colorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.88, depthWrite: false }));
      sp.scale.set(2.5, 0.61, 1);
      sp.position.set(0, 1.05, 0);
      return sp;
    }

    modules.forEach(function (mod, idx) {
      var ang = (idx / Math.max(1, modules.length)) * Math.PI * 2 + 0.42;
      var rad = 7.8;
      var g = new THREE.Group();
      g.position.set(Math.cos(ang) * rad, (idx % 2 === 0 ? 1.35 : -1.25), Math.sin(ang) * rad);
      orbitNodesGroup.add(g);

      var mCol = new THREE.Color(mod.color || '#ffbe55');
      var gemGeo = new THREE.OctahedronGeometry(0.48, 0);
      var gemMat = new THREE.MeshBasicMaterial({ color: mCol, wireframe: true, transparent: true, opacity: 0.92 });
      var gem = new THREE.Mesh(gemGeo, gemMat);
      var innerDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      g.add(gem, innerDot);

      var lbl = makeNodeLabel(mod.title, mod.en, mod.color || '#ffbe55');
      g.add(lbl);

      var hit = new THREE.Mesh(new THREE.SphereGeometry(1.25, 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
      hit.userData.moduleKey = mod.key;
      g.add(hit);
      interactiveTargets.push(hit);

      moduleSatellites.push({
        key: mod.key,
        mod: mod,
        group: g,
        gem: gem,
        baseAngle: ang,
        radius: rad,
        baseY: g.position.y
      });
    });

    // 食指全息激光指示器 (Index Finger Laser Ray + Reticle)
    var laserPts = [new THREE.Vector3(0, -4, 8), new THREE.Vector3(0, 0, 0)];
    var laserGeo = new THREE.BufferGeometry().setFromPoints(laserPts);
    var laserLine = new THREE.Line(laserGeo, new THREE.LineBasicMaterial({
      color: 0xffd166, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending
    }));
    laserLine.visible = false;
    scene.add(laserLine);

    var reticleSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sparkTex, color: 0xffd166, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthTest: false
    }));
    reticleSprite.scale.setScalar(1.1);
    reticleSprite.visible = false;
    scene.add(reticleSprite);

    // =========================================================================
    // 动态物理参数与对外控制 API
    // =========================================================================
    var state = {
      spectrumIdx: 0,
      expandTarget: 0.18,   // 0(紧缩聚能) .. 1(全息皮质层完全悬浮散开)
      expandCurrent: 0.18,
      scaleTarget: 1.0,     // 0.72 .. 1.62 双指无级缩放
      scaleCurrent: 1.0,
      tiltTargetX: 0,
      tiltTargetY: 0,
      speakingLevel: 0,
      activeModuleIdx: 0,
      orbitSpinOffset: 0,
      orbitSpinTarget: 0,
      hoveredShellIdx: -1
    };

    function applySpectrum(idx) {
      var n = SPECTRA.length;
      state.spectrumIdx = ((idx % n) + n) % n;
      var sp = SPECTRA[state.spectrumIdx];
      crystalShellMat.color.setHex(sp.coreHex);
      crystalShellMat.emissive.setHex(sp.coreEmissive);
      crystalEdgeMat.color.setHex(sp.shellEdgeHex);
      synapseLineMat.color.setHex(sp.synapseHex);
      somaMat.color.setHex(sp.shellEdgeHex);
      pulseMat.color.setHex(sp.pulseHex);
      shellSurfaceMat.color.setHex(sp.shellFillHex);
      shellSurfaceMat.emissive.setHex(sp.coreEmissive);
      shellBorderMat.color.setHex(sp.shellEdgeHex);
      ringMainMat.color.setHex(sp.ringMainHex);
      ringSubMat.color.setHex(sp.ringSubHex);
      dustMat.color.setHex(sp.shellEdgeHex);
      coreLight.color.setHex(sp.coreHex);
      return sp;
    }

    function cycleSpectrum() {
      return applySpectrum(state.spectrumIdx + 1);
    }

    function setExpand(val) {
      state.expandTarget = clamp(val, 0, 1);
    }

    function setScale(val) {
      state.scaleTarget = clamp(val, 0.72, 1.62);
    }

    function stepModuleOrbit(stepDir) {
      if (!moduleSatellites.length) return null;
      var len = moduleSatellites.length;
      state.activeModuleIdx = ((state.activeModuleIdx + stepDir) % len + len) % len;
      state.orbitSpinTarget += stepDir * (Math.PI * 2 / len);
      return moduleSatellites[state.activeModuleIdx].mod;
    }

    function setPointerTilt(nx, ny) {
      state.tiltTargetX = clamp(ny * 0.28, -0.35, 0.35);
      state.tiltTargetY = clamp(nx * 0.38, -0.45, 0.45);
    }

    function showLaserAtWorld(originVec, targetVec, active) {
      laserLine.visible = !!active;
      reticleSprite.visible = !!active;
      if (!active) return;
      var arr = laserGeo.attributes.position.array;
      arr[0] = originVec.x; arr[1] = originVec.y; arr[2] = originVec.z;
      arr[3] = targetVec.x; arr[4] = targetVec.y; arr[5] = targetVec.z;
      laserGeo.attributes.position.needsUpdate = true;
      reticleSprite.position.copy(targetVec);
    }

    // ===== 60FPS 主更新循环 =====
    function update(dt, elapsed) {
      var kSmooth = Math.min(1, dt * 7.5);
      state.expandCurrent = lerp(state.expandCurrent, state.expandTarget, kSmooth);
      state.scaleCurrent = lerp(state.scaleCurrent, state.scaleTarget, kSmooth);
      state.orbitSpinOffset = lerp(state.orbitSpinOffset, state.orbitSpinTarget, kSmooth);
      state.speakingLevel = Math.max(0, state.speakingLevel - dt * 2.1);

      var ex = state.expandCurrent;
      var spk = state.speakingLevel;

      // 整体缩放与掌心磁悬浮微倾
      floatRig.scale.setScalar(state.scaleCurrent);
      floatRig.rotation.x = lerp(floatRig.rotation.x, state.tiltTargetX, dt * 5.5);
      floatRig.rotation.y += dt * (0.16 + spk * 0.35);

      // 1. 中心意识晶核脉动
      var coreBeat = 1.0 + Math.sin(elapsed * 3.2) * 0.05 + (spk > 0.02 ? Math.sin(elapsed * 20) * 0.16 * spk : 0);
      nucleusGroup.scale.setScalar(coreBeat);
      nucleusGroup.rotation.y -= dt * 0.52;
      nucleusGroup.rotation.z += dt * 0.28;

      // 2. 神经元节点呼吸与突触连线实时更新
      var neuronSpread = 1.0 + ex * 0.38 + spk * 0.08;
      for (var i = 0; i < neuronNodes.length; i++) {
        var nd = neuronNodes[i];
        var wave = 1.0 + Math.sin(elapsed * 2.4 + i * 0.35) * (0.04 + spk * 0.07);
        var mul = neuronSpread * wave;
        nd.cur.set(nd.base.x * mul, nd.base.y * mul, nd.base.z * mul);
        somaPositions[i * 3] = nd.cur.x;
        somaPositions[i * 3 + 1] = nd.cur.y;
        somaPositions[i * 3 + 2] = nd.cur.z;
      }
      somaGeo.attributes.position.needsUpdate = true;

      for (var e = 0; e < edgePairs.length; e++) {
        var pair = edgePairs[e];
        var pA = neuronNodes[pair[0]].cur;
        var pB = neuronNodes[pair[1]].cur;
        var i6 = e * 6;
        linePositions[i6] = pA.x;     linePositions[i6 + 1] = pA.y; linePositions[i6 + 2] = pA.z;
        linePositions[i6 + 3] = pB.x; linePositions[i6 + 4] = pB.y; linePositions[i6 + 5] = pB.z;
      }
      synapseLineGeo.attributes.position.needsUpdate = true;

      // 动作电位光子沿突触神经束飞驰
      var pulseBoost = 1.0 + spk * 1.8 + (state.spectrumIdx === 2 ? 0.9 : 0);
      for (var p = 0; p < PULSE_COUNT; p++) {
        var ps = pulseStates[p];
        ps.t += dt * ps.speed * pulseBoost;
        if (ps.t >= 1) {
          ps.t = 0;
          ps.edgeIdx = (ps.edgeIdx + 13 + p) % Math.max(1, edgePairs.length);
        }
        var ep = edgePairs[ps.edgeIdx];
        if (ep) {
          var n1 = neuronNodes[ep[0]].cur;
          var n2 = neuronNodes[ep[1]].cur;
          pulsePositions[p * 3] = lerp(n1.x, n2.x, ps.t);
          pulsePositions[p * 3 + 1] = lerp(n1.y, n2.y, ps.t);
          pulsePositions[p * 3 + 2] = lerp(n1.z, n2.z, ps.t);
        }
      }
      pulseGeo.attributes.position.needsUpdate = true;

      // 3. 18 片弧面全息皮质切片悬浮呼吸与手势剥离
      for (var si = 0; si < cortexShells.length; si++) {
        var cs = cortexShells[si];
        var wantHov = (state.hoveredShellIdx === si) ? 0.55 : 0;
        cs.hoverBoost = lerp(cs.hoverBoost, wantHov, kSmooth);
        var radialPush = ex * 2.15 + cs.hoverBoost + Math.sin(elapsed * 1.9 + cs.phase) * 0.08 + spk * 0.22;
        cs.holder.position.copy(cs.dir).multiplyScalar(radialPush);
        cs.holder.rotation.y += dt * cs.spinSpeed;
      }
      shellSurfaceMat.opacity = 0.13 + ex * 0.09;

      // 4. 分段式星轨弧环异速运转
      for (var ri = 0; ri < astroRings.length; ri++) {
        var ar = astroRings[ri];
        ar.group.rotation.z += dt * ar.speed * (1 + spk * 1.2);
        ar.group.scale.setScalar(1 + ex * 0.18);
      }

      if (blueprintGroup.visible && blueprintMesh) {
        blueprintMesh.rotation.y -= dt * 0.45;
        blueprintMesh.rotation.x += dt * 0.22;
      }

      dustCloud.rotation.y -= dt * 0.06;

      // 5. 四颗原生能力全息节点公转悬浮
      for (var mi = 0; mi < moduleSatellites.length; mi++) {
        var ms = moduleSatellites[mi];
        var curA = ms.baseAngle + elapsed * 0.08 + state.orbitSpinOffset;
        ms.group.position.set(
          Math.cos(curA) * ms.radius,
          ms.baseY + Math.sin(elapsed * 1.5 + mi * 1.6) * 0.24,
          Math.sin(curA) * ms.radius
        );
        ms.gem.rotation.y += dt * 0.9;
        ms.gem.rotation.x += dt * 0.5;
      }
    }

    applySpectrum(0);

    return {
      rootGroup: rootGroup,
      interactiveTargets: interactiveTargets,
      moduleSatellites: moduleSatellites,
      spectra: SPECTRA,
      state: state,
      applySpectrum: applySpectrum,
      cycleSpectrum: cycleSpectrum,
      setExpand: setExpand,
      setScale: setScale,
      stepModuleOrbit: stepModuleOrbit,
      setPointerTilt: setPointerTilt,
      showHoloBlueprint: showHoloBlueprint,
      showLaserAtWorld: showLaserAtWorld,
      pulseSpeech: function (lvl) { state.speakingLevel = clamp(lvl, 0, 1); },
      update: update
    };
  }

  root.JarvisNeuralCore = { create: createNeuralCore };
})(typeof window !== 'undefined' ? window : globalThis);
