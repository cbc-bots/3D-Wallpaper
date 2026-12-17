/**
 * Unified High-Craft 60FPS 3D Scene:
 * Precision Multi-Ring Deep Black Hole + Colossal Detailed Minecraft Orbital Megastructure
 * ----------------------------------------------------------------------------------------
 * Performance architecture:
 * - Static & ring Minecraft blocks are batched per-material via THREE.InstancedMesh
 *   (>1,300 intricate pixel-art architectural blocks rendered in ~16 draw calls!)
 * - Zero brute-force per-pixel raymarching loops -> silky 60 FPS on integrated GPUs
 * - 6-layer precision 3D Black Hole: pitch-black horizon sphere, triple Einstein photon
 *   rings, nested silky lensing arches, 6-layer volumetric accretion & fine outer tracks,
 *   plus 2,400 multi-band orbiting plasma motes
 * - Colossal ~52-unit Minecraft Megastructure: double counter-rotating habitation rings,
 *   towering spire with animated exterior glass elevator, cryo fuel farm & radiator fins,
 *   expanded drydock hangar bay with docked freighter + hovering incoming shuttle,
 *   starboard under-construction scaffold, 6 giant solar arrays, 14 authentic Minecraft
 *   astronauts, and 4 patrolling cube drones
 */
(function () {
  "use strict";

  const canvas = document.getElementById("scene-canvas");
  if (!canvas || typeof window.THREE === "undefined") return;

  const isDesktopWallpaper =
    window.location.hostname === "moshang.local" ||
    Boolean(window.chrome && window.chrome.webview);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: !isDesktopWallpaper,
    premultipliedAlpha: true,
    powerPreference: "high-performance"
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputEncoding = THREE.sRGBEncoding;
  if (!isDesktopWallpaper) {
    renderer.setClearColor(0x000000, 0);
  }

  const scene = new THREE.Scene();
  scene.background = isDesktopWallpaper ? new THREE.Color(0x03050c) : null;
  scene.fog = new THREE.FogExp2(0x040711, 0.0026);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.25, 900);

  /* ==========================================================================
     1. Utility: Soft Glow Sprite & 16x16 Minecraft Pixel-Art Texture Factory
     ========================================================================== */
  function makeSoftGlowTexture() {
    const c = document.createElement("canvas");
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0.0, "rgba(255,255,255,1)");
    g.addColorStop(0.28, "rgba(255,246,228,0.75)");
    g.addColorStop(0.62, "rgba(170,196,240,0.18)");
    g.addColorStop(1.0, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }
  const softGlowTex = makeSoftGlowTexture();

  function makePixelTexture(size, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, size);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    return tex;
  }

  function seededRand(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Rich 16x16 Minecraft Space-Station Pixel Textures
  const texHullPlate = makePixelTexture(16, (ctx, s) => {
    const r = seededRand(11);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const v = Math.floor(192 + (r() - 0.5) * 20);
        ctx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = "#818b9b";
    ctx.fillRect(0, 0, s, 1);
    ctx.fillRect(0, 0, 1, s);
    ctx.fillRect(0, 8, s, 1);
    ctx.fillStyle = "#e3e8f0";
    ctx.fillRect(1, 1, s - 2, 1);
    ctx.fillRect(1, 9, s - 2, 1);
    ctx.fillStyle = "#626b7a";
    ctx.fillRect(2, 2, 1, 1);
    ctx.fillRect(s - 3, 2, 1, 1);
    ctx.fillRect(2, s - 3, 1, 1);
    ctx.fillRect(s - 3, s - 3, 1, 1);
  });

  const texDarkArmor = makePixelTexture(16, (ctx, s) => {
    const r = seededRand(29);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const v = Math.floor(40 + (r() - 0.5) * 14);
        ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = "#161b24";
    ctx.fillRect(0, 0, s, 1);
    ctx.fillRect(0, 0, 1, s);
    ctx.fillRect(0, 8, s, 1);
    ctx.fillRect(8, 0, 1, s);
    ctx.fillStyle = "#4d5769";
    ctx.fillRect(1, 1, 6, 1);
    ctx.fillRect(9, 9, 6, 1);
  });

  const texTruss = makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = "#1a202a";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#505a6b";
    ctx.fillRect(0, 0, s, 2);
    ctx.fillRect(0, s - 2, s, 2);
    ctx.fillRect(0, 0, 2, s);
    ctx.fillRect(s - 2, 0, 2, s);
    for (let i = 2; i < s - 2; i++) {
      ctx.fillStyle = "#3a4352";
      ctx.fillRect(i, i, 2, 1);
      ctx.fillRect(s - 2 - i, i, 2, 1);
    }
  });

  const texHazard = makePixelTexture(16, (ctx, s) => {
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const band = ((x + y) >> 2) & 1;
        ctx.fillStyle = band ? "#d99d2b" : "#1d222a";
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(0, 0, s, 1);
    ctx.fillRect(0, s - 1, s, 1);
  });

  const texSolar = makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = "#12243f";
    ctx.fillRect(0, 0, s, s);
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        ctx.fillStyle = (gx + gy) % 2 === 0 ? "#1a3863" : "#163156";
        ctx.fillRect(gx * 4 + 1, gy * 4 + 1, 3, 3);
        ctx.fillStyle = "#2d609c";
        ctx.fillRect(gx * 4 + 1, gy * 4 + 1, 2, 1);
      }
    }
    ctx.fillStyle = "#67798f";
    ctx.fillRect(0, 0, s, 1);
    ctx.fillRect(0, 8, s, 1);
    ctx.fillRect(0, 0, 1, s);
    ctx.fillRect(8, 0, 1, s);
  }, 2, 4);

  const texWindowBand = makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = "#242b36";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#4d5769";
    ctx.fillRect(0, 0, s, 2);
    ctx.fillRect(0, s - 2, s, 2);
    const wins = [1, 5, 9, 13];
    wins.forEach((wx, idx) => {
      const lit = idx !== 2;
      ctx.fillStyle = lit ? "#ffd584" : "#354760";
      ctx.fillRect(wx, 4, 2, 7);
      if (lit) {
        ctx.fillStyle = "#fff5d6";
        ctx.fillRect(wx, 5, 1, 3);
      }
    });
  });

  const texGlassDeck = makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = "#20334d";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#486b94";
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = "#90c8f2";
    ctx.fillRect(2, 2, 4, 2);
    ctx.fillRect(10, 10, 3, 2);
    ctx.fillStyle = "#19222e";
    ctx.fillRect(0, 0, s, 1);
    ctx.fillRect(0, s - 1, s, 1);
    ctx.fillRect(0, 0, 1, s);
    ctx.fillRect(s - 1, 0, 1, s);
    ctx.fillRect(8, 0, 1, s);
  });

  const texCopperPipe = makePixelTexture(16, (ctx, s) => {
    const r = seededRand(53);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const shade = x % 4 === 0 ? -18 : x % 4 === 2 ? 14 : 0;
        const n = (r() - 0.5) * 14;
        const R = Math.min(255, Math.max(0, 178 + shade + n));
        const G = Math.min(255, Math.max(0, 106 + shade * 0.7 + n));
        const B = Math.min(255, Math.max(0, 68 + shade * 0.5 + n));
        ctx.fillStyle = `rgb(${R | 0},${G | 0},${B | 0})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = "#5c331e";
    ctx.fillRect(0, 0, s, 1);
    ctx.fillRect(0, 8, s, 1);
  });

  const texRadiator = makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = "#1a1f29";
    ctx.fillRect(0, 0, s, s);
    for (let y = 1; y < s; y += 2) {
      ctx.fillStyle = y % 4 === 1 ? "#7a8599" : "#4b5566";
      ctx.fillRect(1, y, s - 2, 1);
    }
    ctx.fillStyle = "#c98b4a";
    ctx.fillRect(0, 0, 1, s);
    ctx.fillRect(s - 1, 0, 1, s);
  });

  const texCrate = makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = "#b86b35";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#7a421d";
    ctx.fillRect(0, 0, s, 2);
    ctx.fillRect(0, s - 2, s, 2);
    ctx.fillRect(0, 0, 2, s);
    ctx.fillRect(s - 2, 0, 2, s);
    ctx.fillStyle = "#da8a4c";
    ctx.fillRect(3, 3, s - 6, 2);
    ctx.fillRect(3, 11, s - 6, 2);
    ctx.fillStyle = "#2b2f38";
    ctx.fillRect(6, 6, 4, 4);
  });

  const texEnergyCore = makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = "#288aa6";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#6ce8ff";
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = "#dffcff";
    ctx.fillRect(5, 5, 6, 6);
    ctx.fillStyle = "#184e63";
    ctx.fillRect(0, 0, s, 1);
    ctx.fillRect(0, s - 1, s, 1);
    ctx.fillRect(0, 0, 1, s);
    ctx.fillRect(s - 1, 0, 1, s);
  });

  const texGoldFoil = makePixelTexture(16, (ctx, s) => {
    const r = seededRand(88);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const t = r();
        ctx.fillStyle = t > 0.65 ? "#e2b85c" : t > 0.3 ? "#bf913a" : "#966d26";
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const stationMats = {
    hull: new THREE.MeshStandardMaterial({ map: texHullPlate, roughness: 0.6, metalness: 0.22 }),
    dark: new THREE.MeshStandardMaterial({ map: texDarkArmor, roughness: 0.66, metalness: 0.34 }),
    truss: new THREE.MeshStandardMaterial({ map: texTruss, roughness: 0.72, metalness: 0.42 }),
    hazard: new THREE.MeshStandardMaterial({ map: texHazard, roughness: 0.56, metalness: 0.14 }),
    copper: new THREE.MeshStandardMaterial({ map: texCopperPipe, roughness: 0.44, metalness: 0.54 }),
    radiator: new THREE.MeshStandardMaterial({ map: texRadiator, roughness: 0.52, metalness: 0.45 }),
    glass: new THREE.MeshStandardMaterial({
      map: texGlassDeck,
      emissive: 0x3a6a9c,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.45
    }),
    solar: new THREE.MeshStandardMaterial({
      map: texSolar,
      roughness: 0.28,
      metalness: 0.52,
      emissive: 0x091a33,
      emissiveIntensity: 0.45
    }),
    windowBand: new THREE.MeshStandardMaterial({
      map: texWindowBand,
      emissiveMap: texWindowBand,
      emissive: 0xffd07a,
      emissiveIntensity: 1.08,
      roughness: 0.4
    }),
    warmGlow: new THREE.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: 0xffbe55,
      emissiveIntensity: 1.65,
      roughness: 0.25
    }),
    cyanGlow: new THREE.MeshStandardMaterial({
      map: texEnergyCore,
      emissiveMap: texEnergyCore,
      emissive: 0x4de8ff,
      emissiveIntensity: 1.48,
      roughness: 0.22
    }),
    redBeacon: new THREE.MeshStandardMaterial({
      color: 0xff5a5a,
      emissive: 0xff2e2e,
      emissiveIntensity: 2.0,
      roughness: 0.25
    }),
    greenBeacon: new THREE.MeshStandardMaterial({
      color: 0x6dffaa,
      emissive: 0x22e077,
      emissiveIntensity: 1.7,
      roughness: 0.25
    }),
    crate: new THREE.MeshStandardMaterial({ map: texCrate, roughness: 0.68, metalness: 0.1 }),
    gold: new THREE.MeshStandardMaterial({ map: texGoldFoil, roughness: 0.36, metalness: 0.62 }),
    tether: new THREE.MeshStandardMaterial({
      color: 0xd8d2c5,
      emissive: 0x615b52,
      emissiveIntensity: 0.45,
      roughness: 0.6
    }),
    spark: new THREE.MeshBasicMaterial({ color: 0xffe8a3 }),
    puff: new THREE.MeshBasicMaterial({ color: 0xd8eeff, transparent: true, opacity: 0.7 })
  };

  const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);

  /* ==========================================================================
     2. InstancedMesh Voxel Batcher (1,300+ intricate blocks -> ~15 draw calls!)
     ========================================================================== */
  class VoxelBatcher {
    constructor() {
      this.buckets = new Map();
      this.dummy = new THREE.Object3D();
    }
    add(matKey, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
      let arr = this.buckets.get(matKey);
      if (!arr) {
        arr = [];
        this.buckets.set(matKey, arr);
      }
      arr.push({ w, h, d, x, y, z, rx, ry, rz });
    }
    flushInto(parent) {
      for (const [matKey, items] of this.buckets.entries()) {
        const mat = stationMats[matKey];
        if (!mat || items.length === 0) continue;
        const inst = new THREE.InstancedMesh(UNIT_BOX, mat, items.length);
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          this.dummy.position.set(it.x, it.y, it.z);
          this.dummy.rotation.set(it.rx, it.ry, it.rz);
          this.dummy.scale.set(it.w, it.h, it.d);
          this.dummy.updateMatrix();
          inst.setMatrixAt(i, this.dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
        // Instances spread far from the group origin: default culling would drop whole zones when zoomed in
        inst.frustumCulled = false;
        parent.add(inst);
      }
    }
  }

  function addMeshBlk(parent, w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(UNIT_BOX, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  /* ==========================================================================
     3. Authentic Minecraft Pixel-Art Astronaut Factory (Steve proportions)
     ========================================================================== */
  const suitMatCache = new Map();
  function getMcSuitMats(accentHex) {
    if (suitMatCache.has(accentHex)) return suitMatCache.get(accentHex);

    const headFront = makePixelTexture(8, (ctx) => {
      ctx.fillStyle = "#e6ebf2";
      ctx.fillRect(0, 0, 8, 8);
      ctx.fillStyle = "#bcc5d1";
      ctx.fillRect(0, 0, 8, 1);
      ctx.fillRect(0, 7, 8, 1);
      ctx.fillStyle = "#161d2b";
      ctx.fillRect(1, 2, 6, 4);
      ctx.fillStyle = "#222e42";
      ctx.fillRect(1, 2, 6, 1);
      ctx.fillStyle = "#8fd3ff";
      ctx.fillRect(2, 4, 1, 1);
      ctx.fillRect(5, 4, 1, 1);
      ctx.fillStyle = "#fff9e8";
      ctx.fillRect(1, 2, 2, 1);
      ctx.fillStyle = accentHex;
      ctx.fillRect(3, 6, 2, 1);
    });
    const headSide = makePixelTexture(8, (ctx) => {
      ctx.fillStyle = "#dde3ec";
      ctx.fillRect(0, 0, 8, 8);
      ctx.fillStyle = "#b5bfcc";
      ctx.fillRect(0, 0, 8, 1);
      ctx.fillRect(0, 7, 8, 1);
      ctx.fillStyle = accentHex;
      ctx.fillRect(2, 3, 4, 3);
      ctx.fillStyle = "#28303e";
      ctx.fillRect(3, 4, 2, 1);
    });
    const headTop = makePixelTexture(8, (ctx) => {
      ctx.fillStyle = "#e6ebf2";
      ctx.fillRect(0, 0, 8, 8);
      ctx.fillStyle = accentHex;
      ctx.fillRect(3, 0, 2, 8);
      ctx.fillStyle = "#c0c8d4";
      ctx.fillRect(0, 0, 8, 1);
      ctx.fillRect(0, 7, 8, 1);
    });
    const torsoFront = makePixelTexture(8, (ctx) => {
      ctx.fillStyle = "#e4e9f0";
      ctx.fillRect(0, 0, 8, 8);
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 0, 8, 1);
      ctx.fillRect(0, 6, 8, 1);
      ctx.fillStyle = "#485263";
      ctx.fillRect(2, 2, 4, 3);
      ctx.fillStyle = "#5eeeff";
      ctx.fillRect(2, 2, 2, 1);
      ctx.fillStyle = "#ff5e5e";
      ctx.fillRect(5, 2, 1, 1);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(3, 4, 2, 1);
    });
    const limbTex = makePixelTexture(8, (ctx) => {
      ctx.fillStyle = "#dfe5ee";
      ctx.fillRect(0, 0, 8, 8);
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 1, 8, 2);
      ctx.fillStyle = "#2c3340";
      ctx.fillRect(0, 6, 8, 2);
    });
    const packTex = makePixelTexture(8, (ctx) => {
      ctx.fillStyle = "#b8c1cf";
      ctx.fillRect(0, 0, 8, 8);
      ctx.fillStyle = "#2a313e";
      ctx.fillRect(3, 0, 2, 8);
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 1, 8, 2);
      ctx.fillStyle = "#56e8ff";
      ctx.fillRect(1, 5, 1, 1);
      ctx.fillRect(6, 5, 1, 1);
    });

    const mSide = new THREE.MeshStandardMaterial({ map: headSide, roughness: 0.45, metalness: 0.12 });
    const mTop = new THREE.MeshStandardMaterial({ map: headTop, roughness: 0.45, metalness: 0.12 });
    const mFront = new THREE.MeshStandardMaterial({ map: headFront, roughness: 0.32, metalness: 0.25 });
    const bundle = {
      headMats: [mSide, mSide, mTop, mSide, mFront, mSide],
      torso: new THREE.MeshStandardMaterial({ map: torsoFront, roughness: 0.48, metalness: 0.1 }),
      limb: new THREE.MeshStandardMaterial({ map: limbTex, roughness: 0.5, metalness: 0.1 }),
      pack: new THREE.MeshStandardMaterial({ map: packTex, roughness: 0.52, metalness: 0.2 })
    };
    suitMatCache.set(accentHex, bundle);
    return bundle;
  }

  function createMinecraftAstronaut(accentHex, scale = 0.038) {
    const p = scale;
    const m = getMcSuitMats(accentHex);
    const root = new THREE.Group();

    const head = new THREE.Group();
    head.position.set(0, 12 * p, 0);
    const headMesh = new THREE.Mesh(UNIT_BOX, m.headMats);
    headMesh.scale.set(8 * p, 8 * p, 8 * p);
    headMesh.position.set(0, 4 * p, 0);
    head.add(headMesh);
    root.add(head);

    addMeshBlk(root, 8 * p, 12 * p, 4 * p, 0, 6 * p, 0, m.torso);
    addMeshBlk(root, 6.5 * p, 9 * p, 3.2 * p, 0, 6.8 * p, -3.5 * p, m.pack);

    const leftArm = new THREE.Group();
    leftArm.position.set(-6 * p, 10 * p, 0);
    addMeshBlk(leftArm, 4 * p, 12 * p, 4 * p, 0, -4 * p, 0, m.limb);
    root.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(6 * p, 10 * p, 0);
    addMeshBlk(rightArm, 4 * p, 12 * p, 4 * p, 0, -4 * p, 0, m.limb);
    root.add(rightArm);

    const leftLeg = new THREE.Group();
    leftLeg.position.set(-2 * p, 0, 0);
    addMeshBlk(leftLeg, 4 * p, 12 * p, 4 * p, 0, -6 * p, 0, m.limb);
    root.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(2 * p, 0, 0);
    addMeshBlk(rightLeg, 4 * p, 12 * p, 4 * p, 0, -6 * p, 0, m.limb);
    root.add(rightLeg);

    return { root, head, leftArm, rightArm, leftLeg, rightLeg };
  }

  /* ==========================================================================
     4. Precision Multi-Ring Deep 3D Black Hole ("光环更加丰富精密")
        - Bottomless Event Horizon Sphere
        - Triple Precision Einstein Photon Rings + 4-Stream Nested Lensing Arches
        - 6-Layer Volumetric & Fine-Grooved Accretion Disk + Ethereal Outer Ring Tracks
        - Subtle Polar Gravitational Mist + 2,400 Multi-Band Orbiting Plasma Motes
     ========================================================================== */
  // Pushed farther back and scaled up so the black hole keeps its apparent size beside the doubled station
  const BH_POS = new THREE.Vector3(60.0, 16.0, -155.0);
  const BH_SCALE = 2.1;
  const BH_RADIUS = 14.4;
  const bhGroup = new THREE.Group();
  bhGroup.position.copy(BH_POS);
  bhGroup.scale.setScalar(BH_SCALE);
  scene.add(bhGroup);

  // Layer A: Bottomless Pitch-Black Event Horizon Sphere (explicit depth occluder)
  const horizonMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    depthWrite: true,
    depthTest: true,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 9.0);
        vec3 rim = vec3(1.0, 0.90, 0.72) * fresnel * 0.46;
        gl_FragColor = vec4(rim, 1.0);
      }
    `
  });
  bhGroup.add(new THREE.Mesh(new THREE.SphereGeometry(BH_RADIUS, 64, 44), horizonMat));

  // Layer B: Intricate Camera-Facing Gravitational Lensing Halo (Triple Photon Rings + Multi-Stream Arches)
  const lensingUniforms = { uTime: { value: 0 } };
  const lensingMat = new THREE.ShaderMaterial({
    uniforms: lensingUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float fbm3(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 3; i++) {
          v += a * noise(p);
          p = p * 2.04 + vec2(13.7, 29.3);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        float tilt = 0.29;
        float ct = cos(tilt), st = sin(tilt);
        vec2 p = vec2(vUv.x * ct + vUv.y * st, -vUv.x * st + vUv.y * ct);
        float r = length(p);
        if (r > 0.995) discard;

        float rEdge = 0.228;
        float ang = atan(p.y, p.x);

        // Multi-speed seamless azimuthal plasma flow along the curved Einstein lensing arcs
        float f1 = ang - uTime * 0.26;
        float f2 = ang * 2.0 - uTime * 0.42;
        float f3 = ang * 3.0 + uTime * 0.18;
        float streamA = fbm3(vec2(cos(f1), sin(f1)) * 2.6 + vec2(r * 7.5, 0.0));
        float streamB = fbm3(vec2(cos(f2), sin(f2)) * 4.2 + vec2(r * 14.0, 2.3));
        float streamC = noise(vec2(cos(f3), sin(f3)) * 6.5 + vec2(r * 22.0, 5.1));

        float outsideShadow = smoothstep(rEdge * 0.975, rEdge * 1.025, r);

        // 1. TRIPLE PRECISION EINSTEIN PHOTON RINGS (widened dark gaps so all 3 rings read distinctly!)
        float ring1 = exp(-pow((r - rEdge * 1.012) * 128.0, 2.0)) * 1.32;
        float ring2 = exp(-pow((r - rEdge * 1.088) * 105.0, 2.0)) * 0.48;
        float ring3 = exp(-pow((r - rEdge * 1.175) * 92.0, 2.0)) * 0.24 * (0.6 + 0.5 * streamB);
        float ringHair = exp(-pow((r - rEdge * 1.320) * 76.0, 2.0)) * 0.16 * streamA;

        // 2. STRATIFIED MULTI-STREAM UPPER & LOWER LENSING ARCHES (crisp dark dust rifts between streams!)
        float upperMask = smoothstep(-0.02, 0.22, p.y);
        float lowerMask = smoothstep(0.015, -0.22, p.y);
        float leftFlareShift = 0.014 * max(-p.x, 0.0);

        float uArc1 = exp(-pow((r - (rEdge * 1.145 + leftFlareShift * 0.5)) / 0.017, 2.0)) * 0.72;
        float uArc2 = exp(-pow((r - (rEdge * 1.245 + leftFlareShift * 0.9)) / 0.026, 2.0)) * 0.76;
        float uArc3 = exp(-pow((r - (rEdge * 1.365 + leftFlareShift * 1.3)) / 0.036, 2.0)) * 0.52;
        float uArc4 = exp(-pow((r - (rEdge * 1.500 + leftFlareShift * 1.6)) / 0.056, 2.0)) * 0.26;
        // Deep relativistic absorption rifts carving crisp separation on the upper-left arch
        float uDarkGap1 = 1.0 - 0.76 * exp(-pow((r - (rEdge * 1.192 + leftFlareShift * 0.7)) / 0.011, 2.0));
        float uDarkGap2 = 1.0 - 0.64 * exp(-pow((r - (rEdge * 1.305 + leftFlareShift * 1.1)) / 0.012, 2.0));
        float upperArch = (uArc1 + uArc2 + uArc3 + uArc4) * uDarkGap1 * uDarkGap2 * upperMask * (0.58 + 0.45 * streamA) * (0.76 + 0.34 * streamB);

        // Lower lensed arch: two crisp nested underside arcs separated by a dark gap
        float lArc1 = exp(-pow((r - rEdge * 1.115) / 0.016, 2.0)) * 0.68;
        float lArc2 = exp(-pow((r - rEdge * 1.220) / 0.028, 2.0)) * 0.42;
        float lDarkGap = 1.0 - 0.65 * exp(-pow((r - rEdge * 1.162) / 0.010, 2.0));
        float lowerArch = (lArc1 + lArc2) * lDarkGap * lowerMask * (0.58 + 0.48 * streamA) * (0.8 + 0.25 * streamC);

        // 3. Relativistic Doppler asymmetry with tighter roll-off so top-left rings stay razor-crisp
        float doppler = 0.68 + 0.36 * smoothstep(-0.36, 0.36, -p.x);
        float throatGlow = exp(-length(p - vec2(-rEdge * 1.18, 0.02)) * 7.6) * 0.16 * outsideShadow;

        // 4. Subtle mystical vertical polar gravitational scatter + deep indigo outer abyssal halo
        float polarAxis = exp(-abs(p.x) * 7.2) * exp(-abs(p.y) * 2.8) * outsideShadow * 0.14;
        float nearCorona = exp(-(r - rEdge) * 7.8) * outsideShadow * 0.18 * doppler;
        float deepMist = exp(-(r - rEdge) * 2.3) * outsideShadow * 0.36;

        // Rich astrophysical color grading
        vec3 colIndigo = vec3(0.09, 0.15, 0.34);
        vec3 colBronze = vec3(0.66, 0.42, 0.22);
        vec3 colGold = vec3(0.96, 0.80, 0.56);
        vec3 colIvory = vec3(1.0, 0.96, 0.88);
        vec3 colIce = vec3(0.70, 0.82, 1.0);

        float archLum = (upperArch * 0.68 + lowerArch * 0.82 + throatGlow) * doppler;
        archLum = archLum / (1.0 + 0.52 * archLum);

        float ringLum = (ring1 + ring2 + ring3 + ringHair) * doppler;
        ringLum = ringLum / (1.0 + 0.36 * ringLum);

        vec3 archCol = mix(colBronze, colGold, smoothstep(0.06, 0.54, archLum));
        archCol = mix(archCol, colIvory, smoothstep(0.55, 1.02, archLum));

        vec3 col = colIndigo * (deepMist + polarAxis * 0.6)
                 + colIce * polarAxis * 0.35
                 + colBronze * nearCorona * 0.72
                 + archCol * archLum
                 + colIvory * ringLum;

        float quadFade = pow(smoothstep(0.985, 0.30, r), 1.8);
        vec3 outCol = col * quadFade;
        float outAlpha = clamp(max(outCol.r, max(outCol.g, outCol.b)), 0.0, 1.0);
        gl_FragColor = vec4(outCol, outAlpha);
      }
    `
  });
  const lensingPlane = new THREE.Mesh(new THREE.PlaneGeometry(BH_RADIUS * 8.8, BH_RADIUS * 8.8), lensingMat);
  bhGroup.add(lensingPlane);

  // Layer C: 6-Layer Precision Volumetric Accretion Disk & Fine Outer Ring Tracks
  const diskTiltGroup = new THREE.Group();
  diskTiltGroup.rotation.set(0.24, 0.0, 0.29);
  bhGroup.add(diskTiltGroup);

  function createAccretionDiskMat(cfg) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: cfg.speed },
        uOpacity: { value: cfg.opacity },
        uSeed: { value: cfg.seed },
        uRin: { value: cfg.rIn },
        uRout: { value: cfg.rOut },
        uFreq: { value: cfg.freq },
        uCoreCol: { value: new THREE.Color(cfg.coreCol) },
        uMidCol: { value: new THREE.Color(cfg.midCol) },
        uOuterCol: { value: new THREE.Color(cfg.outerCol) }
      },
      transparent: true,
      depthWrite: false,
      blending: cfg.additive ? THREE.CustomBlending : THREE.NormalBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.SrcAlphaFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vLocalPos;
        void main() {
          vLocalPos = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec2 vLocalPos;
        uniform float uTime;
        uniform float uSpeed;
        uniform float uOpacity;
        uniform float uSeed;
        uniform float uRin;
        uniform float uRout;
        uniform float uFreq;
        uniform vec3 uCoreCol;
        uniform vec3 uMidCol;
        uniform vec3 uOuterCol;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float fbm3(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 3; i++) {
            v += a * noise(p);
            p = p * 2.03 + vec2(11.3, 27.1);
            a *= 0.5;
          }
          return v;
        }

        void main() {
          float r = length(vLocalPos);
          if (r < uRin || r > uRout) discard;

          float rn = (r - uRin) / (uRout - uRin);
          float innerFade = smoothstep(0.0, 0.06, rn);
          float outerFade = pow(1.0 - rn, 1.75);

          // Seamless Keplerian differential rotation
          float phi = atan(vLocalPos.y, vLocalPos.x);
          float omega = (0.76 / pow(rn + 0.16, 1.12)) * uSpeed;
          float fp = phi - uTime * omega + uSeed;

          vec2 d1 = vec2(cos(fp), sin(fp));
          vec2 d2 = vec2(cos(fp * 2.0 + rn * 6.5), sin(fp * 2.0 + rn * 6.5));
          vec2 d3 = vec2(cos(fp * 3.0 - rn * 9.5), sin(fp * 3.0 - rn * 9.5));

          // Precision concentric multi-harmonic ring tracks + sheared plasma filaments (band-limited!)
          float swirl = fbm3(vec2(rn * 6.0, uSeed) + d1 * 2.1);
          float fineTracks = 0.5 + 0.5 * sin(rn * uFreq + swirl * 3.8 - uTime * 0.42);
          float midTracks = 0.5 + 0.5 * sin(rn * (uFreq * 0.48) - swirl * 2.6);
          float microGap = smoothstep(0.12, 0.85, 0.5 + 0.5 * sin(rn * (uFreq * 1.45) + swirl * 1.9));
          float plasma = fbm3(vec2(rn * 9.0, swirl * 1.8) + d2 * 2.6);
          float dustCut = smoothstep(0.18, 0.80, fbm3(vec2(rn * 11.0, 2.4) + d3 * 2.2));

          // Subtle Cassini-like relativistic resonance dark divisions for jaw-dropping ring precision
          float div1 = 1.0 - 0.62 * exp(-pow((rn - 0.28) / 0.016, 2.0));
          float div2 = 1.0 - 0.52 * exp(-pow((rn - 0.56) / 0.020, 2.0));
          float div3 = 1.0 - 0.45 * exp(-pow((rn - 0.78) / 0.014, 2.0));
          float divisions = div1 * div2 * div3;

          float doppler = 0.58 + 0.56 * smoothstep(-26.0, 28.0, -vLocalPos.x);
          float innerHot = exp(-rn * 7.5);

          float trackProfile = mix(0.26, 1.0, fineTracks * 0.45 + midTracks * 0.35 + microGap * 0.20);
          float structure = (0.30 + 0.86 * plasma) * trackProfile * divisions;
          float lum = (structure * (0.44 + 0.76 * dustCut) + innerHot * 1.05) * doppler;
          lum = lum / (1.0 + 0.38 * lum);

          vec3 col = mix(uOuterCol, uMidCol, smoothstep(0.04, 0.48, lum * 0.62 + (1.0 - rn) * 0.22));
          col = mix(col, uCoreCol, smoothstep(0.54, 1.12, lum * 0.68 + innerHot * 0.45));
          col *= lum * 1.06;

          float alpha = clamp(innerFade * outerFade * (0.22 + 0.74 * structure * dustCut + innerHot * 0.45) * uOpacity, 0.0, 0.94);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  const diskMats = [];
  [
    // 1. Innermost ultra-hot braided ISCO ring
    { rIn: 14.9, rOut: 27.0, y: 0.05, speed: 1.35, opacity: 0.86, seed: 2.1, freq: 34.0, coreCol: 0xfff8ea, midCol: 0xf2c685, outerCol: 0x734b28, additive: true },
    // 2. Lower dark absorbing smoky dust belt (gives deep contrast grooves!)
    { rIn: 15.2, rOut: 62.0, y: -1.15, speed: 0.44, opacity: 0.82, seed: 1.1, freq: 30.0, coreCol: 0xc9965c, midCol: 0x4d3320, outerCol: 0x0a0f1e, additive: false },
    // 3. Primary multi-track detailed accretion disk
    { rIn: 15.1, rOut: 64.0, y: -0.20, speed: 0.72, opacity: 0.86, seed: 3.7, freq: 44.0, coreCol: 0xfff2d6, midCol: 0xc98c4a, outerCol: 0x181f36, additive: true },
    // 4. Upper billowing champagne plasma crown
    { rIn: 15.4, rOut: 58.0, y: 0.48, speed: 0.96, opacity: 0.62, seed: 7.4, freq: 36.0, coreCol: 0xfff8ea, midCol: 0xe3b476, outerCol: 0x222a45, additive: true },
    // 5. High translucent wispy plasma veil
    { rIn: 16.5, rOut: 52.0, y: 1.25, speed: 0.58, opacity: 0.30, seed: 11.9, freq: 24.0, coreCol: 0xffe4b8, midCol: 0x8f6642, outerCol: 0x10182d, additive: true },
    // 6. Wide whisper-thin ethereal outer Saturn-like ring tracks fading into abyssal indigo
    { rIn: 36.0, rOut: 78.0, y: 0.0, speed: 0.28, opacity: 0.44, seed: 16.3, freq: 58.0, coreCol: 0xd8c3a5, midCol: 0x5c6f9c, outerCol: 0x090f22, additive: true }
  ].forEach((cfg) => {
    const mat = createAccretionDiskMat(cfg);
    diskMats.push(mat);
    const geo = new THREE.RingGeometry(cfg.rIn - 0.1, cfg.rOut + 0.1, 144, 16);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = Math.PI * 0.5;
    mesh.position.y = cfg.y;
    diskTiltGroup.add(mesh);
  });

  /* ==========================================================================
     5. Deep Pinpoint Starfield & 2,400 Multi-Band Orbiting Plasma Motes
     ========================================================================== */
  const starCount = 1900;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const randStar = seededRand(2026);
  for (let i = 0; i < starCount; i++) {
    const theta = randStar() * Math.PI * 2;
    const phi = Math.acos(2 * randStar() - 1);
    const dist = 320 + randStar() * 260;
    starPos[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = dist * Math.cos(phi);
    starPos[i * 3 + 2] = dist * Math.sin(phi) * Math.sin(theta);

    const bright = 0.32 + randStar() * 0.68;
    const warm = randStar() > 0.42;
    starCol[i * 3] = bright * (warm ? 1.0 : 0.78);
    starCol[i * 3 + 1] = bright * (warm ? 0.95 : 0.87);
    starCol[i * 3 + 2] = bright * (warm ? 0.86 : 1.0);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));
  scene.add(
    new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 2.5,
        fog: false,
        map: softGlowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.86,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    )
  );

  // 2,400 orbiting plasma dust motes braided tightly along disk tracks + station local motes
  const dustCount = 2400;
  const dustPos = new Float32Array(dustCount * 3);
  const dustData = [];
  const randDust = seededRand(909);
  for (let i = 0; i < dustCount; i++) {
    if (i < 160) {
      // Kept strictly around the left/lower space station volume so black hole shadow stays 100% pure!
      const x = -34 + randDust() * 24;
      const y = -13 + randDust() * 16;
      const z = -8 + randDust() * 18;
      dustPos[i * 3] = x;
      dustPos[i * 3 + 1] = y;
      dustPos[i * 3 + 2] = z;
      dustData.push({ fg: true, x, y, z, vx: 0.12 + randDust() * 0.14, phase: randDust() * 6.28 });
    } else {
      // Braided into 3 distinct concentric ring streams around the black hole
      const band = i % 3;
      const r =
        band === 0
          ? 17.5 + randDust() * 14.0
          : band === 1
          ? 30.0 + randDust() * 22.0
          : 48.0 + randDust() * 26.0;
      const angle = randDust() * Math.PI * 2;
      const yOff = (randDust() - 0.5) * (0.26 + (r - 17.5) * 0.022);
      const speed = (0.36 + randDust() * 0.22) / Math.pow(r * 0.08, 1.15);
      dustData.push({ fg: false, r, angle, yOff, speed });
    }
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  scene.add(
    new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        color: 0xffe0b2,
        size: 0.9,
        fog: false,
        map: softGlowTex,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    )
  );

  /* ==========================================================================
     6. Physically Cohesive Lighting (Warm Black Hole Rim + Deep Shadow Side)
     ========================================================================== */
  scene.add(new THREE.HemisphereLight(0x3a527c, 0x060811, 0.34));

  const bhSunLight = new THREE.DirectionalLight(0xffcf88, 3.25);
  bhSunLight.position.set(60, 26, -150);
  scene.add(bhSunLight);

  const coolFill = new THREE.DirectionalLight(0x4a6da8, 0.48);
  coolFill.position.set(-28, 10, 32);
  scene.add(coolFill);

  const bhBounceLight = new THREE.PointLight(0xffb860, 3.0, 110);
  bhBounceLight.position.set(22, 4, -22);
  scene.add(bhBounceLight);

  const hangarLight = new THREE.PointLight(0xffc96b, 2.8, 34);
  hangarLight.position.set(-23.5, -2.0, 8.0);
  scene.add(hangarLight);

  const coreCyanLight = new THREE.PointLight(0x4be3ff, 2.2, 30);
  coreCyanLight.position.set(-10.5, -2.0, 6.0);
  scene.add(coreCyanLight);

  /* ==========================================================================
     7. COLOSSAL DETAILED MINECRAFT ORBITAL MEGASTRUCTURE (~52 units wide!)
        Uses VoxelBatcher (InstancedMesh) for >1,300 crisp blocks at 60 FPS!
     ========================================================================== */
  const stationRoot = new THREE.Group();
  stationRoot.position.set(-10.2, -1.2, 4.2);
  stationRoot.rotation.set(0.12, 0.22, -0.05);
  scene.add(stationRoot);

  const mainBatch = new VoxelBatcher();

  // --- 7A. Towering 26-Unit Multi-Tier Central Citadel Spire ---
  // Core armored column with exterior vertical structural buttresses & cooling ribs
  mainBatch.add("hull", 3.8, 16.0, 3.8, 0, 0, 0);
  mainBatch.add("dark", 4.4, 1.1, 4.4, 0, 4.2, 0);
  mainBatch.add("dark", 4.4, 1.1, 4.4, 0, -4.2, 0);
  mainBatch.add("dark", 4.2, 0.8, 4.2, 0, 0.2, 0);
  // Multi-deck glowing lantern windows
  [2.4, -1.6, -5.6].forEach((wy) => {
    mainBatch.add("windowBand", 4.05, 1.45, 4.05, 0, wy, 0);
  });
  // 4 Heavy corner armor buttresses + copper fuel conduits running vertically up the spire
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    mainBatch.add("truss", 0.85, 15.2, 0.85, sx * 2.2, 0, sz * 2.2);
    mainBatch.add("copper", 0.36, 14.0, 0.36, sx * 2.05, -0.5, sz * 1.15);
    mainBatch.add("hazard", 0.95, 0.42, 0.95, sx * 2.2, 5.2, sz * 2.2);
    mainBatch.add("hazard", 0.95, 0.42, 0.95, sx * 2.2, -5.2, sz * 2.2);
  });

  // Exterior Glass Elevator Shaft on front (+Z) of Spire (animated pod rides inside!)
  mainBatch.add("dark", 1.35, 14.5, 0.25, 0, 0.5, 2.32);
  mainBatch.add("glass", 1.1, 14.0, 0.85, 0, 0.5, 2.65);
  for (let ey = -6; ey <= 7; ey += 2.6) {
    mainBatch.add("truss", 1.35, 0.22, 1.05, 0, ey, 2.65);
  }
  const elevatorPod = addMeshBlk(stationRoot, 0.88, 1.15, 0.72, 0, 0, 2.68, stationMats.warmGlow);

  // Grand 3-Tier Upper Observatory Citadel Crown (y = 7.2 .. 13.8)
  mainBatch.add("dark", 6.2, 1.1, 6.2, 0, 7.6, 0);
  mainBatch.add("hazard", 6.4, 0.28, 6.4, 0, 8.2, 0);
  // Cantilevered Observation Terraces with railing blocks
  mainBatch.add("hull", 5.6, 1.6, 5.6, 0, 9.1, 0);
  mainBatch.add("windowBand", 5.8, 1.05, 5.8, 0, 9.1, 0);
  mainBatch.add("glass", 4.6, 1.4, 4.6, 0, 10.6, 0);
  mainBatch.add("dark", 4.8, 0.45, 4.8, 0, 11.4, 0);
  mainBatch.add("hull", 3.2, 1.1, 3.2, 0, 12.1, 0);
  mainBatch.add("windowBand", 3.35, 0.65, 3.35, 0, 12.1, 0);
  mainBatch.add("dark", 2.0, 0.8, 2.0, 0, 13.0, 0);

  // Forest of Communications Masts, Dish Towers & Sensor Needles on Citadel Roof
  [
    [-1.8, 11.8, 1.6, 4.4],
    [1.8, 11.8, -1.6, 3.8],
    [-1.2, 13.6, -1.0, 4.8],
    [1.1, 13.6, 1.1, 3.4]
  ].forEach(([mx, my, mz, mh]) => {
    mainBatch.add("truss", 0.28, mh, 0.28, mx, my + mh * 0.5, mz);
    mainBatch.add("hull", 0.65, 0.25, 0.65, mx, my + mh * 0.65, mz);
  });

  // Rotating Main Deep-Space Dish Array on Spire Peak
  const mainRadar = new THREE.Group();
  mainRadar.position.set(0, 13.5, 0);
  addMeshBlk(mainRadar, 0.45, 1.4, 0.45, 0, 0.6, 0, stationMats.dark);
  addMeshBlk(mainRadar, 3.2, 1.55, 0.26, 0, 1.55, 0.4, stationMats.hull);
  addMeshBlk(mainRadar, 2.4, 1.0, 0.3, 0, 1.55, 0.48, stationMats.gold);
  addMeshBlk(mainRadar, 0.25, 0.25, 1.3, 0, 1.55, 1.1, stationMats.cyanGlow);
  stationRoot.add(mainRadar);

  // Lower Fusion Reactor Core, 4 Giant Gold-Foil Cryo Tanks & Thermal Radiator Fins (y = -7.5 .. -13.5)
  mainBatch.add("dark", 5.2, 1.3, 5.2, 0, -8.2, 0);
  mainBatch.add("cyanGlow", 3.6, 2.8, 3.6, 0, -10.1, 0);
  for (let cy = -9.1; cy <= -11.1; cy += 0.95) {
    mainBatch.add("truss", 4.4, 0.32, 4.4, 0, cy, 0);
  }
  mainBatch.add("dark", 2.8, 1.4, 2.8, 0, -12.1, 0);
  mainBatch.add("copper", 1.8, 1.2, 1.8, 0, -13.2, 0);
  // 4 Massive Voxel Gold-Foil Fuel Tanks clustered around lower core
  [[-3.1, 0], [3.1, 0], [0, -3.1], [0, 3.1]].forEach(([tx, tz]) => {
    mainBatch.add("truss", 1.6, 0.5, 0.5, tx * 0.55, -9.2, tz * 0.55);
    mainBatch.add("gold", 2.0, 2.8, 2.0, tx, -9.6, tz);
    mainBatch.add("dark", 2.15, 0.4, 2.15, tx, -8.4, tz);
    mainBatch.add("dark", 2.15, 0.4, 2.15, tx, -10.8, tz);
    mainBatch.add("copper", 0.45, 2.4, 0.45, tx * 0.72, -7.8, tz * 0.72);
  });
  // Slatted Radiator Fin Wings jutting below the reactor
  [-1, 1].forEach((side) => {
    mainBatch.add("radiator", 4.8, 2.2, 0.14, side * 4.6, -11.6, 0);
    mainBatch.add("copper", 5.0, 0.24, 0.28, side * 4.6, -10.5, 0);
  });

  // --- 7B. DOUBLE Counter-Rotating Centrifugal Habitation Rings! ---
  // Outer Giant Ring (24 detailed Minecraft segments, radius 11.2!)
  const outerRing = new THREE.Group();
  outerRing.position.set(0, 0.8, 0);
  stationRoot.add(outerRing);

  const outerRingBatch = new VoxelBatcher();
  const OUTER_SEGS = 24;
  const OUTER_R = 11.2;
  for (let i = 0; i < OUTER_SEGS; i++) {
    const a = (i / OUTER_SEGS) * Math.PI * 2;
    const cx = Math.cos(a) * OUTER_R;
    const cz = Math.sin(a) * OUTER_R;
    const rotY = -a;

    // Double-decker armored Minecraft residential torus block
    outerRingBatch.add("hull", 2.2, 2.8, 3.1, cx, 0, cz, 0, rotY, 0);
    outerRingBatch.add("dark", 2.42, 0.42, 3.2, cx, 1.32, cz, 0, rotY, 0);
    outerRingBatch.add("dark", 2.42, 0.42, 3.2, cx, -1.32, cz, 0, rotY, 0);
    outerRingBatch.add("windowBand", 2.38, 0.82, 2.5, cx, 0.52, cz, 0, rotY, 0);
    outerRingBatch.add("windowBand", 2.38, 0.82, 2.5, cx, -0.52, cz, 0, rotY, 0);

    // Every 2nd segment: exterior observation balcony / solar sub-fin / copper tank greeble!
    if (i % 2 === 0) {
      const gx = Math.cos(a) * (OUTER_R + 1.45);
      const gz = Math.sin(a) * (OUTER_R + 1.45);
      outerRingBatch.add("truss", 0.9, 2.2, 0.8, gx, 0, gz, 0, rotY, 0);
      outerRingBatch.add("glass", 0.75, 1.1, 1.4, gx, 0.2, gz, 0, rotY, 0);
    } else {
      const rx = Math.cos(a) * (OUTER_R + 1.32);
      const rz = Math.sin(a) * (OUTER_R + 1.32);
      outerRingBatch.add("copper", 0.45, 1.6, 0.45, rx, -0.3, rz, 0, rotY, 0);
      outerRingBatch.add("radiator", 0.9, 0.14, 1.8, rx, 1.45, rz, 0, rotY, 0);
    }

    // 6 Giant Radial Spoke Tunnels with illuminated conduits connecting Outer Ring to Spire
    if (i % 4 === 0) {
      const mx = Math.cos(a) * (OUTER_R * 0.5);
      const mz = Math.sin(a) * (OUTER_R * 0.5);
      outerRingBatch.add("truss", OUTER_R - 3.2, 1.05, 1.15, mx, 0, mz, 0, rotY, 0);
      outerRingBatch.add("hull", OUTER_R - 3.6, 0.38, 0.55, mx, 0.62, mz, 0, rotY, 0);
      outerRingBatch.add("cyanGlow", OUTER_R - 4.0, 0.22, 0.22, mx, -0.55, mz, 0, rotY, 0);
    }
  }
  outerRingBatch.flushInto(outerRing);

  // Inner Counter-Rotating Science Ring (16 segments, radius 6.4, spins OPPOSITE direction!)
  const innerRing = new THREE.Group();
  innerRing.position.set(0, 3.8, 0);
  stationRoot.add(innerRing);

  const innerRingBatch = new VoxelBatcher();
  const INNER_SEGS = 16;
  const INNER_R = 6.4;
  for (let i = 0; i < INNER_SEGS; i++) {
    const a = (i / INNER_SEGS) * Math.PI * 2;
    const cx = Math.cos(a) * INNER_R;
    const cz = Math.sin(a) * INNER_R;
    const rotY = -a;
    innerRingBatch.add("dark", 1.35, 1.35, 2.65, cx, 0, cz, 0, rotY, 0);
    innerRingBatch.add("glass", 1.46, 0.65, 2.0, cx, 0, cz, 0, rotY, 0);
    if (i % 2 === 0) {
      innerRingBatch.add("cyanGlow", 1.52, 0.22, 1.2, cx, -0.58, cz, 0, rotY, 0);
    }
    if (i % 4 === 0) {
      const mx = Math.cos(a) * (INNER_R * 0.5);
      const mz = Math.sin(a) * (INNER_R * 0.5);
      innerRingBatch.add("truss", INNER_R - 2.6, 0.65, 0.72, mx, 0, mz, 0, rotY, 0);
    }
  }
  innerRingBatch.flushInto(innerRing);

  // --- 7C. Colossal 42-Unit Industrial Backbone Truss, Pipelines & Radiator Spine ---
  mainBatch.add("truss", 42.0, 1.35, 1.55, 0, -4.4, 0);
  mainBatch.add("dark", 39.0, 0.34, 2.05, 0, -3.55, 0); // Illuminated spine catwalk deck
  mainBatch.add("cyanGlow", 38.0, 0.26, 0.26, 0, -4.4, 0.92);
  mainBatch.add("cyanGlow", 38.0, 0.26, 0.26, 0, -4.4, -0.92);
  mainBatch.add("copper", 36.0, 0.32, 0.32, 0, -5.25, 0.55);
  mainBatch.add("copper", 36.0, 0.32, 0.32, 0, -5.25, -0.55);
  // Repeating truss collar ribs & underslung radiator banks along the 42-unit spine
  for (let sx = -18; sx <= 18; sx += 3.0) {
    if (Math.abs(sx) < 3.5) continue;
    mainBatch.add("dark", 0.48, 1.85, 2.25, sx, -4.4, 0);
    if (sx % 6 === 0) {
      mainBatch.add("hazard", 0.54, 0.36, 2.32, sx, -3.55, 0);
      mainBatch.add("radiator", 2.2, 2.6, 0.14, sx, -6.6, 0);
    }
  }

  // --- 7D. Port-Side Expanded Heavy Drydock Hangar Bay (x = -19.5 .. -8.5) ---
  const hangar = new THREE.Group();
  hangar.position.set(-14.2, -3.2, 2.4);
  stationRoot.add(hangar);

  const hangarBatch = new VoxelBatcher();
  // Massive armored flight deck + hazard perimeter + glowing dual runway strips
  hangarBatch.add("dark", 11.4, 0.78, 8.2, 0, -0.75, 0);
  hangarBatch.add("truss", 11.0, 0.9, 7.6, 0, -1.55, 0);
  hangarBatch.add("hazard", 11.6, 0.28, 0.52, 0, -0.45, 4.12);
  hangarBatch.add("hazard", 11.6, 0.28, 0.52, 0, -0.45, -4.12);
  hangarBatch.add("hazard", 0.52, 0.28, 8.2, -5.75, -0.45, 0);
  for (let rx = -4.6; rx <= 4.6; rx += 1.55) {
    hangarBatch.add("cyanGlow", 0.62, 0.08, 0.2, rx, -0.32, 1.9);
    hangarBatch.add("cyanGlow", 0.62, 0.08, 0.2, rx, -0.32, -1.9);
  }
  // Colossal 4-Arch Overhead Gantry Frame
  [-5.0, -1.65, 1.65, 5.0].forEach((gx) => {
    hangarBatch.add("truss", 0.62, 5.4, 0.62, gx, 2.2, -3.7);
    hangarBatch.add("truss", 0.62, 5.4, 0.62, gx, 2.2, 3.7);
    hangarBatch.add("truss", 0.68, 0.62, 8.0, gx, 4.9, 0);
  });
  hangarBatch.add("hull", 11.0, 0.48, 1.5, 0, 5.25, -3.4);
  hangarBatch.add("hull", 11.0, 0.48, 1.2, 0, 5.25, 3.4);
  hangarBatch.add("copper", 10.6, 0.35, 0.35, 0, 4.5, -3.9);

  // Multi-Story Hangar Control Tower + Exterior Staircase & Radar
  hangarBatch.add("hull", 3.0, 4.2, 2.8, -4.2, 1.65, -2.5);
  hangarBatch.add("windowBand", 3.16, 1.0, 2.96, -4.2, 2.7, -2.5);
  hangarBatch.add("glass", 2.6, 0.9, 2.4, -4.2, 3.8, -2.5);
  hangarBatch.add("dark", 3.2, 0.35, 3.0, -4.2, 4.35, -2.5);

  // Bustling Cargo Yard (stacked Minecraft wooden crates, fuel barrels & energy cores)
  [
    [-3.2, 0.2, 2.6, "crate", 1.1],
    [-2.0, 0.2, 2.7, "crate", 1.1],
    [-2.6, 1.25, 2.65, "crate", 0.98],
    [-0.7, 0.15, 2.85, "gold", 0.95],
    [3.8, 0.16, 2.75, "cyanGlow", 0.92],
    [3.8, 0.16, -2.75, "cyanGlow", 0.92],
    [2.7, 0.16, -2.85, "crate", 0.95],
    [1.6, 0.16, -2.8, "copper", 0.9]
  ].forEach(([x, y, z, mat, sz]) => {
    hangarBatch.add(mat, sz, sz, sz, x, y, z);
  });

  // Docked Heavy Minecraft Cargo Freighter parked inside the Hangar!
  hangarBatch.add("hull", 4.4, 1.55, 2.35, -0.4, 0.9, -0.2);
  hangarBatch.add("dark", 1.4, 1.05, 1.85, 2.4, 0.8, -0.2);
  hangarBatch.add("warmGlow", 0.4, 0.65, 1.55, 3.05, 0.9, -0.2);
  hangarBatch.add("dark", 1.8, 0.28, 4.4, -0.8, 0.55, -0.2);
  hangarBatch.add("dark", 0.8, 0.85, 0.85, -2.9, 0.9, -0.85);
  hangarBatch.add("dark", 0.8, 0.85, 0.85, -2.9, 0.9, 0.45);
  hangarBatch.add("cyanGlow", 0.22, 0.55, 0.55, -3.35, 0.9, -0.85);
  hangarBatch.add("cyanGlow", 0.22, 0.55, 0.55, -3.35, 0.9, 0.45);
  hangarBatch.add("hazard", 3.2, 0.24, 0.28, -0.4, -0.1, 0.85);
  hangarBatch.add("hazard", 3.2, 0.24, 0.28, -0.4, -0.1, -1.25);

  hangarBatch.flushInto(hangar);

  // Moving Overhead Gantry Crane inside Hangar
  const craneCarriage = new THREE.Group();
  craneCarriage.position.set(0, 4.45, 0);
  addMeshBlk(craneCarriage, 1.1, 0.55, 1.7, 0, 0, 0, stationMats.hazard);
  const craneCable = addMeshBlk(craneCarriage, 0.12, 1.9, 0.12, 0, -1.0, 0, stationMats.truss);
  const cranePayload = addMeshBlk(craneCarriage, 0.88, 0.88, 0.88, 0, -2.0, 0, stationMats.cyanGlow);
  hangar.add(craneCarriage);

  // Incoming Hovering Mini Shuttle Pod slowly maneuvering toward the Hangar Bay!
  const incomingShuttle = new THREE.Group();
  addMeshBlk(incomingShuttle, 2.2, 0.95, 1.35, 0, 0, 0, stationMats.hull);
  addMeshBlk(incomingShuttle, 0.75, 0.65, 1.05, 1.35, -0.05, 0, stationMats.dark);
  addMeshBlk(incomingShuttle, 0.25, 0.4, 0.85, 1.7, 0.02, 0, stationMats.warmGlow);
  addMeshBlk(incomingShuttle, 0.9, 0.18, 2.5, -0.25, -0.15, 0, stationMats.hazard);
  addMeshBlk(incomingShuttle, 0.2, 0.45, 0.45, -1.18, 0, -0.35, stationMats.cyanGlow);
  addMeshBlk(incomingShuttle, 0.2, 0.45, 0.45, -1.18, 0, 0.35, stationMats.cyanGlow);
  stationRoot.add(incomingShuttle);

  // --- 7E. Starboard Under-Construction Drydock Scaffold & Half-Built Module (x = +9.5 .. +17.5) ---
  // Open steel girder cube where astronauts are actively assembling a new orbital module!
  const scX = 12.6, scY = -1.6, scZ = 1.6;
  // Open scaffold corner columns & beams
  [-3.2, 3.2].forEach((ox) => {
    [-2.4, 2.4].forEach((oz) => {
      mainBatch.add("truss", 0.44, 5.4, 0.44, scX + ox, scY, scZ + oz);
    });
    mainBatch.add("hazard", 0.48, 0.35, 5.2, scX + ox, scY + 2.6, scZ);
    mainBatch.add("hazard", 0.48, 0.35, 5.2, scX + ox, scY - 2.6, scZ);
  });
  [-2.4, 2.4].forEach((oz) => {
    mainBatch.add("truss", 6.8, 0.4, 0.4, scX, scY + 2.6, scZ + oz);
    mainBatch.add("truss", 6.8, 0.4, 0.4, scX, scY - 2.6, scZ + oz);
  });
  // Half-finished interior module (exposed golden core + partial hull plating + cyan energy ribs!)
  mainBatch.add("gold", 3.4, 2.4, 2.6, scX - 0.6, scY - 0.4, scZ);
  mainBatch.add("hull", 2.0, 2.7, 2.9, scX - 1.4, scY - 0.3, scZ);
  mainBatch.add("cyanGlow", 2.2, 0.45, 2.8, scX + 1.1, scY - 0.2, scZ);
  mainBatch.add("truss", 2.4, 2.4, 2.6, scX + 1.4, scY - 0.3, scZ);

  // --- 7F. Six Enormous Multi-Tier Solar Wing Farms ---
  const solarWings = [];
  function buildMegaSolarArray(xPos, yPos, zPos, scaleY = 1.0) {
    const array = new THREE.Group();
    array.position.set(xPos, yPos, zPos);
    const sb = new VoxelBatcher();
    sb.add("dark", 1.25, 1.45, 1.45, 0, 0, 0);
    [-1, 1].forEach((dirY) => {
      [-1.5, 1.5].forEach((offsetX) => {
        sb.add("solar", 2.35, 9.6 * scaleY, 0.12, offsetX, dirY * 5.6 * scaleY, 0);
        sb.add("gold", 0.24, 10.2 * scaleY, 0.26, offsetX, dirY * 5.3 * scaleY, 0);
        // Cross struts along the massive solar blade
        [-2.8, 0, 2.8].forEach((cy) => {
          sb.add("dark", 2.48, 0.22, 0.22, offsetX, dirY * (5.6 * scaleY + cy * scaleY * 0.7), 0);
        });
      });
    });
    sb.flushInto(array);
    stationRoot.add(array);
    solarWings.push(array);
  }
  buildMegaSolarArray(17.8, -4.4, 0, 1.12);
  buildMegaSolarArray(21.8, -4.4, 0, 0.95);
  buildMegaSolarArray(-21.2, -4.4, -1.0, 0.95);
  buildMegaSolarArray(11.5, -4.4, -4.6, 0.78);

  /* ==========================================================================
     7H. EXPANSION — Doubled Megastructure (~110 units) with 7 New Zones
         Biodome Farm · Habitat Tower B + Ring · Foundry · Capital Shipyard ·
         Deep-Space Telescope · Front Spaceport Ring · End-Cap Comms Citadels
     ========================================================================== */
  // --- New Minecraft pixel textures ---
  const texFarm = makePixelTexture(16, (ctx, s) => {
    const r = seededRand(141);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        if (y % 4 === 3) {
          ctx.fillStyle = r() > 0.5 ? "#3b2414" : "#563620";
        } else {
          const t = r();
          ctx.fillStyle = t > 0.82 ? "#d9c25a" : t > 0.5 ? "#62b23c" : t > 0.22 ? "#4c9631" : "#3a7a26";
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }, 3, 1);

  const texLeaves = makePixelTexture(16, (ctx, s) => {
    const r = seededRand(167);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const t = r();
        ctx.fillStyle = t > 0.78 ? "#7fcf4e" : t > 0.45 ? "#4f9a32" : t > 0.18 ? "#3c7d27" : "#264f1a";
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const texLog = makePixelTexture(16, (ctx, s) => {
    const r = seededRand(181);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        ctx.fillStyle = x % 4 === 0 ? "#4a3220" : r() > 0.5 ? "#6e4c2e" : "#5d3f25";
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  function drawCobble(ctx, s, seed) {
    const r = seededRand(seed);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const v = Math.floor(98 + (r() - 0.5) * 44);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = "#3c3f45";
    ctx.fillRect(0, 4, s, 1);
    ctx.fillRect(0, 10, s, 1);
    ctx.fillRect(5, 0, 1, 4);
    ctx.fillRect(11, 5, 1, 5);
    ctx.fillRect(3, 11, 1, 5);
  }
  const texStone = makePixelTexture(16, (ctx, s) => drawCobble(ctx, s, 199));

  // Minecraft furnace: cobble body + glowing mouth (separate emissive mask so only the mouth glows)
  const texFurnace = makePixelTexture(16, (ctx, s) => {
    drawCobble(ctx, s, 211);
    ctx.fillStyle = "#1c1d21";
    ctx.fillRect(3, 7, 10, 7);
    ctx.fillStyle = "#ff9a3c";
    ctx.fillRect(4, 9, 8, 4);
    ctx.fillStyle = "#ffe08a";
    ctx.fillRect(5, 11, 6, 2);
  });
  const texFurnaceGlow = makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(4, 9, 8, 4);
  });

  const texLava = makePixelTexture(16, (ctx, s) => {
    const r = seededRand(223);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const t = r();
        ctx.fillStyle = t > 0.72 ? "#ffe08a" : t > 0.36 ? "#ff9a2e" : "#d9531a";
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const texVent = makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = "#2a3039";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#11151b";
    for (let y = 3; y < 14; y += 2) ctx.fillRect(2, y, 12, 1);
    ctx.fillStyle = "#5a6475";
    ctx.fillRect(0, 0, s, 1);
    ctx.fillRect(0, s - 1, s, 1);
    ctx.fillRect(0, 0, 1, s);
    ctx.fillRect(s - 1, 0, 1, s);
  });

  stationMats.farm = new THREE.MeshStandardMaterial({ map: texFarm, roughness: 0.92, metalness: 0.0 });
  stationMats.leaves = new THREE.MeshStandardMaterial({ map: texLeaves, roughness: 0.88, metalness: 0.0 });
  stationMats.log = new THREE.MeshStandardMaterial({ map: texLog, roughness: 0.9, metalness: 0.0 });
  stationMats.stone = new THREE.MeshStandardMaterial({ map: texStone, roughness: 0.86, metalness: 0.05 });
  stationMats.furnace = new THREE.MeshStandardMaterial({
    map: texFurnace,
    emissiveMap: texFurnaceGlow,
    emissive: 0xff7a24,
    emissiveIntensity: 1.4,
    roughness: 0.82
  });
  stationMats.lava = new THREE.MeshStandardMaterial({
    map: texLava,
    emissiveMap: texLava,
    emissive: 0xff7a20,
    emissiveIntensity: 1.6,
    roughness: 0.6
  });
  stationMats.vent = new THREE.MeshStandardMaterial({ map: texVent, roughness: 0.7, metalness: 0.4 });
  stationMats.growLight = new THREE.MeshStandardMaterial({
    color: 0xffd9f2,
    emissive: 0xff7ad9,
    emissiveIntensity: 1.5,
    roughness: 0.3
  });
  stationMats.domeGlass = new THREE.MeshStandardMaterial({
    map: texGlassDeck,
    color: 0xbfe2ff,
    emissive: 0x2c5a85,
    emissiveIntensity: 0.35,
    roughness: 0.15,
    metalness: 0.3,
    transparent: true,
    opacity: 0.32,
    depthWrite: false
  });

  // Scatter small machinery blocks (vents, pipes, antennas, lamps) across a rooftop for dense detail
  function greeble(batch, cx, topY, cz, w, d, count, seed) {
    const r = seededRand(seed);
    const kinds = ["dark", "hull", "vent", "copper", "radiator", "dark", "hazard"];
    for (let i = 0; i < count; i++) {
      const gw = 0.25 + r() * 0.85;
      const gd = 0.25 + r() * 0.85;
      const gh = 0.15 + r() * 0.7;
      const x = cx + (r() - 0.5) * Math.max(w - gw, 0.1);
      const z = cz + (r() - 0.5) * Math.max(d - gd, 0.1);
      batch.add(kinds[(r() * kinds.length) | 0], gw, gh, gd, x, topY + gh * 0.5, z);
      if (r() > 0.8) {
        const ah = 0.6 + r() * 1.5;
        batch.add("truss", 0.1, ah, 0.1, x, topY + gh + ah * 0.5, z);
        if (r() > 0.5) batch.add("warmGlow", 0.14, 0.14, 0.14, x, topY + gh + ah + 0.07, z);
      }
    }
  }

  const xb = new VoxelBatcher();
  const XMC = 0.038;
  const xDummy = new THREE.Object3D();
  const xTmpV = new THREE.Vector3();
  const xTmpCol = new THREE.Color();

  // --- 7H-1. Spine extensions both sides (21 -> 52.6) + end-cap comms citadels ---
  [-1, 1].forEach((side) => {
    const cx = side * 36.8;
    xb.add("truss", 31.6, 1.35, 1.55, cx, -4.4, 0);
    xb.add("dark", 31.6, 0.34, 2.05, cx, -3.55, 0);
    xb.add("cyanGlow", 31.6, 0.26, 0.26, cx, -4.4, 0.92);
    xb.add("cyanGlow", 31.6, 0.26, 0.26, cx, -4.4, -0.92);
    xb.add("copper", 31.6, 0.32, 0.32, cx, -5.25, 0.55);
    xb.add("copper", 31.6, 0.32, 0.32, cx, -5.25, -0.55);
    for (let k = 0; k < 11; k++) {
      const sx = side * (22.6 + k * 2.9);
      xb.add("dark", 0.48, 1.85, 2.25, sx, -4.4, 0);
      if (k % 2 === 0) {
        xb.add("hazard", 0.54, 0.36, 2.32, sx, -3.55, 0);
        xb.add("vent", 1.6, 0.9, 1.6, sx, -5.9, 0);
      }
    }
    const ex = side * 54.2;
    xb.add("dark", 3.2, 4.2, 3.2, ex, -4.4, 0);
    xb.add("windowBand", 3.32, 1.0, 3.32, ex, -3.6, 0);
    xb.add("hazard", 3.4, 0.3, 3.4, ex, -2.2, 0);
    xb.add("hull", 2.4, 1.2, 2.4, ex, -1.7, 0);
    xb.add("truss", 0.45, 12.0, 0.45, ex, 4.9, 0);
    xb.add("truss", 0.3, 7.0, 0.3, ex + side * 0.9, 2.4, 0.9);
    [1.5, 4.5, 7.5].forEach((ay) => xb.add("hull", 1.8, 0.22, 0.22, ex, ay, 0));
    xb.add("truss", 0.45, 8.0, 0.45, ex, -10.4, 0);
    xb.add("hull", 1.6, 0.25, 1.6, ex, -14.2, 0);
    greeble(xb, ex, -1.1, 0, 2.2, 2.2, 4, 900 + side);
  });

  // Lower utility conduit running the full length, braced back to the spine
  xb.add("truss", 104, 0.7, 0.7, 0, -8.6, -5.4);
  xb.add("copper", 104, 0.26, 0.26, 0, -8.0, -5.4);
  for (let ux = -48; ux <= 48; ux += 6) {
    xb.add("truss", 0.4, 4.2, 0.4, ux, -6.5, -5.4);
    xb.add("truss", 0.4, 0.4, 4.6, ux, -4.6, -3.1);
  }

  // Extra rooftop machinery on the existing hangar
  greeble(xb, -14.2, 2.29, -1.0, 10.6, 1.3, 12, 801);
  greeble(xb, -14.2, 2.29, 5.8, 10.6, 1.0, 9, 802);

  // --- 7H-2. WEST: Biodome Agricultural Complex (stepped glass ziggurat dome) ---
  const BX = -33;
  xb.add("dark", 12.4, 1.0, 10.4, BX, -2.9, 0);
  xb.add("hazard", 12.6, 0.3, 0.4, BX, -2.35, 5.2);
  xb.add("hazard", 12.6, 0.3, 0.4, BX, -2.35, -5.2);
  [-3.4, 0, 3.4].forEach((fz) => xb.add("farm", 10.6, 0.4, 2.4, BX, -2.2, fz));
  [-1.7, 1.7].forEach((wz) => xb.add("cyanGlow", 10.6, 0.16, 0.9, BX, -2.32, wz));
  [[-4.2, -3.4], [-1.2, 3.4], [2.6, -3.4], [4.4, 3.4], [0.9, 0]].forEach(([tx, tz], i) => {
    const h = 1.4 + (i % 2) * 0.6;
    xb.add("log", 0.42, h, 0.42, BX + tx, -2.0 + h / 2, tz);
    xb.add("leaves", 1.7, 1.2, 1.7, BX + tx, -2.0 + h + 0.4, tz);
    xb.add("leaves", 1.0, 0.7, 1.0, BX + tx, -2.0 + h + 1.3, tz);
  });
  for (let i = 0; i < 5; i++) {
    const hw = 6.0 - i * 1.05;
    const hd = 5.0 - i * 0.9;
    const y0 = -2.4 + i * 1.25;
    const yc = y0 + 0.625;
    const yt = y0 + 1.25;
    xb.add("domeGlass", hw * 2, 1.25, 0.1, BX, yc, hd);
    xb.add("domeGlass", hw * 2, 1.25, 0.1, BX, yc, -hd);
    xb.add("domeGlass", 0.1, 1.25, hd * 2, BX + hw, yc, 0);
    xb.add("domeGlass", 0.1, 1.25, hd * 2, BX - hw, yc, 0);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
      xb.add("truss", 0.2, 1.25, 0.2, BX + sx * hw, yc, sz * hd);
    });
    xb.add("truss", hw * 2 + 0.2, 0.16, 0.16, BX, yt, hd);
    xb.add("truss", hw * 2 + 0.2, 0.16, 0.16, BX, yt, -hd);
    xb.add("truss", 0.16, 0.16, hd * 2 + 0.2, BX + hw, yt, 0);
    xb.add("truss", 0.16, 0.16, hd * 2 + 0.2, BX - hw, yt, 0);
    if (i < 4) {
      const nhw = 6.0 - (i + 1) * 1.05;
      const nhd = 5.0 - (i + 1) * 0.9;
      xb.add("domeGlass", hw * 2, 0.08, hd - nhd, BX, yt, (hd + nhd) / 2);
      xb.add("domeGlass", hw * 2, 0.08, hd - nhd, BX, yt, -(hd + nhd) / 2);
      xb.add("domeGlass", hw - nhw, 0.08, nhd * 2, BX + (hw + nhw) / 2, yt, 0);
      xb.add("domeGlass", hw - nhw, 0.08, nhd * 2, BX - (hw + nhw) / 2, yt, 0);
      xb.add("growLight", hw * 2 - 0.8, 0.08, 0.16, BX, yt - 0.12, nhd + 0.2);
      xb.add("growLight", hw * 2 - 0.8, 0.08, 0.16, BX, yt - 0.12, -nhd - 0.2);
    } else {
      xb.add("domeGlass", hw * 2, 0.08, hd * 2, BX, yt, 0);
      xb.add("growLight", hw * 1.2, 0.08, 0.2, BX, yt - 0.12, 0);
    }
  }
  [-1, 1].forEach((s) => {
    const ax = BX + s * 7.6;
    xb.add("hull", 2.6, 2.6, 3.2, ax, -2.1, 0);
    xb.add("windowBand", 2.72, 0.85, 3.32, ax, -1.8, 0);
    xb.add("vent", 1.5, 0.3, 1.5, ax, -0.65, 0);
    greeble(xb, ax, -0.8, 0, 2.4, 3.0, 5, 400 + s);
  });

  // --- 7H-3. FAR WEST: Habitat Tower B with its own counter-rotating ring ---
  const TBX = -45;
  xb.add("hull", 3.0, 21.0, 3.0, TBX, 5.6, 0);
  [-1.0, 3.2, 7.4, 11.6].forEach((wy) => xb.add("windowBand", 3.14, 1.2, 3.14, TBX, wy, 0));
  [1.1, 5.3, 9.5, 13.7].forEach((dy) => xb.add("dark", 3.5, 0.55, 3.5, TBX, dy, 0));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    xb.add("truss", 0.6, 20.0, 0.6, TBX + sx * 1.75, 5.6, sz * 1.75);
    xb.add("copper", 0.26, 18.0, 0.26, TBX + sx * 1.62, 5.0, sz * 0.9);
  });
  xb.add("dark", 4.6, 1.0, 4.6, TBX, 16.6, 0);
  xb.add("glass", 3.8, 1.4, 3.8, TBX, 17.8, 0);
  xb.add("hull", 2.6, 0.8, 2.6, TBX, 18.9, 0);
  xb.add("windowBand", 2.72, 0.5, 2.72, TBX, 18.9, 0);
  xb.add("truss", 0.3, 6.0, 0.3, TBX, 22.3, 0);
  xb.add("truss", 0.22, 3.6, 0.22, TBX + 0.9, 21.1, 0.7);
  xb.add("hull", 1.4, 0.2, 0.2, TBX, 21.0, 0);
  greeble(xb, TBX, 19.3, 0, 2.4, 2.4, 6, 501);
  xb.add("dark", 4.2, 2.0, 4.2, TBX, -5.8, 0);
  xb.add("cyanGlow", 2.6, 1.6, 2.6, TBX, -7.6, 0);
  xb.add("truss", 3.2, 0.3, 3.2, TBX, -7.6, 0);
  xb.add("copper", 1.5, 1.0, 1.5, TBX, -8.9, 0);

  const ringB = new THREE.Group();
  ringB.position.set(TBX, 6.4, 0);
  stationRoot.add(ringB);
  const rbb = new VoxelBatcher();
  const RB_SEGS = 18;
  const RB_R = 7.2;
  for (let i = 0; i < RB_SEGS; i++) {
    const a = (i / RB_SEGS) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const ry = -a;
    rbb.add("hull", 1.8, 2.0, 2.65, ca * RB_R, 0, sa * RB_R, 0, ry, 0);
    rbb.add("dark", 1.96, 0.3, 2.72, ca * RB_R, 0.95, sa * RB_R, 0, ry, 0);
    rbb.add("dark", 1.96, 0.3, 2.72, ca * RB_R, -0.95, sa * RB_R, 0, ry, 0);
    rbb.add("windowBand", 1.94, 0.72, 2.1, ca * RB_R, 0, sa * RB_R, 0, ry, 0);
    if (i % 2 === 0) {
      rbb.add("glass", 0.6, 0.9, 1.2, ca * (RB_R + 1.15), 0.1, sa * (RB_R + 1.15), 0, ry, 0);
    } else {
      rbb.add("radiator", 0.5, 0.12, 1.6, ca * (RB_R + 1.05), 0.9, sa * (RB_R + 1.05), 0, ry, 0);
    }
    if (i % 3 === 0) {
      rbb.add("truss", 5.0, 0.7, 0.8, ca * 3.75, 0, sa * 3.75, 0, ry, 0);
      rbb.add("cyanGlow", 4.6, 0.18, 0.18, ca * 3.75, -0.45, sa * 3.75, 0, ry, 0);
    }
  }
  rbb.flushInto(ringB);

  // --- 7H-4. EAST: Foundry & Ore Refinery (Minecraft furnaces, lava flues, silos, conveyor) ---
  const FX = 31;
  xb.add("dark", 10.4, 1.0, 8.6, FX, -2.9, 0);
  xb.add("hazard", 10.6, 0.3, 0.4, FX, -2.35, 4.3);
  xb.add("hazard", 10.6, 0.3, 0.4, FX, -2.35, -4.3);
  for (let k = 0; k < 3; k++) {
    const fx = FX - 3.6 + k * 2.2;
    xb.add("furnace", 1.6, 1.6, 1.6, fx, -1.6, 2.2);
    xb.add("lava", 1.15, 0.16, 1.15, fx, -0.74, 2.2);
  }
  [
    [-4.0, "stone", 1.3, 6.2, true],
    [-1.8, "copper", 1.8, 4.6, false],
    [0.6, "gold", 1.8, 4.2, false],
    [2.8, "stone", 1.3, 7.6, true],
    [4.45, "stone", 1.2, 3.2, false]
  ].forEach(([dx, mat, w, h, chimney]) => {
    const x = FX + dx;
    const z = -2.6;
    xb.add(mat, w, h, w, x, -2.4 + h / 2, z);
    xb.add("dark", w + 0.25, 0.32, w + 0.25, x, -2.4 + h - 0.05, z);
    xb.add("dark", w + 0.2, 0.3, w + 0.2, x, -2.4 + h * 0.35, z);
    if (chimney) xb.add("lava", w * 0.6, 0.12, w * 0.6, x, -2.4 + h + 0.16, z);
  });
  [-1.8, 0.6].forEach((px) => {
    xb.add("copper", 0.3, 0.3, 4.4, FX + px, 1.0, -0.4);
    xb.add("copper", 0.3, 1.7, 0.3, FX + px, 0.15, 1.8);
  });
  xb.add("hull", 2.4, 2.2, 2.4, FX + 3.6, -1.3, 1.5);
  xb.add("windowBand", 2.52, 0.7, 2.52, FX + 3.6, -1.0, 1.5);
  xb.add("glass", 2.0, 0.5, 2.0, FX + 3.6, 0.05, 1.5);
  xb.add("dark", 9.4, 0.3, 0.9, FX, -2.25, 3.6);
  xb.add("hazard", 9.4, 0.12, 0.12, FX, -2.06, 4.05);
  xb.add("hazard", 9.4, 0.12, 0.12, FX, -2.06, 3.15);
  greeble(xb, FX - 1.2, -2.4, -1.0, 6.4, 1.2, 10, 313);

  const foundryLight = new THREE.PointLight(0xff8a3a, 2.2, 20);
  foundryLight.position.set(FX - 1, 0.5, 3.4);
  stationRoot.add(foundryLight);

  const ORE_COUNT = 12;
  const oreMesh = new THREE.InstancedMesh(UNIT_BOX, stationMats.gold, ORE_COUNT);
  oreMesh.frustumCulled = false;
  stationRoot.add(oreMesh);

  // --- 7H-5. FAR EAST: Capital Ship Shipyard cradle (half-plated warship under construction) ---
  const SYY = -12.6;
  [37, 41.5, 46, 50.5].forEach((gx) => {
    xb.add("truss", 0.6, 0.6, 7.4, gx, -5.4, 0);
    xb.add("truss", 0.6, 0.6, 7.4, gx, -16.2, 0);
    xb.add("hazard", 0.62, 0.12, 7.4, gx, -15.84, 0);
    [-3.4, 3.4].forEach((gz) => xb.add("truss", 0.55, 10.8, 0.55, gx, -10.8, gz));
  });
  [-3.4, 3.4].forEach((gz) => {
    xb.add("truss", 14.6, 0.45, 0.45, 43.75, -16.2, gz);
    xb.add("truss", 14.6, 0.45, 0.45, 43.75, -5.4, gz);
  });
  xb.add("hull", 9.0, 3.0, 4.0, 41.0, SYY, 0);
  xb.add("dark", 9.2, 0.5, 4.2, 41.0, SYY + 1.45, 0);
  xb.add("dark", 9.2, 0.5, 4.2, 41.0, SYY - 1.45, 0);
  xb.add("windowBand", 9.1, 0.7, 4.1, 41.0, SYY + 0.35, 0);
  xb.add("hazard", 9.1, 0.25, 4.12, 41.0, SYY - 0.75, 0);
  for (let rx = 46.0; rx <= 50.01; rx += 1.0) xb.add("truss", 0.32, 3.0, 4.0, rx, SYY, 0);
  xb.add("dark", 5.4, 0.5, 1.2, 48.2, SYY - 1.3, 0);
  xb.add("dark", 5.4, 0.4, 0.8, 48.2, SYY + 1.35, 0);
  xb.add("gold", 4.4, 1.5, 1.9, 48.2, SYY, 0);
  xb.add("cyanGlow", 1.0, 1.0, 2.1, 47.2, SYY, 0);
  xb.add("hull", 2.2, 2.4, 0.2, 46.8, SYY + 0.1, 2.12);
  xb.add("hazard", 2.2, 0.2, 0.22, 46.8, SYY + 1.35, 2.12);
  xb.add("hull", 1.6, 2.4, 3.2, 51.3, SYY - 0.1, 0);
  xb.add("hull", 1.0, 1.5, 2.0, 52.6, SYY - 0.25, 0);
  xb.add("glass", 0.2, 0.5, 1.4, 53.15, SYY - 0.1, 0);
  xb.add("hull", 2.6, 1.8, 2.2, 38.6, SYY + 2.6, 0);
  xb.add("glass", 2.7, 0.55, 2.3, 38.6, SYY + 2.95, 0);
  xb.add("dark", 2.0, 0.3, 1.8, 38.6, SYY + 3.65, 0);
  xb.add("truss", 0.2, 1.8, 0.2, 38.6, SYY + 4.7, 0);
  xb.add("dark", 1.8, 3.4, 4.4, 35.7, SYY, 0);
  [-1.3, 0, 1.3].forEach((ez) => {
    xb.add("copper", 0.5, 1.15, 1.15, 34.55, SYY, ez);
    xb.add("cyanGlow", 0.16, 0.85, 0.85, 34.22, SYY, ez);
  });
  greeble(xb, 41.0, SYY + 1.7, 0, 8.2, 3.4, 12, 611);

  const shipyardLight = new THREE.PointLight(0x9fe8ff, 1.6, 20);
  shipyardLight.position.set(44, -12, 5);
  stationRoot.add(shipyardLight);

  // --- 7H-6. REAR: Perpendicular spine to the Deep-Space Telescope Observatory ---
  const TX = 24;
  const TZ = -39.5;
  xb.add("truss", 1.4, 1.25, 34.6, TX, -4.4, -17.6);
  xb.add("dark", 2.0, 0.34, 34.0, TX, -3.55, -17.6);
  xb.add("cyanGlow", 0.26, 0.26, 34.0, TX + 0.85, -4.4, -17.6);
  xb.add("cyanGlow", 0.26, 0.26, 34.0, TX - 0.85, -4.4, -17.6);
  for (let rz = -3; rz >= -33; rz -= 3) xb.add("dark", 2.25, 1.8, 0.45, TX, -4.4, rz);
  xb.add("dark", 9.0, 1.2, 9.0, TX, -4.6, TZ);
  xb.add("truss", 8.4, 1.0, 8.4, TX, -5.7, TZ);
  xb.add("hazard", 9.2, 0.3, 0.4, TX, -3.9, TZ + 4.5);
  xb.add("hazard", 9.2, 0.3, 0.4, TX, -3.9, TZ - 4.5);
  xb.add("hull", 3.8, 2.2, 3.8, TX, -2.9, TZ);
  xb.add("windowBand", 3.92, 0.7, 3.92, TX, -2.7, TZ);
  [[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2]].forEach(([dx, dz]) => {
    xb.add("truss", 0.3, 3.2, 0.3, TX + dx, -2.4, TZ + dz);
    xb.add("hull", 1.8, 1.2, 0.18, TX + dx, -0.6, TZ + dz, 0.3, 0.6, 0);
    xb.add("gold", 1.2, 0.8, 0.2, TX + dx, -0.6, TZ + dz + 0.05, 0.3, 0.6, 0);
  });
  greeble(xb, TX + 2.6, -4.0, TZ + 3.0, 2.6, 2.4, 8, 707);

  buildMegaSolarArray(TX, -4.4, -12, 0.85);
  buildMegaSolarArray(TX, -4.4, -22, 0.85);
  [solarWings[solarWings.length - 1], solarWings[solarWings.length - 2]].forEach((w) => {
    w.rotation.order = "YXZ"; // yaw first so the tracking tilt still tips the blades out of plane
    w.rotation.y = Math.PI / 2;
  });

  const scopeTurret = new THREE.Group();
  scopeTurret.position.set(TX, -1.8, TZ);
  stationRoot.add(scopeTurret);
  addMeshBlk(scopeTurret, 2.6, 0.9, 2.6, 0, 0, 0, stationMats.dark);
  addMeshBlk(scopeTurret, 0.5, 1.6, 2.0, -1.1, 0.9, 0, stationMats.truss);
  addMeshBlk(scopeTurret, 0.5, 1.6, 2.0, 1.1, 0.9, 0, stationMats.truss);
  const scope = new THREE.Group();
  scope.position.set(0, 1.5, 0);
  scopeTurret.add(scope);
  const scb = new VoxelBatcher();
  scb.add("hull", 1.7, 1.7, 9.0, 0, 0, -2.6);
  [-6.4, -4.2, -2.0, 0.4].forEach((z) => scb.add("dark", 2.0, 2.0, 0.35, 0, 0, z));
  scb.add("cyanGlow", 1.35, 1.35, 0.12, 0, 0, -7.12);
  scb.add("gold", 1.3, 1.3, 1.2, 0, 0, 2.4);
  scb.add("truss", 0.3, 0.3, 4.0, 0.95, 0.8, -3.0);
  scb.add("hull", 0.6, 0.6, 2.2, 0.95, 0.8, -3.6);
  scb.flushInto(scope);

  // --- 7H-7. FRONT: Spaceport Docking Ring with berthed ships ---
  const SPX = -26;
  const SPY = -11.5;
  const SPZ = 13;
  xb.add("truss", 1.0, 7.1, 1.0, SPX, -7.95, 0);
  xb.add("cyanGlow", 0.22, 7.1, 0.22, SPX + 0.6, -7.95, 0);
  xb.add("truss", 1.0, 1.0, 6.2, SPX, SPY, 3.0);
  xb.add("cyanGlow", 0.22, 0.22, 6.2, SPX, SPY + 0.6, 3.0);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    xb.add("dark", 1.6, 0.6, 2.1, SPX + ca * 6.2, SPY, SPZ + sa * 6.2, 0, -a, 0);
    xb.add("hazard", 0.28, 0.1, 2.1, SPX + ca * 6.85, SPY + 0.35, SPZ + sa * 6.85, 0, -a, 0);
    if (i % 2 === 0) xb.add("cyanGlow", 0.25, 0.12, 0.25, SPX + ca * 5.6, SPY + 0.36, SPZ + sa * 5.6);
  }
  xb.add("hull", 3.4, 2.4, 3.4, SPX, SPY + 0.5, SPZ);
  xb.add("windowBand", 3.52, 0.8, 3.52, SPX, SPY + 0.6, SPZ);
  xb.add("glass", 2.4, 0.8, 2.4, SPX, SPY + 2.1, SPZ);
  xb.add("truss", 0.25, 2.6, 0.25, SPX, SPY + 3.7, SPZ);
  [0.25, 0.75, 1.25, 1.75].forEach((f) => {
    const a = f * Math.PI;
    xb.add("truss", 3.8, 0.4, 0.6, SPX + Math.cos(a) * 3.6, SPY, SPZ + Math.sin(a) * 3.6, 0, -a, 0);
  });
  [0.45, 1.57, 2.7, 4.3].forEach((a, idx) => {
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const at = (r) => [SPX + ca * r, SPZ + sa * r];
    let [x, z] = at(8.4);
    xb.add("truss", 3.0, 0.5, 0.6, x, SPY, z, 0, -a, 0);
    [x, z] = at(10.0);
    xb.add("cyanGlow", 0.3, 0.9, 0.9, x, SPY, z, 0, -a, 0);
    if (idx === 3) return; // empty berth awaiting the next arrival
    [x, z] = at(12.0);
    xb.add("hull", 3.4, 1.15, 1.5, x, SPY, z, 0, -a, 0);
    [x, z] = at(11.8);
    xb.add("dark", 1.2, 0.2, 3.4, x, SPY - 0.2, z, 0, -a, 0);
    [x, z] = at(13.85);
    xb.add("warmGlow", 0.3, 0.6, 1.1, x, SPY + 0.05, z, 0, -a, 0);
    [x, z] = at(12.2);
    xb.add(idx === 1 ? "hazard" : "gold", 0.8, 0.5, 0.9, x, SPY + 0.8, z, 0, -a, 0);
  });
  greeble(xb, SPX, SPY + 1.7, SPZ, 3.2, 3.2, 5, 1301);

  const biodomeLight = new THREE.PointLight(0xffe6f4, 1.4, 16);
  biodomeLight.position.set(BX, 1.5, 0);
  stationRoot.add(biodomeLight);

  xb.flushInto(stationRoot);

  // --- 7H-8. Chasing runway light strips along the whole spine deck (1 instanced draw call) ---
  const chaserX = [];
  const chaserZ = [];
  const skipChaser = (x) =>
    Math.abs(x) < 2.9 ||
    (x > -42.1 && x < -23.9) ||
    Math.abs(x + 45) < 2.2 ||
    (x > 25.6 && x < 36.4) ||
    Math.abs(x) > 52.4;
  for (let x = -52.0; x <= 52.0; x += 0.8) {
    if (skipChaser(x)) continue;
    chaserX.push(x, x);
    chaserZ.push(1.08, -1.08);
  }
  const chaser = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.16, 0.1, 0.16),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    chaserX.length
  );
  chaser.frustumCulled = false;
  for (let i = 0; i < chaserX.length; i++) {
    xDummy.position.set(chaserX[i], -3.33, chaserZ[i]);
    xDummy.rotation.set(0, 0, 0);
    xDummy.scale.set(1, 1, 1);
    xDummy.updateMatrix();
    chaser.setMatrixAt(i, xDummy.matrix);
    chaser.setColorAt(i, xTmpCol.setRGB(0.2, 0.2, 0.2));
  }
  stationRoot.add(chaser);

  // --- 7H-9. Shipyard welding sparks (instanced pool) + safety tethers ---
  const xSparkOrigins = [
    new THREE.Vector3(46.8, -12.5, 2.35),
    new THREE.Vector3(49.3, -10.8, 0.9),
    new THREE.Vector3(42.6, -14.4, 2.15),
    new THREE.Vector3(51.3, -12.3, -1.75)
  ];
  const xSparkMesh = new THREE.InstancedMesh(UNIT_BOX, stationMats.spark, 40);
  xSparkMesh.frustumCulled = false;
  stationRoot.add(xSparkMesh);
  const xSparks = [];
  function xResetSpark(s) {
    s.p.copy(s.o);
    s.v.set((Math.random() - 0.5) * 2.8, (Math.random() - 0.3) * 2.8, (Math.random() - 0.5) * 2.8);
    s.life = 0;
    s.max = 0.35 + Math.random() * 0.45;
  }
  for (let i = 0; i < 40; i++) {
    const s = { o: xSparkOrigins[i % 4], p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, max: 0.5 };
    xResetSpark(s);
    s.life = Math.random() * s.max;
    xSparks.push(s);
  }
  [
    [[46, -9.6, 3.4], [46.5, -10.8, 3.7], [46.8, -12.0, 3.1]],
    [[41.5, -15.6, 3.4], [42.0, -15.2, 3.3], [42.6, -14.4, 2.8]],
    [[50.5, -13.6, -3.4], [51.0, -12.8, -3.1], [51.3, -11.9, -2.5]]
  ].forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    stationRoot.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.03, 5, false), stationMats.tether));
  });

  // --- 7H-10. Extra aviation beacons on the new zones ---
  const xBeacons = [];
  [
    [54.2, 11.1, 0, stationMats.redBeacon],
    [-54.2, 11.1, 0, stationMats.redBeacon],
    [TBX, 25.5, 0, stationMats.redBeacon],
    [SPX, SPY + 5.2, SPZ, stationMats.greenBeacon],
    [53.4, SYY - 0.1, 0, stationMats.greenBeacon],
    [FX + 2.8, 5.6, -2.6, stationMats.redBeacon],
    [TX, 0.9, TZ + 3.2, stationMats.greenBeacon]
  ].forEach(([x, y, z, mat]) => {
    xBeacons.push(addMeshBlk(stationRoot, 0.34, 0.34, 0.34, x, y, z, mat.clone()));
  });

  // --- 7H-11. Inter-zone shuttle traffic on closed flight loops ---
  function makeShuttle(accentMat) {
    const g = new THREE.Group();
    addMeshBlk(g, 0.95, 0.62, 2.2, 0, 0, 0, stationMats.hull);
    addMeshBlk(g, 0.62, 0.34, 0.28, 0, 0.08, 1.18, stationMats.warmGlow);
    addMeshBlk(g, 2.3, 0.12, 0.8, 0, -0.08, -0.25, accentMat);
    addMeshBlk(g, 0.28, 0.28, 0.2, -0.28, 0, -1.18, stationMats.cyanGlow);
    addMeshBlk(g, 0.28, 0.28, 0.2, 0.28, 0, -1.18, stationMats.cyanGlow);
    addMeshBlk(g, 0.1, 0.4, 0.5, 0, 0.45, -0.7, accentMat);
    return g;
  }
  const xShuttles = [
    { mat: stationMats.hazard, spd: 0.028, pts: [[-14, -0.5, 10], [-22, -6, 17], [-31, -9, 22], [-20, -14, 25], [-9, -7, 15]] },
    { mat: stationMats.copper, spd: 0.032, pts: [[34, -1, 9], [46, -6, 10], [56, -10, 5], [45, -18, 7], [32, -10, 9]] },
    { mat: stationMats.cyanGlow, spd: 0.012, pts: [[-54, 10, 20], [0, 16, 24], [54, 8, 16], [34, 12, -26], [-32, 14, -22]] },
    { mat: stationMats.gold, spd: 0.03, pts: [[-54, 12, 9], [-40, 8, 11], [-30, 3, 9], [-42, -1, 13]] },
    { mat: stationMats.warmGlow, spd: 0.026, pts: [[24, 5, -46], [31, 2, -26], [19, 0, -9], [14, 7, -30]] },
    { mat: stationMats.hazard, spd: 0.022, pts: [[-26, -8, 22], [-12, -2, 19], [2, 5, 17], [-15, -9, 26]] }
  ].map((d, i) => {
    const mesh = makeShuttle(d.mat);
    stationRoot.add(mesh);
    return {
      mesh,
      spd: d.spd,
      ph: i * 0.17,
      curve: new THREE.CatmullRomCurve3(d.pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), true, "centripetal")
    };
  });

  // --- 7H-12. Eighteen more Minecraft astronauts staffing the new zones ---
  const xAstros = [];
  function addAstro(accent, x, y, z, ry, mode, opts = {}) {
    const a = createMinecraftAstronaut(accent, XMC);
    a.root.position.set(x, y, z);
    a.root.rotation.y = ry;
    stationRoot.add(a.root);
    xAstros.push(Object.assign({ a, mode, x, y, z, ph: Math.random() * 6.28 }, opts));
    return a;
  }
  function giveTorch(a) {
    addMeshBlk(a.rightArm, 0.12, 0.12, 0.48, 0, -0.4, 0.24, stationMats.dark);
    addMeshBlk(a.rightArm, 0.1, 0.1, 0.12, 0, -0.4, 0.5, stationMats.warmGlow);
  }
  function giveTablet(a) {
    addMeshBlk(a.leftArm, 0.36, 0.24, 0.05, 0.04, -0.38, 0.22, stationMats.cyanGlow);
  }
  function giveCargo(a, mat) {
    a.leftArm.rotation.x = -1.25;
    a.rightArm.rotation.x = -1.25;
    addMeshBlk(a.root, 0.4, 0.4, 0.4, 0, 0.22, 0.44, mat);
  }

  // Biodome farmers & botanist
  addAstro("#84cc16", BX - 1, -1.78, 1.7, 0, "walkX", { amp: 3.6, spd: 0.4 });
  giveCargo(addAstro("#facc15", BX + 1, -1.78, -1.7, 0, "walkX", { amp: 3.2, spd: 0.47, carry: true }), stationMats.crate);
  giveTablet(addAstro("#22d3ee", BX - 2.8, -1.54, 3.4, 0.4, "scan"));
  // Foundry crew
  giveCargo(addAstro("#f97316", FX - 1, -1.94, 0.95, 0, "walkX", { amp: 3.0, spd: 0.5, carry: true }), stationMats.gold);
  giveTablet(addAstro("#fbbf24", FX + 4.5, -1.94, -0.6, -0.8, "scan"));
  // Shipyard welding crew + supervisor
  giveTorch(addAstro("#ff6b35", 46.8, -12.4, 3.0, Math.PI, "weld"));
  giveTorch(addAstro("#fb923c", 49.3, -10.4, 1.4, Math.PI, "weld"));
  giveTorch(addAstro("#f59e0b", 42.6, -14.7, 2.75, Math.PI, "weld"));
  giveTorch(addAstro("#ef4444", 51.3, -12.2, -2.4, 0, "weld"));
  giveTablet(addAstro("#38bdf8", 44.2, -8.0, 4.6, -2.6, "float"));
  // Spaceport deck crew
  [1.15, 2.35].forEach((a, i) => {
    const astro = addAstro(
      i === 0 ? "#38bdf8" : "#a78bfa",
      SPX + Math.cos(a) * 6.2,
      -10.74,
      SPZ + Math.sin(a) * 6.2,
      Math.atan2(Math.cos(a), Math.sin(a)),
      i === 0 ? "wave" : "scan"
    );
    if (i === 0) {
      addMeshBlk(astro.leftArm, 0.09, 0.44, 0.09, 0, -0.6, 0.1, stationMats.warmGlow);
      addMeshBlk(astro.rightArm, 0.09, 0.44, 0.09, 0, -0.6, 0.1, stationMats.warmGlow);
    } else {
      giveTablet(astro);
    }
  });
  // Telescope technician
  giveTablet(addAstro("#e879f9", TX - 2.0, -3.54, TZ + 1.6, 2.4, "scan"));
  // Tower B ring EVA crew
  addAstro("#60a5fa", TBX + 5.6, 9.6, 5.8, -0.7, "float");
  addAstro("#34d399", TBX - 4.5, 3.8, 6.4, 0.8, "float");
  // Spine patrollers on the extended catwalks
  addAstro("#2dd4bf", 44, -2.92, 0.45, 0, "walkX", { amp: 6.0, spd: 0.26 });
  addAstro("#c084fc", -49.2, -2.92, -0.45, 0, "walkX", { amp: 2.2, spd: 0.42 });
  addAstro("#fde047", TX + 0.55, -2.92, -20, 0, "walkZ", { amp: 6.0, spd: 0.3 });

  // --- Per-frame update for every expansion system ---
  const xTmpV2 = new THREE.Vector3();
  const expansionUpdate = (t, dt) => {
    ringB.rotation.y = -t * 0.09;
    scopeTurret.rotation.y = -0.66 + Math.sin(t * 0.07) * 0.14;
    scope.rotation.x = 0.24 + Math.sin(t * 0.11) * 0.04;

    const flick = 0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1.3);
    stationMats.lava.emissiveIntensity = 1.35 + flick * 0.6;
    stationMats.furnace.emissiveIntensity = 1.15 + flick * 0.55;
    foundryLight.intensity = 2.0 + flick * 0.8;
    stationMats.growLight.emissiveIntensity = 1.3 + Math.sin(t * 0.8) * 0.2;

    for (let i = 0; i < ORE_COUNT; i++) {
      const u = (t * 0.8 + i * (8.8 / ORE_COUNT)) % 8.8;
      xDummy.position.set(FX - 4.4 + u, -1.9, 3.6);
      xDummy.rotation.set(0, 0, 0);
      xDummy.scale.setScalar(0.36);
      xDummy.updateMatrix();
      oreMesh.setMatrixAt(i, xDummy.matrix);
    }
    oreMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < xSparks.length; i++) {
      const s = xSparks[i];
      s.life += dt;
      if (s.life >= s.max) xResetSpark(s);
      else s.p.addScaledVector(s.v, dt);
      xDummy.position.copy(s.p);
      xDummy.rotation.set(0, 0, 0);
      xDummy.scale.setScalar(Math.max(0.001, 0.15 * (1.0 - s.life / s.max)));
      xDummy.updateMatrix();
      xSparkMesh.setMatrixAt(i, xDummy.matrix);
    }
    xSparkMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < chaserX.length; i++) {
      const f = (((Math.abs(chaserX[i]) * 0.045 - t * 0.5) % 1) + 1) % 1;
      const b = f < 0.07 ? 1.0 : 0.14;
      if (chaserZ[i] > 0) xTmpCol.setRGB(0.35 * b, 0.9 * b, 1.0 * b);
      else xTmpCol.setRGB(1.0 * b, 0.72 * b, 0.35 * b);
      chaser.setColorAt(i, xTmpCol);
    }
    chaser.instanceColor.needsUpdate = true;

    xBeacons.forEach((b, i) => {
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 2.9 + i * 1.7), 3.0);
      b.material.emissiveIntensity = 0.35 + pulse * 2.4;
    });

    stationRoot.updateMatrixWorld();
    xShuttles.forEach((s) => {
      const u = (((t * s.spd + s.ph) % 1) + 1) % 1;
      s.curve.getPointAt(u, xTmpV);
      s.mesh.position.copy(xTmpV);
      s.curve.getPointAt((u + 0.012) % 1, xTmpV2);
      stationRoot.localToWorld(xTmpV2);
      s.mesh.lookAt(xTmpV2);
    });

    for (let i = 0; i < xAstros.length; i++) {
      const o = xAstros[i];
      const a = o.a;
      if (o.mode === "walkX" || o.mode === "walkZ") {
        const s = Math.sin(t * o.spd + o.ph);
        const c = Math.cos(t * o.spd + o.ph);
        if (o.mode === "walkX") {
          a.root.position.x = o.x + s * o.amp;
          a.root.rotation.y = c >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        } else {
          a.root.position.z = o.z + s * o.amp;
          a.root.rotation.y = c >= 0 ? 0 : Math.PI;
        }
        const sw = Math.sin(t * 5.4 + o.ph);
        a.leftLeg.rotation.x = sw * 0.5;
        a.rightLeg.rotation.x = -sw * 0.5;
        if (!o.carry) {
          a.leftArm.rotation.x = -sw * 0.4;
          a.rightArm.rotation.x = sw * 0.4;
        }
      } else if (o.mode === "float") {
        a.root.position.y = o.y + Math.sin(t * 1.05 + o.ph) * 0.3;
        a.leftLeg.rotation.x = Math.sin(t * 2.0 + o.ph) * 0.28;
        a.rightLeg.rotation.x = -a.leftLeg.rotation.x;
        a.rightArm.rotation.z = -0.3 + Math.sin(t * 1.7 + o.ph) * 0.2;
      } else if (o.mode === "weld") {
        a.rightArm.rotation.x = -1.05 + Math.sin(t * 8.4 + o.ph) * 0.16;
        a.root.position.y = o.y + Math.sin(t * 1.4 + o.ph) * 0.08;
      } else if (o.mode === "wave") {
        a.leftArm.rotation.z = 2.4 + Math.sin(t * 4.3 + o.ph) * 0.45;
        a.rightArm.rotation.z = -a.leftArm.rotation.z;
      } else {
        a.head.rotation.y = Math.sin(t * 0.6 + o.ph) * 0.35;
        a.leftArm.rotation.x = -0.9 + Math.sin(t * 1.8 + o.ph) * 0.08;
      }
    }
  };

  mainBatch.flushInto(stationRoot);

  // --- 7G. Blinking Aviation Warning Beacons across the Megastructure ---
  const beacons = [];
  [
    [-1.2, 18.6, -1.0, stationMats.redBeacon],
    [1.1, 17.2, 1.1, stationMats.redBeacon],
    [-1.8, 16.4, 1.6, stationMats.greenBeacon],
    [23.2, 5.2, 0, stationMats.greenBeacon],
    [23.2, -14.0, 0, stationMats.redBeacon],
    [-22.6, 4.8, -1.0, stationMats.redBeacon],
    [-19.8, 2.2, 6.2, stationMats.redBeacon],
    [-8.6, 2.2, 6.2, stationMats.greenBeacon],
    [15.8, 1.2, 4.0, stationMats.warmGlow],
    [0, -14.0, 0, stationMats.cyanGlow]
  ].forEach(([x, y, z, mat]) => {
    beacons.push(addMeshBlk(stationRoot, 0.34, 0.34, 0.34, x, y, z, mat.clone()));
  });

  /* ==========================================================================
     8. Fourteen Authentic Minecraft Astronauts Working Across the Megastructure!
     ========================================================================== */
  const MC_SCALE = 0.038; // ~1.22 units tall vs 52-unit station -> awe-inspiring scale!

  // --- 8A. 3-Person Construction Welding Team on Starboard Drydock Scaffold (2 live spark showers!) ---
  const welder1 = createMinecraftAstronaut("#ff6b35", MC_SCALE);
  welder1.root.position.set(10.6, -1.2, 3.8);
  welder1.root.rotation.set(0.14, -0.5, -0.18);
  addMeshBlk(welder1.rightArm, 0.12, 0.12, 0.48, 0, -0.4, 0.24, stationMats.dark);
  addMeshBlk(welder1.rightArm, 0.1, 0.1, 0.12, 0, -0.4, 0.5, stationMats.warmGlow);
  stationRoot.add(welder1.root);

  const welder2 = createMinecraftAstronaut("#fb923c", MC_SCALE);
  welder2.root.position.set(14.5, -0.4, 3.7);
  welder2.root.rotation.set(-0.12, -2.2, 0.16);
  addMeshBlk(welder2.rightArm, 0.12, 0.12, 0.48, 0, -0.4, 0.24, stationMats.dark);
  addMeshBlk(welder2.rightArm, 0.1, 0.1, 0.12, 0, -0.4, 0.5, stationMats.warmGlow);
  stationRoot.add(welder2.root);

  const supervisor = createMinecraftAstronaut("#38bdf8", MC_SCALE);
  supervisor.root.position.set(12.6, 1.4, 4.3);
  supervisor.root.rotation.set(0.18, -1.4, 0.12);
  addMeshBlk(supervisor.leftArm, 0.38, 0.26, 0.05, 0.05, -0.38, 0.22, stationMats.cyanGlow);
  stationRoot.add(supervisor.root);

  // Curved luminous safety tethers for welding team
  [
    [new THREE.Vector3(9.4, -3.5, 1.2), new THREE.Vector3(9.9, -2.3, 3.2), new THREE.Vector3(10.6, -1.2, 3.7)],
    [new THREE.Vector3(15.6, -3.5, 1.4), new THREE.Vector3(15.2, -1.8, 3.4), new THREE.Vector3(14.5, -0.4, 3.6)]
  ].forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    stationRoot.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.03, 5, false), stationMats.tether));
  });

  // Twin bursting pixel welding spark pools
  const sparkOrigins = [new THREE.Vector3(11.1, -1.5, 3.3), new THREE.Vector3(13.9, -0.7, 3.2)];
  const sparks = [];
  for (let i = 0; i < 28; i++) {
    const sp = new THREE.Mesh(UNIT_BOX, stationMats.spark.clone());
    sp.scale.setScalar(0.09);
    stationRoot.add(sp);
    sparks.push({
      mesh: sp,
      origin: sparkOrigins[i % 2],
      vel: new THREE.Vector3(),
      life: Math.random(),
      maxLife: 0.38 + Math.random() * 0.48
    });
  }
  function resetSpark(s) {
    s.mesh.position.copy(s.origin);
    s.vel.set((Math.random() - 0.42) * 2.8, (Math.random() - 0.2) * 2.9, (Math.random() - 0.35) * 2.8);
    s.life = 0;
    s.maxLife = 0.35 + Math.random() * 0.45;
  }
  sparks.forEach(resetSpark);

  // --- 8B. Hangar Bay Ground Crew (3 astronauts) ---
  const marshall = createMinecraftAstronaut("#38bdf8", MC_SCALE);
  marshall.root.position.set(4.5, 0.1, 0.2);
  marshall.root.rotation.y = -Math.PI * 0.5;
  addMeshBlk(marshall.leftArm, 0.09, 0.44, 0.09, 0, -0.6, 0.1, stationMats.warmGlow);
  addMeshBlk(marshall.rightArm, 0.09, 0.44, 0.09, 0, -0.6, 0.1, stationMats.warmGlow);
  hangar.add(marshall.root);

  const hauler1 = createMinecraftAstronaut("#eab308", MC_SCALE);
  hauler1.root.position.set(-1.5, 0.1, 1.55);
  hauler1.leftArm.rotation.x = -1.25;
  hauler1.rightArm.rotation.x = -1.25;
  addMeshBlk(hauler1.root, 0.42, 0.42, 0.42, 0, 0.22, 0.46, stationMats.cyanGlow);
  hangar.add(hauler1.root);

  const hauler2 = createMinecraftAstronaut("#f97316", MC_SCALE);
  hauler2.root.position.set(1.2, 0.1, -1.8);
  hauler2.leftArm.rotation.x = -1.25;
  hauler2.rightArm.rotation.x = -1.25;
  addMeshBlk(hauler2.root, 0.42, 0.42, 0.42, 0, 0.22, 0.46, stationMats.crate);
  hangar.add(hauler2.root);

  // --- 8C. Spine Catwalk Engineers (2 astronauts patrolling the huge central spine) ---
  const patroller1 = createMinecraftAstronaut("#2dd4bf", MC_SCALE);
  patroller1.root.position.set(3.5, -2.95, 0.45);
  stationRoot.add(patroller1.root);

  const patroller2 = createMinecraftAstronaut("#a78bfa", MC_SCALE);
  patroller2.root.position.set(-5.8, -2.95, -0.45);
  stationRoot.add(patroller2.root);

  // --- 8D. Dual-Ring EVA Maintenance Crew (3 astronauts jetpacking around the counter-rotating rings) ---
  const ringEva1 = createMinecraftAstronaut("#60a5fa", MC_SCALE);
  ringEva1.root.position.set(8.6, 3.6, 8.8);
  ringEva1.root.rotation.set(0.22, -0.75, 0.25);
  addMeshBlk(ringEva1.leftArm, 0.36, 0.24, 0.05, 0.04, -0.38, 0.22, stationMats.cyanGlow);
  stationRoot.add(ringEva1.root);

  const ringEva2 = createMinecraftAstronaut("#facc15", MC_SCALE);
  ringEva2.root.position.set(-7.8, 3.8, 8.5);
  ringEva2.root.rotation.set(-0.18, 0.9, -0.22);
  stationRoot.add(ringEva2.root);

  const ringEva3 = createMinecraftAstronaut("#34d399", MC_SCALE);
  ringEva3.root.position.set(5.2, 5.6, 5.4);
  ringEva3.root.rotation.set(0.16, -0.9, 0.2);
  stationRoot.add(ringEva3.root);

  const puffs = [];
  for (let i = 0; i < 8; i++) {
    const pm = new THREE.Mesh(UNIT_BOX, stationMats.puff.clone());
    pm.scale.setScalar(0.12);
    stationRoot.add(pm);
    puffs.push({ mesh: pm, phase: i / 8 });
  }

  // --- 8E. Spire Observation Terrace Watchers (2 astronauts looking out at the Black Hole!) ---
  const spireWatcher1 = createMinecraftAstronaut("#f472b6", MC_SCALE);
  spireWatcher1.root.position.set(2.3, 8.65, 2.2);
  spireWatcher1.root.rotation.y = Math.PI * 0.78;
  stationRoot.add(spireWatcher1.root);

  const spireWatcher2 = createMinecraftAstronaut("#38bdf8", MC_SCALE);
  spireWatcher2.root.position.set(2.1, 8.65, -2.0);
  spireWatcher2.root.rotation.y = Math.PI * 0.65;
  stationRoot.add(spireWatcher2.root);

  // --- 8F. Foreground Zero-G Satellite Technician + Spinning Dual-Wing Research Probe ---
  const satPod = new THREE.Group();
  satPod.position.set(4.8, -7.4, 7.6);
  stationRoot.add(satPod);

  const satMech = createMinecraftAstronaut("#2dd4bf", MC_SCALE);
  satMech.root.position.set(-1.1, 0, 0.3);
  satMech.root.rotation.set(0.16, 0.92, -0.2);
  satPod.add(satMech.root);

  const cubeSat = new THREE.Group();
  cubeSat.position.set(0.9, 0.15, 0);
  addMeshBlk(cubeSat, 0.82, 0.82, 0.82, 0, 0, 0, stationMats.gold);
  addMeshBlk(cubeSat, 0.42, 0.42, 0.16, 0, 0, 0.44, stationMats.dark);
  addMeshBlk(cubeSat, 0.16, 0.16, 0.16, 0, 0.52, 0, stationMats.greenBeacon);
  addMeshBlk(cubeSat, 1.65, 0.62, 0.08, -1.26, 0, 0, stationMats.solar);
  addMeshBlk(cubeSat, 1.65, 0.62, 0.08, 1.26, 0, 0, stationMats.solar);
  satPod.add(cubeSat);

  // --- 8G. Four Busy Patrolling Voxel Work Drones ---
  function createVoxelDrone(accentMat) {
    const d = new THREE.Group();
    addMeshBlk(d, 0.62, 0.52, 0.62, 0, 0, 0, stationMats.hull);
    addMeshBlk(d, 0.4, 0.24, 0.12, 0, 0.04, 0.32, stationMats.dark);
    addMeshBlk(d, 0.2, 0.15, 0.14, 0, 0.04, 0.35, stationMats.cyanGlow);
    addMeshBlk(d, 0.92, 0.12, 0.24, 0, 0.04, -0.04, accentMat);
    addMeshBlk(d, 0.09, 0.32, 0.09, 0, 0.4, -0.04, stationMats.truss);
    addMeshBlk(d, 0.15, 0.15, 0.15, 0, 0.58, -0.04, stationMats.warmGlow);
    return d;
  }

  const drones = [
    { mesh: createVoxelDrone(stationMats.hazard), cx: 0, cy: 3.4, cz: 0, rx: 14.5, rz: 12.2, spd: 0.38, ph: 0 },
    { mesh: createVoxelDrone(stationMats.cyanGlow), cx: -14.2, cy: -0.4, cz: 2.4, rx: 7.5, rz: 6.2, spd: -0.34, ph: 1.8 },
    { mesh: createVoxelDrone(stationMats.gold), cx: 12.6, cy: -0.8, cz: 1.6, rx: 6.2, rz: 5.4, spd: 0.48, ph: 3.5 },
    { mesh: createVoxelDrone(stationMats.warmGlow), cx: 0, cy: -8.8, cz: 0, rx: 8.4, rz: 7.4, spd: -0.42, ph: 5.1 }
  ];
  drones.forEach((d) => stationRoot.add(d.mesh));

  /* ==========================================================================
     9. Interactive Orbit + Zoom Camera (Epic Wide Framing Showing Full 52-Unit Megastructure!)
     ========================================================================== */
  const camState = {
    yaw: -0.04,
    pitch: 0.14,
    distance: 122.0,
    targetYaw: -0.04,
    targetPitch: 0.14,
    targetDistance: 122.0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    pointerNx: 0,
    pointerNy: 0
  };
  const camLookAt = new THREE.Vector3(-14.0, -1.0, 0.0);

  canvas.addEventListener("pointerdown", (e) => {
    camState.dragging = true;
    // Right-drag or Shift+drag pans the view so the far wings of the station can be inspected up close
    camState.panning = e.button === 2 || e.shiftKey;
    camState.lastX = e.clientX;
    camState.lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("dblclick", () => {
    camLookAt.set(-14.0, -1.0, 0.0);
    camState.targetYaw = -0.04;
    camState.targetPitch = 0.14;
    camState.targetDistance = 122.0;
  });

  window.addEventListener("pointermove", (e) => {
    camState.pointerNx = (e.clientX / window.innerWidth) * 2 - 1;
    camState.pointerNy = (e.clientY / window.innerHeight) * 2 - 1;
    if (!camState.dragging) return;
    const dx = e.clientX - camState.lastX;
    const dy = e.clientY - camState.lastY;
    camState.lastX = e.clientX;
    camState.lastY = e.clientY;
    if (camState.panning) {
      const k = camState.distance * 0.0013;
      const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      camLookAt.x = clamp(camLookAt.x - Math.cos(camState.yaw) * dx * k, -62, 52);
      camLookAt.z = clamp(camLookAt.z + Math.sin(camState.yaw) * dx * k, -45, 32);
      camLookAt.y = clamp(camLookAt.y + dy * k, -20, 24);
      return;
    }
    camState.targetYaw = Math.max(-1.05, Math.min(1.05, camState.targetYaw - dx * 0.0045));
    camState.targetPitch = Math.max(-0.46, Math.min(0.60, camState.targetPitch + dy * 0.004));
  });

  window.addEventListener("pointerup", () => {
    camState.dragging = false;
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      camState.targetDistance = Math.max(14.0, Math.min(200.0, camState.targetDistance + e.deltaY * 0.04));
    },
    { passive: false }
  );

  function onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (w < 768 && camState.targetDistance < 170) {
      camState.targetDistance = 175;
    }
  }
  onResize();
  window.addEventListener("resize", onResize);

  /* ==========================================================================
     10. Silky 60 FPS Animation Loop + Wallpaper Host Bridge
     ========================================================================== */
  let simTime = 0;
  let lastTs = performance.now();
  let isPaused = false;
  let rafId = null;

  function animate(now) {
    if (isPaused) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(animate);
    if (document.hidden) {
      lastTs = now;
      return;
    }

    const dt = Math.min((now - lastTs) * 0.001, 0.05);
    lastTs = now;
    simTime += dt;

    // 1) Black Hole shaders & camera-facing gravitational lensing plane
    horizonMat.uniforms.uTime.value = simTime;
    lensingUniforms.uTime.value = simTime;
    lensingPlane.lookAt(camera.position);
    for (let i = 0; i < diskMats.length; i++) {
      diskMats[i].uniforms.uTime.value = simTime;
    }

    // 2) Update 2,400 braided 3D orbiting plasma motes & local station dust
    const posArr = dustGeo.attributes.position.array;
    const tiltCos = Math.cos(0.29), tiltSin = Math.sin(0.29);
    const pitchCos = Math.cos(0.24), pitchSin = Math.sin(0.24);
    for (let i = 0; i < dustCount; i++) {
      const d = dustData[i];
      if (d.fg) {
        d.x += d.vx * dt;
        if (d.x > -10) d.x = -34;
        posArr[i * 3] = d.x;
        posArr[i * 3 + 1] = d.y + Math.sin(simTime * 0.4 + d.phase) * 0.35;
        posArr[i * 3 + 2] = d.z;
      } else {
        d.angle -= d.speed * dt;
        const lx = Math.cos(d.angle) * d.r;
        const lz = Math.sin(d.angle) * d.r;
        const ly = d.yOff;
        const y1 = ly * pitchCos - lz * pitchSin;
        const z1 = ly * pitchSin + lz * pitchCos;
        const x2 = lx * tiltCos - y1 * tiltSin;
        const y2 = lx * tiltSin + y1 * tiltCos;
        posArr[i * 3] = BH_POS.x + x2 * BH_SCALE;
        posArr[i * 3 + 1] = BH_POS.y + y2 * BH_SCALE;
        posArr[i * 3 + 2] = BH_POS.z + z1 * BH_SCALE;
      }
    }
    dustGeo.attributes.position.needsUpdate = true;

    // 3) Colossal Megastructure Kinetic Mechanics
    outerRing.rotation.y = simTime * 0.068;
    innerRing.rotation.y = -simTime * 0.115; // Counter-rotating inner science ring!
    mainRadar.rotation.y = simTime * 0.52;
    stationRoot.position.y = -1.2 + Math.sin(simTime * 0.28) * 0.28;

    // Exterior Glass Elevator pod smoothly riding up & down the central spire!
    elevatorPod.position.y = Math.sin(simTime * 0.35) * 5.6;

    // Solar arrays slowly tracking the Black Hole's warm radiation
    solarWings.forEach((w, idx) => {
      w.rotation.x = Math.sin(simTime * 0.20 + idx * 0.8) * 0.15;
    });

    // Hangar Gantry Crane gliding back & forth
    craneCarriage.position.x = Math.sin(simTime * 0.42) * 3.6;
    const hoist = 0.85 + Math.sin(simTime * 0.84) * 0.36;
    craneCable.scale.y = hoist * 1.9;
    craneCable.position.y = -hoist * 0.95;
    cranePayload.position.y = -hoist * 1.9 - 0.4;

    // Incoming Mini Shuttle hovering visibly above the front-left Hangar approach lane!
    incomingShuttle.position.set(
      -12.8 + Math.sin(simTime * 0.34) * 2.6,
      2.1 + Math.sin(simTime * 0.88) * 0.45,
      8.8 + Math.cos(simTime * 0.34) * 1.9
    );
    incomingShuttle.rotation.y = Math.PI + Math.sin(simTime * 0.32) * 0.22;
    incomingShuttle.rotation.z = Math.cos(simTime * 0.65) * 0.07;

    // Blinking aviation beacons
    beacons.forEach((b, i) => {
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(simTime * 3.2 + i * 1.3), 3.0);
      b.material.emissiveIntensity = 0.35 + pulse * 2.4;
    });

    // 4) Animate All 14 Minecraft Astronauts!
    welder1.rightArm.rotation.x = -1.05 + Math.sin(simTime * 8.6) * 0.16;
    welder1.leftArm.rotation.x = -0.45 + Math.cos(simTime * 2.5) * 0.12;
    welder1.root.position.y = -1.2 + Math.sin(simTime * 1.5) * 0.09;

    welder2.rightArm.rotation.x = -1.0 + Math.cos(simTime * 7.8) * 0.18;
    welder2.root.position.y = -0.4 + Math.cos(simTime * 1.4) * 0.09;

    supervisor.leftArm.rotation.x = -0.88 + Math.sin(simTime * 1.9) * 0.08;
    supervisor.head.rotation.y = Math.sin(simTime * 1.1) * 0.25;
    supervisor.root.position.y = 1.4 + Math.sin(simTime * 1.2 + 0.8) * 0.12;

    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        resetSpark(s);
      } else {
        s.mesh.position.addScaledVector(s.vel, dt);
        s.mesh.scale.setScalar(0.1 * (1.0 - s.life / s.maxLife));
      }
    }

    // Hangar ground crew
    marshall.leftArm.rotation.z = 2.4 + Math.sin(simTime * 4.4) * 0.45;
    marshall.rightArm.rotation.z = -2.4 - Math.sin(simTime * 4.4) * 0.45;

    const h1 = Math.sin(simTime * 0.52);
    hauler1.root.position.x = -0.6 + h1 * 2.8;
    hauler1.root.rotation.y = Math.cos(simTime * 0.52) >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    hauler1.leftLeg.rotation.x = Math.sin(simTime * 5.8) * 0.52;
    hauler1.rightLeg.rotation.x = -Math.sin(simTime * 5.8) * 0.52;

    const h2 = Math.sin(simTime * 0.44 + 1.6);
    hauler2.root.position.x = 0.8 + h2 * 2.4;
    hauler2.root.rotation.y = Math.cos(simTime * 0.44 + 1.6) >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    hauler2.leftLeg.rotation.x = Math.sin(simTime * 5.2) * 0.5;
    hauler2.rightLeg.rotation.x = -Math.sin(simTime * 5.2) * 0.5;

    // Spine catwalk patrollers
    const p1 = Math.sin(simTime * 0.34);
    patroller1.root.position.x = 5.5 + p1 * 4.8;
    patroller1.root.rotation.y = Math.cos(simTime * 0.34) >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    patroller1.leftLeg.rotation.x = Math.sin(simTime * 5.0) * 0.5;
    patroller1.rightLeg.rotation.x = -Math.sin(simTime * 5.0) * 0.5;
    patroller1.leftArm.rotation.x = -Math.sin(simTime * 5.0) * 0.4;
    patroller1.rightArm.rotation.x = Math.sin(simTime * 5.0) * 0.4;

    const p2 = Math.sin(simTime * 0.38 + 2.1);
    patroller2.root.position.x = -5.8 + p2 * 3.2;
    patroller2.root.rotation.y = Math.cos(simTime * 0.38 + 2.1) >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    patroller2.leftLeg.rotation.x = Math.sin(simTime * 5.2) * 0.5;
    patroller2.rightLeg.rotation.x = -Math.sin(simTime * 5.2) * 0.5;

    // Dual-ring EVA crew + jetpack thruster puffs
    ringEva1.root.position.y = 3.6 + Math.sin(simTime * 1.1) * 0.35;
    ringEva1.leftLeg.rotation.x = Math.sin(simTime * 2.1) * 0.28;
    ringEva1.rightLeg.rotation.x = -Math.sin(simTime * 2.1) * 0.28;

    ringEva2.root.position.y = 3.8 + Math.cos(simTime * 0.95) * 0.32;
    ringEva2.rightArm.rotation.x = -0.75 + Math.sin(simTime * 2.3) * 0.22;

    ringEva3.root.position.y = 5.6 + Math.sin(simTime * 1.25 + 1.4) * 0.28;
    ringEva3.leftArm.rotation.z = 0.35 + Math.sin(simTime * 1.9) * 0.2;

    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const age = (simTime * 0.85 + pf.phase) % 1.0;
      pf.mesh.position.set(
        ringEva1.root.position.x + 0.32 + age * 0.65,
        ringEva1.root.position.y - 0.1 - age * 0.42,
        ringEva1.root.position.z - 0.28 - age * 0.45
      );
      pf.mesh.scale.setScalar(Math.max(0.01, 0.15 * (1.0 - age)));
      pf.mesh.material.opacity = 0.6 * (1.0 - age);
    }

    // Spire watchers & foreground CubeSat tech
    spireWatcher1.head.rotation.y = Math.sin(simTime * 0.55) * 0.3;
    spireWatcher2.head.rotation.y = Math.cos(simTime * 0.48) * 0.28;

    satPod.position.y = -7.4 + Math.sin(simTime * 0.95 + 1.0) * 0.3;
    cubeSat.rotation.y = simTime * 0.52;
    cubeSat.rotation.x = Math.sin(simTime * 0.38) * 0.22;
    satMech.rightArm.rotation.x = -0.95 + Math.sin(simTime * 2.6) * 0.24;
    satMech.leftLeg.rotation.x = Math.sin(simTime * 1.6) * 0.22;
    satMech.rightLeg.rotation.x = -Math.sin(simTime * 1.6) * 0.22;

    // 4 Patrol Drones
    drones.forEach((d) => {
      const a = simTime * d.spd + d.ph;
      d.mesh.position.set(
        d.cx + Math.cos(a) * d.rx,
        d.cy + Math.sin(a * 2.0) * 1.4,
        d.cz + Math.sin(a) * d.rz
      );
      d.mesh.rotation.y = -a + (d.spd > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
    });

    expansionUpdate(simTime, dt);

    // 5) Smooth Camera Orbit & Parallax
    const idleYaw = camState.dragging ? 0 : camState.pointerNx * 0.07 + Math.sin(simTime * 0.10) * 0.03;
    const idlePitch = camState.dragging ? 0 : -camState.pointerNy * 0.045;
    camState.yaw += (camState.targetYaw + idleYaw - camState.yaw) * 0.06;
    camState.pitch += (camState.targetPitch + idlePitch - camState.pitch) * 0.06;
    camState.distance += (camState.targetDistance - camState.distance) * 0.08;

    camera.position.x = camLookAt.x + Math.sin(camState.yaw) * Math.cos(camState.pitch) * camState.distance;
    camera.position.y = camLookAt.y + Math.sin(camState.pitch) * camState.distance + 2.4;
    camera.position.z = camLookAt.z + Math.cos(camState.yaw) * Math.cos(camState.pitch) * camState.distance;
    camera.lookAt(camLookAt);

    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(animate);

  // Bridge for native HorizonWallpaper.exe host (zero effect in regular browser)
  const returnBtn = document.getElementById("wp-return-btn");
  function requestToggleMode() {
    if (window.chrome && window.chrome.webview) {
      window.chrome.webview.postMessage("toggle");
    }
  }
  if (returnBtn) {
    returnBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      requestToggleMode();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("mode-interactive")) {
      requestToggleMode();
    }
  });

  window.HorizonApp = {
    setMode(mode) {
      const isInteractive = mode === "interactive";
      document.body.classList.toggle("mode-interactive", isInteractive);
      document.body.classList.toggle("mode-wallpaper", !isInteractive);
      if (returnBtn) returnBtn.hidden = !isInteractive;
      if (!isInteractive) {
        camState.dragging = false;
        camState.panning = false;
      }
    },
    setPaused(paused) {
      const next = Boolean(paused);
      if (next === isPaused) return;
      isPaused = next;
      if (!isPaused && !rafId) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    },
    resetCamera() {
      camLookAt.set(-14.0, -1.0, 0.0);
      camState.targetYaw = -0.04;
      camState.targetPitch = 0.14;
      camState.targetDistance = 122.0;
    }
  };
})();
