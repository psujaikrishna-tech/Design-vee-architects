import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type CameraPreset = 'perspective' | 'elevation' | 'plan';

export interface SceneController {
  setPreset: (preset: CameraPreset) => void;
  setExploded: (exploded: boolean) => void;
  setOrbitMode: (enabled: boolean) => void;
  setAutoRotate: (enabled: boolean) => void;
  resetView: () => void;
  setScrollProgress: (progress: number) => void;
  setInView: (inView: boolean) => void;
  dispose: () => void;
}

interface PresetConfig {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

const CAMERA_PRESETS: Record<CameraPreset, PresetConfig> = {
  perspective: {
    position: new THREE.Vector3(8.6, 5.4, 9.6),
    target: new THREE.Vector3(-0.35, 1.45, 0),
  },
  elevation: {
    position: new THREE.Vector3(0.8, 2.35, 11.4),
    target: new THREE.Vector3(-0.15, 1.5, 0),
  },
  plan: {
    position: new THREE.Vector3(-0.2, 13.8, 2.4),
    target: new THREE.Vector3(-0.2, 0.5, 0),
  },
};

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

export function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function createTravertineTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ddd3c4';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.045) * 0.5 + 0.5;
    const alpha = 0.03 + wave * 0.06;
    ctx.fillStyle = y % 4 === 0 ? `rgba(148, 131, 108, ${alpha})` : `rgba(246, 240, 230, ${alpha})`;
    ctx.fillRect(0, y, 512, 1.5);
  }

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const w = 8 + rand() * 44;
    const h = 1 + rand() * 2;
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(118, 102, 82, ${0.05 + rand() * 0.08})`
        : `rgba(255, 250, 242, ${0.08 + rand() * 0.08})`;
    ctx.fillRect(x, y, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

function createTeakTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3b2419';
  ctx.fillRect(0, 0, 256, 512);

  for (let x = 0; x < 256; x += 2) {
    const grain = Math.sin(x * 0.19) * 0.5 + Math.cos(x * 0.07) * 0.5;
    const alpha = 0.06 + Math.abs(grain) * 0.14;
    ctx.fillStyle = grain > 0 ? `rgba(110, 68, 44, ${alpha})` : `rgba(24, 13, 9, ${alpha})`;
    ctx.fillRect(x, 0, 1.8, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.30)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFloorplanLines(): THREE.LineSegments {
  const pts: number[] = [];
  const pushLine = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
    pts.push(x1, y1, z1, x2, y2, z2);
  };

  // Placed strictly beneath the plinth (y = -0.025) so zero coplanar flicker occurs
  const y = -0.025;
  const size = 6.2;
  for (let i = -6; i <= 6; i++) {
    const t = (i / 6) * size;
    pushLine(t, y, -size, t, y, size);
    pushLine(-size, y, t, size, y, t);
  }

  const planBoxes = [
    [-3.8, -2.5, 3.8, 2.5],
    [-3.2, -1.9, 0.4, 1.9],
    [0.8, -1.9, 3.2, 0.4],
    [0.8, 0.65, 3.2, 1.9],
  ];
  for (const [x1, z1, x2, z2] of planBoxes) {
    pushLine(x1, y + 0.008, z1, x2, y + 0.008, z1);
    pushLine(x2, y + 0.008, z1, x2, y + 0.008, z2);
    pushLine(x2, y + 0.008, z2, x1, y + 0.008, z2);
    pushLine(x1, y + 0.008, z2, x1, y + 0.008, z1);
  }

  pushLine(-7.6, y, 0, -6.2, y, 0);
  pushLine(6.2, y, 0, 7.6, y, 0);
  pushLine(0, y, -7.6, 0, y, -6.2);
  pushLine(0, y, 6.2, 0, y, 7.6);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));

  const mat = new THREE.LineBasicMaterial({
    color: 0xc9a46c,
    transparent: true,
    opacity: 0.26,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  return new THREE.LineSegments(geo, mat);
}

function createArchitecturalEdges(
  geometry: THREE.BufferGeometry,
  color: number,
  opacity: number,
  scalePad = 1.003,
) {
  const edges = new THREE.EdgesGeometry(geometry, 25);
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const lines = new THREE.LineSegments(edges, mat);
  lines.scale.setScalar(scalePad);
  return lines;
}

export function mountArchitecturalScene(
  container: HTMLElement,
  onContextLost?: () => void,
  onContextRestored?: () => void,
): SceneController {
  const isSoftwareGl = detectSoftwareGl();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0b0d);
  scene.fog = new THREE.FogExp2(0x0b0b0d, 0.036);

  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  // Near plane bumped to 0.5 for ~5x better depth-buffer precision (eliminates Z-fighting)
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.5, 90);
  camera.position.copy(CAMERA_PRESETS.perspective.position);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = false;

  container.appendChild(renderer.domElement);

  // OrbitControls for full 360-degree model rotation when Orbit Mode is enabled
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.enableRotate = true;
  controls.minDistance = 6.2;
  controls.maxDistance = 24;
  controls.minPolarAngle = 0.14;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.autoRotateSpeed = 1.35;
  controls.target.copy(CAMERA_PRESETS.perspective.target);
  controls.enabled = false; // Starts in classic parallax mode until user activates 360° Orbit

  let isPresetTransitioning = false;
  controls.addEventListener('start', () => {
    // Yield immediately to user drag/wheel so camera never fights manual orbiting
    isPresetTransitioning = false;
  });

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    onContextLost?.();
  };
  const handleContextRestored = () => {
    onContextRestored?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.72;
  pmremGenerator.dispose();

  // Strictly 1 AmbientLight + 1 DirectionalLight for locked 60fps
  const ambientLight = new THREE.AmbientLight(0xd8cfc4, 0.74);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffe9c7, 1.85);
  keyLight.position.set(7.5, 11, 6.5);
  scene.add(keyLight);

  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const travertineTex = createTravertineTexture(maxAnisotropy);
  const teakTex = createTeakTexture(maxAnisotropy);
  const shadowTex = createContactShadowTexture();

  // Shared PBR Materials
  const travertineMat = new THREE.MeshStandardMaterial({
    map: travertineTex,
    color: 0xe6ddd0,
    roughness: 0.78,
    metalness: 0.04,
  });

  const darkPlinthMat = new THREE.MeshStandardMaterial({
    color: 0x16161a,
    roughness: 0.84,
    metalness: 0.14,
  });

  const teakMat = new THREE.MeshStandardMaterial({
    map: teakTex,
    color: 0x7b4c33,
    roughness: 0.62,
    metalness: 0.08,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9a46c,
    roughness: 0.24,
    metalness: 0.92,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbfd0d8,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const glowStripMat = new THREE.MeshBasicMaterial({
    color: 0xe6c182,
    transparent: true,
    opacity: 0.82,
  });

  // Ground datum & floorplan strictly separated along Y so zero Z-fighting happens
  const groundGroup = new THREE.Group();

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 8.8),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.05;
  groundGroup.add(shadowPlane);

  const floorplanLines = createFloorplanLines();
  groundGroup.add(floorplanLines);

  const ringGeo = new THREE.RingGeometry(4.85, 4.91, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xc9a46c,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const datumRing = new THREE.Mesh(ringGeo, ringMat);
  datumRing.rotation.x = -Math.PI / 2;
  datumRing.position.y = -0.012;
  groundGroup.add(datumRing);

  scene.add(groundGroup);

  const pavilionRoot = new THREE.Group();
  scene.add(pavilionRoot);

  const layerPlinth = new THREE.Group();
  const layerGroundCore = new THREE.Group();
  const layerMidSlab = new THREE.Group();
  const layerUpperPavilion = new THREE.Group();
  const layerRoofCanopy = new THREE.Group();
  const layerWireframe = new THREE.Group();

  pavilionRoot.add(
    layerPlinth,
    layerGroundCore,
    layerMidSlab,
    layerUpperPavilion,
    layerRoofCanopy,
    layerWireframe,
  );

  // --- LAYER 1: Stepped Obsidian & Travertine Plinth (explicit vertical clearance) ---
  // basePad Y: [0.00, 0.20]
  const basePadGeo = new THREE.BoxGeometry(7.2, 0.2, 4.6);
  const basePad = new THREE.Mesh(basePadGeo, darkPlinthMat);
  basePad.position.set(0, 0.1, 0);
  layerPlinth.add(basePad);

  const baseEdges = createArchitecturalEdges(basePadGeo, 0xc9a46c, 0.26, 1.004);
  baseEdges.position.copy(basePad.position);
  layerPlinth.add(baseEdges);

  // upperStep sits cleanly atop basePad with +0.006 lift -> Y: [0.206, 0.346]
  const upperStepGeo = new THREE.BoxGeometry(6.1, 0.14, 3.8);
  const upperStep = new THREE.Mesh(upperStepGeo, travertineMat);
  upperStep.position.set(-0.25, 0.276, 0.1);
  layerPlinth.add(upperStep);

  // Recessed warm strip floating cleanly in front of upperStep Z=2.03
  const stepGlow = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.025, 0.04), glowStripMat);
  stepGlow.position.set(-0.25, 0.22, 2.025);
  layerPlinth.add(stepGlow);

  // --- LAYER 2: Ground-Level Core (zero coplanar intersections) ---
  // Y: [0.352, 1.872] (clean 0.006 clearance above upperStep and below midSlab)
  const coreH = 1.52;
  const coreY = 0.352 + coreH / 2;

  // rearWall X: [-3.05, 2.15], Z: [-1.47, -1.23]
  const rearWallGeo = new THREE.BoxGeometry(5.2, coreH, 0.24);
  const rearWall = new THREE.Mesh(rearWallGeo, travertineMat);
  rearWall.position.set(-0.45, coreY, -1.35);
  layerGroundCore.add(rearWall);

  // sidePier butts cleanly IN FRONT of rearWall (Z: [-1.22, 1.30]) — zero overlap!
  const sidePierGeo = new THREE.BoxGeometry(0.28, coreH, 2.52);
  const sidePier = new THREE.Mesh(sidePierGeo, travertineMat);
  sidePier.position.set(-2.91, coreY, 0.04);
  layerGroundCore.add(sidePier);

  // Smoked-teak architectural louver screen (cleanly centered inside core)
  const louverGeo = new THREE.BoxGeometry(0.08, 1.46, 0.24);
  const louverCount = 11;
  const louvers = new THREE.InstancedMesh(louverGeo, teakMat, louverCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < louverCount; i++) {
    dummy.position.set(-2.22 + i * 0.22, coreY, -0.15);
    dummy.rotation.set(0, 0.24, 0);
    dummy.updateMatrix();
    louvers.setMatrixAt(i, dummy.matrix);
  }
  louvers.instanceMatrix.needsUpdate = true;
  louvers.computeBoundingSphere();
  layerGroundCore.add(louvers);

  // Ground glass curtain wall (X: [-0.90, 2.22], Z: [1.195, 1.245])
  const glassWallGeo = new THREE.BoxGeometry(3.12, 1.46, 0.05);
  const groundGlass = new THREE.Mesh(glassWallGeo, glassMat);
  groundGlass.position.set(0.66, coreY, 1.22);
  groundGlass.renderOrder = 2;
  layerGroundCore.add(groundGlass);

  // Brushed brass structural columns
  const columnGeo = new THREE.CylinderGeometry(0.05, 0.05, coreH, 14);
  const columnPositions: [number, number][] = [
    [2.28, 1.22],
    [0.66, 1.22],
    [-0.96, 1.22],
    [2.28, -1.2],
  ];
  for (const [cx, cz] of columnPositions) {
    const col = new THREE.Mesh(columnGeo, brassMat);
    col.position.set(cx, coreY, cz);
    layerGroundCore.add(col);
  }

  // --- LAYER 3: Cantilevered Travertine Mezzanine Slab ---
  // Y: [1.88, 2.08]
  const midSlabGeo = new THREE.BoxGeometry(6.8, 0.2, 3.6);
  const midSlab = new THREE.Mesh(midSlabGeo, travertineMat);
  midSlab.position.set(0.35, 1.98, 0.15);
  layerMidSlab.add(midSlab);

  // Separate brass trim skirt BELOW midSlab -> Y: [1.835, 1.878] (zero face overlap with midSlab!)
  const midTrimGeo = new THREE.BoxGeometry(6.86, 0.043, 3.66);
  const midTrim = new THREE.Mesh(midTrimGeo, brassMat);
  midTrim.position.set(0.35, 1.856, 0.15);
  layerMidSlab.add(midTrim);

  // Warm recessed LED strip under cantilever overhang (Z=1.99, well outside slab Z=1.95)
  const overhangGlow = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.024, 0.04), glowStripMat);
  overhangGlow.position.set(1.1, 1.856, 2.0);
  layerMidSlab.add(overhangGlow);

  const midEdges = createArchitecturalEdges(midSlabGeo, 0xe0be86, 0.3, 1.004);
  midEdges.position.copy(midSlab.position);
  layerMidSlab.add(midEdges);

  // --- LAYER 4: Upper Cantilevered Volume & Glass Gallery ---
  // Y: [2.088, 3.458] (clean clearance from midSlab top 2.08 and roof bottom 3.47)
  const upperH = 1.37;
  const upperY = 2.088 + upperH / 2;

  // upperBackWall X: [-0.95, 2.85], Z: [-1.27, -1.05]
  const upperBackWall = new THREE.Mesh(new THREE.BoxGeometry(3.8, upperH, 0.22), travertineMat);
  upperBackWall.position.set(0.95, upperY, -1.16);
  layerUpperPavilion.add(upperBackWall);

  // upperGlassFront X: [-1.35, 2.80], Z: [1.235, 1.285]
  const upperGlassFront = new THREE.Mesh(new THREE.BoxGeometry(4.15, upperH - 0.01, 0.05), glassMat);
  upperGlassFront.position.set(0.725, upperY, 1.26);
  upperGlassFront.renderOrder = 3;
  layerUpperPavilion.add(upperGlassFront);

  // upperGlassSide butts cleanly between upperBackWall (Z=-1.04) and upperGlassFront (Z=1.225) — zero overlap!
  const upperGlassSide = new THREE.Mesh(new THREE.BoxGeometry(0.05, upperH - 0.01, 2.265), glassMat);
  upperGlassSide.position.set(2.825, upperY, 0.092);
  upperGlassSide.renderOrder = 3;
  layerUpperPavilion.add(upperGlassSide);

  // Corner brass post cleanly joining upperGlassFront and upperGlassSide
  const cornerPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, upperH, 0.08), brassMat);
  cornerPost.position.set(2.825, upperY, 1.26);
  layerUpperPavilion.add(cornerPost);

  // Upper smoked-teak vertical accent fins (Z: [1.02, 1.21], clear of front glass at 1.235)
  const finGeo = new THREE.BoxGeometry(0.07, upperH - 0.01, 0.19);
  const finCount = 8;
  const upperFins = new THREE.InstancedMesh(finGeo, teakMat, finCount);
  for (let i = 0; i < finCount; i++) {
    dummy.position.set(-1.42 + i * 0.25, upperY, 1.115);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    upperFins.setMatrixAt(i, dummy.matrix);
  }
  upperFins.instanceMatrix.needsUpdate = true;
  upperFins.computeBoundingSphere();
  layerUpperPavilion.add(upperFins);

  // Brushed brass window mullions straddling glass slightly thicker
  const mullionGeo = new THREE.BoxGeometry(0.04, upperH, 0.11);
  for (let i = 0; i < 4; i++) {
    const mullion = new THREE.Mesh(mullionGeo, brassMat);
    mullion.position.set(-1.32 + i * 1.38, upperY, 1.26);
    layerUpperPavilion.add(mullion);
  }

  // --- LAYER 5: Floating Roof Canopy & Skylight Aperture ---
  // FIX FOR Z-FIGHTING: Split canopy strictly non-overlapping along X!
  //   roofLeft   X: [-2.00, 0.56]  (width 2.56, center -0.72)
  //   aperture   X: [ 0.57, 1.13]  (width 0.56, center  0.85) — bridge pieces sit ONLY here!
  //   roofRight  X: [ 1.14, 3.70]  (width 2.56, center  2.42)
  //   0.01 clear gap prevents ANY coplanar flicker at every camera angle!
  const roofY = 3.55;
  const roofH = 0.16;

  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(2.56, roofH, 3.4), travertineMat);
  roofLeft.position.set(-0.72, roofY, 0.12);
  layerRoofCanopy.add(roofLeft);

  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(2.56, roofH, 3.4), travertineMat);
  roofRight.position.set(2.42, roofY, 0.12);
  layerRoofCanopy.add(roofRight);

  // Dark recessed skylight bridges sit strictly between roofLeft and roofRight AND slightly inset vertically (h=0.14)
  const bridgeH = 0.14;
  const roofFrontBridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, bridgeH, 0.72),
    darkPlinthMat,
  );
  roofFrontBridge.position.set(0.85, roofY, 1.44);
  layerRoofCanopy.add(roofFrontBridge);

  const roofBackBridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, bridgeH, 0.72),
    darkPlinthMat,
  );
  roofBackBridge.position.set(0.85, roofY, -1.2);
  layerRoofCanopy.add(roofBackBridge);

  // Crisp brass fascia rim surrounding the entire canopy with zero face sharing
  const fasciaGeo = new THREE.BoxGeometry(5.82, 0.045, 3.5);
  const fasciaEdge = createArchitecturalEdges(fasciaGeo, 0xe0be86, 0.42, 1.004);
  fasciaEdge.position.set(0.85, 3.655, 0.12);
  layerRoofCanopy.add(fasciaEdge);

  // Soft volumetric-style skylight cone descending from roof aperture
  const coneGeo = new THREE.CylinderGeometry(0.42, 1.62, 3.35, 32, 1, true);
  const coneMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0xe6c387) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float fadeTop = smoothstep(1.0, 0.72, vUv.y);
        float fadeBottom = smoothstep(0.0, 0.85, vUv.y);
        float alpha = fadeTop * fadeBottom * 0.14;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const skylightCone = new THREE.Mesh(coneGeo, coneMat);
  skylightCone.position.set(0.85, 1.78, 0.12);
  skylightCone.renderOrder = 4;
  layerRoofCanopy.add(skylightCone);

  // --- LAYER 6: Floating CAD Wireframe Envelope & Datum Nodes ---
  const envBoxGeo = new THREE.BoxGeometry(7.9, 4.45, 5.2);
  const envWire = createArchitecturalEdges(envBoxGeo, 0xc9a46c, 0.18, 1.0);
  envWire.position.set(0.15, 2.25, 0.05);
  layerWireframe.add(envWire);

  const nodeGeo = new THREE.OctahedronGeometry(0.055, 0);
  const nodeCoords: [number, number, number][] = [
    [-3.8, 0.025, -2.55],
    [4.1, 0.025, -2.55],
    [4.1, 0.025, 2.65],
    [-3.8, 0.025, 2.65],
    [-3.8, 4.475, -2.55],
    [4.1, 4.475, -2.55],
    [4.1, 4.475, 2.65],
    [-3.8, 4.475, 2.65],
  ];
  const nodeInstances = new THREE.InstancedMesh(nodeGeo, brassMat, nodeCoords.length);
  nodeCoords.forEach(([x, y, z], idx) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    nodeInstances.setMatrixAt(idx, dummy.matrix);
  });
  nodeInstances.instanceMatrix.needsUpdate = true;
  nodeInstances.computeBoundingSphere();
  layerWireframe.add(nodeInstances);

  // Subtle architectural dust motes
  const dustCount = 36;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const angle = (i / dustCount) * Math.PI * 2;
    const radius = 2.6 + (i % 5) * 0.9;
    dustPositions[i * 3] = Math.cos(angle) * radius;
    dustPositions[i * 3 + 1] = 0.5 + ((i * 0.67) % 4.6);
    dustPositions[i * 3 + 2] = Math.sin(angle) * radius;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xe6c896,
    size: 0.055,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  // State & zero-GC scratch objects
  let currentPreset: CameraPreset = 'perspective';
  let orbitMode = false;
  let autoRotateEnabled = false;
  let explodedTarget = 0;
  let explodedCurrent = 0;
  let scrollProgress = 0;
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let inView = true;
  let disposed = false;
  let tabVisible = !document.hidden;
  let offsetX = 0;

  const camPos = camera.position.clone();
  const camTarget = CAMERA_PRESETS.perspective.target.clone();
  const _desiredCamPos = new THREE.Vector3();
  const _desiredTarget = new THREE.Vector3();
  const _basePos = new THREE.Vector3();

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const updateDesktopFraming = (w: number) => {
    offsetX = w >= 1024 && !orbitMode ? 1.25 : 0.0;
    pavilionRoot.position.x = offsetX;
    groundGroup.position.x = offsetX;
  };
  updateDesktopFraming(width);

  const handlePointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || orbitMode) return;
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    pointerTargetX = THREE.MathUtils.clamp(nx, -1, 1);
    pointerTargetY = THREE.MathUtils.clamp(ny, -1, 1);
  };

  const handleOrientation = (e: DeviceOrientationEvent) => {
    if (orbitMode || e.gamma === null || e.beta === null) return;
    pointerTargetX = THREE.MathUtils.clamp(e.gamma / 28, -1, 1);
    pointerTargetY = THREE.MathUtils.clamp((e.beta - 42) / 30, -1, 1);
  };

  const handleVisibility = () => {
    tabVisible = !document.hidden;
    if (tabVisible && inView) startLoop();
    else stopLoop();
  };

  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    updateDesktopFraming(w);
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('deviceorientation', handleOrientation, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  let frameId = 0;
  let running = false;
  let lastTime = performance.now();
  let elapsed = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 85);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed || !running) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 6);
  }

  function tick() {
    if (disposed || !running) return;
    const now = performance.now();
    const dt = Math.min((now - lastTime) * 0.001, 0.05);
    lastTime = now;
    elapsed += dt;

    explodedCurrent = THREE.MathUtils.damp(explodedCurrent, explodedTarget, 4.2, dt);

    layerPlinth.position.y = -explodedCurrent * 0.45;
    layerGroundCore.position.y = explodedCurrent * 0.08;
    layerMidSlab.position.y = explodedCurrent * 0.68;
    layerUpperPavilion.position.y = explodedCurrent * 1.25;
    layerRoofCanopy.position.y = explodedCurrent * 1.88;
    layerWireframe.scale.setScalar(1 + explodedCurrent * 0.14);

    // Smoothly recenter pavilion when orbiting 360° around it
    const targetOffsetX = container.clientWidth >= 1024 && !orbitMode ? 1.25 : 0.0;
    offsetX = THREE.MathUtils.damp(offsetX, targetOffsetX, 3.6, dt);
    pavilionRoot.position.x = offsetX;
    groundGroup.position.x = offsetX;

    dustPoints.rotation.y = elapsed * 0.025;

    if (orbitMode) {
      // Gently return pavilion yaw to 0 so orbit camera angles stay true
      pavilionRoot.rotation.y = THREE.MathUtils.damp(pavilionRoot.rotation.y, 0, 4.0, dt);
      groundGroup.rotation.y = pavilionRoot.rotation.y;

      if (isPresetTransitioning) {
        const preset = CAMERA_PRESETS[currentPreset];
        _desiredCamPos.copy(preset.position);
        _desiredTarget.set(0, preset.target.y + explodedCurrent * 0.5, 0);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, 4.0, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, 4.0, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, 4.0, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, 4.2, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, 4.2, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, 4.2, dt);

        if (camera.position.distanceToSquared(_desiredCamPos) < 0.01) {
          isPresetTransitioning = false;
        }
      }

      controls.autoRotate = autoRotateEnabled;
      controls.update();
    } else {
      // Classic parallax setup preserved
      pointerX = THREE.MathUtils.damp(pointerX, pointerTargetX, 3.6, dt);
      pointerY = THREE.MathUtils.damp(pointerY, pointerTargetY, 3.6, dt);

      const targetRotY = autoRotateEnabled
        ? pavilionRoot.rotation.y + dt * 0.28
        : Math.sin(elapsed * 0.2) * 0.045 + scrollProgress * 0.42;
      pavilionRoot.rotation.y = autoRotateEnabled
        ? targetRotY
        : THREE.MathUtils.damp(pavilionRoot.rotation.y, targetRotY, 3.0, dt);
      groundGroup.rotation.y = pavilionRoot.rotation.y;

      const preset = CAMERA_PRESETS[currentPreset];
      _basePos.copy(preset.position);

      const parallaxScale = currentPreset === 'plan' ? 0.55 : 1.0;
      _desiredCamPos.set(
        _basePos.x + pointerX * 1.15 * parallaxScale,
        _basePos.y - pointerY * 0.62 * parallaxScale + scrollProgress * 1.1,
        _basePos.z + Math.abs(pointerX) * 0.25,
      );
      _desiredTarget.copy(preset.target);
      _desiredTarget.y += explodedCurrent * 0.52;

      camPos.x = THREE.MathUtils.damp(camPos.x, _desiredCamPos.x, 3.2, dt);
      camPos.y = THREE.MathUtils.damp(camPos.y, _desiredCamPos.y, 3.2, dt);
      camPos.z = THREE.MathUtils.damp(camPos.z, _desiredCamPos.z, 3.2, dt);

      camTarget.x = THREE.MathUtils.damp(camTarget.x, _desiredTarget.x, 3.4, dt);
      camTarget.y = THREE.MathUtils.damp(camTarget.y, _desiredTarget.y, 3.4, dt);
      camTarget.z = THREE.MathUtils.damp(camTarget.z, _desiredTarget.z, 3.4, dt);

      camera.position.copy(camPos);
      camera.lookAt(camTarget);
    }

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  function startLoop() {
    if (disposed || running || !inView || !tabVisible) return;
    running = true;
    lastTime = performance.now();
    tick();
  }

  function stopLoop() {
    running = false;
    cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  }

  startLoop();

  return {
    setPreset(preset: CameraPreset) {
      currentPreset = preset;
      if (orbitMode) {
        isPresetTransitioning = true;
      }
    },
    setExploded(exploded: boolean) {
      explodedTarget = exploded ? 1 : 0;
    },
    setOrbitMode(enabled: boolean) {
      orbitMode = enabled;
      controls.enabled = enabled;
      if (enabled) {
        // Seed OrbitControls target and let user immediately drag 360° around the pavilion
        controls.target.set(0, 1.45 + explodedCurrent * 0.5, 0);
        isPresetTransitioning = false;
      } else {
        // Sync parallax camera smoothly back from current orbit angle
        camPos.copy(camera.position);
        camTarget.copy(controls.target);
        controls.autoRotate = false;
      }
    },
    setAutoRotate(enabled: boolean) {
      autoRotateEnabled = enabled;
      controls.autoRotate = orbitMode && enabled;
    },
    resetView() {
      currentPreset = 'perspective';
      explodedTarget = 0;
      if (orbitMode) {
        isPresetTransitioning = true;
      } else {
        pavilionRoot.rotation.y = 0;
        groundGroup.rotation.y = 0;
        pointerTargetX = 0;
        pointerTargetY = 0;
      }
    },
    setScrollProgress(progress: number) {
      scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
    },
    setInView(nextInView: boolean) {
      inView = nextInView;
      if (inView && tabVisible) startLoop();
      else stopLoop();
    },
    dispose() {
      disposed = true;
      stopLoop();
      controls.dispose();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('deviceorientation', handleOrientation);
      document.removeEventListener('visibilitychange', handleVisibility);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });

      travertineTex.dispose();
      teakTex.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
