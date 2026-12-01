// 3D Galaxy S26 Ultra with a live HTML screen: WebGL draws the titanium body (depth, rounded edges, reflections,
// Galaxy camera layout), CSS3D puts any DOM element on the front glass. World units = CSS px of the screen element,
// so CSS3D never deals with sub-pixel scales (that caused clipping bugs before).
// ponytail: generic geometry in S26 Ultra proportions; swap for the official .glb once available.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';

// screenW/H: size of the screen element (CSS px). w/h: render size of the view (CSS px in its container).
export function createPhone3D({ screenW = 360, screenH = 720, w = 450, h = 460, color = 0x8d95a6 } = {}) {
  const B = Math.round(screenW * 0.035), W = screenW + 2 * B, H = screenH + 2 * B; // bezel, body
  const D = Math.round(W * 0.105), R = Math.round(W * 0.075); // thickness (≈ 8 mm on 78 mm), corner radius (Ultra: squarish)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  const css = new CSS3DRenderer();
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  // wide-ish lens, close up: strong perspective so the turn reads as 3D (a long lens makes it look flat)
  const FOV = 44, camera = new THREE.PerspectiveCamera(FOV, w / h, 10, 20000);
  camera.position.z = (H * 1.16) / 2 / Math.tan((FOV / 2 * Math.PI) / 180);
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-600, 800, 1200);
  const rim = new THREE.DirectionalLight(0x6f9bff, 1.6); rim.position.set(900, 200, -600); // blue rim like the campaign visual
  scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.15));

  const phone = new THREE.Group();
  const metal = new THREE.MeshPhysicalMaterial({ color, metalness: 0.75, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 });
  phone.add(new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 8, R), metal));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(W - 4, H - 4), new THREE.MeshPhysicalMaterial({ color: 0x050608, roughness: 0.05, clearcoat: 1 }));
  glass.position.z = D / 2 + 0.5;
  phone.add(glass);
  addUltraCameras(phone, W, H, D, metal);

  // live screen: the element sits on the glass, rounded like the display
  const el = document.createElement('div');
  el.style.cssText = `width:${screenW}px;height:${screenH}px;overflow:hidden;border-radius:${Math.round(R * 0.7)}px;background:#000;`;
  const screen = new CSS3DObject(el);
  screen.position.z = D / 2 + 1;
  phone.add(screen);
  scene.add(phone);

  const api = {
    phone, screenEl: el,
    canvas: renderer.domElement, cssEl: css.domElement,
    // stage scale: the TV stage is CSS-scaled, so render at devicePixelRatio × scale to stay sharp
    resize(scale = 1) {
      renderer.setPixelRatio(Math.min(3, (window.devicePixelRatio || 1) * scale));
      renderer.setSize(w, h, false);
      css.setSize(w, h);
      Object.assign(renderer.domElement.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
      Object.assign(css.domElement.style, { position: 'absolute', left: '0', top: '0' });
    },
    render() { renderer.render(scene, camera); css.render(scene, camera); },
  };
  api.resize();
  return api;
}

// back cameras like the S26 Ultra: three big rings in a column, periscope + flash + laser AF next to it
// (top left seen from the back = +x in model space, the screen faces +z)
function addUltraCameras(g, W, H, D, metal) {
  const back = -D / 2, rad = W * 0.105, step = rad * 2.3, x0 = W / 2 - W * 0.21, y0 = H / 2 - W * 0.21, x1 = x0 - rad * 2.05;
  const hsl = metal.color.getHSL({});
  const ring = new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setHSL(hsl.h, hsl.s * 0.8, Math.max(hsl.l + 0.12, 0.4)), metalness: 0.9, roughness: 0.25 });
  const lensGlass = new THREE.MeshPhysicalMaterial({ color: 0x07080b, metalness: 0.2, roughness: 0.04, clearcoat: 1 });
  const flash = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffe2b0, emissiveIntensity: 0.25 });
  const disc = (x, y, r, depth, mat) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, 48), mat);
    m.rotation.x = Math.PI / 2; m.position.set(x, y, back - depth / 2); g.add(m);
  };
  const lens = (x, y, r) => { disc(x, y, r, D * 0.12, ring); disc(x, y, r * 0.74, D * 0.15, lensGlass); };
  for (let i = 0; i < 3; i++) lens(x0, y0 - i * step, rad);
  lens(x1, y0 + rad * 0.15, rad * 0.5);
  disc(x1, y0 - rad * 1.05, rad * 0.24, D * 0.06, flash);
  disc(x1, y0 - step, rad * 0.28, D * 0.06, lensGlass);
}
