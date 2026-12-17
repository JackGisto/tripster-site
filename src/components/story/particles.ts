/**
 * Il motore a particelle: un'unica nuvola di punti che passa da una forma
 * all'altra. La GPU mescola due forme alla volta (A e B) con `uMix`; durante
 * il passaggio ogni punto fa un piccolo vortice, così la figura si "scioglie"
 * invece di scorrere in linea retta.
 */
import * as THREE from "three";
import type { ShapeKey, Shapes } from "./shapes";

const VERT = /* glsl */ `
  attribute vec3 posB;
  attribute vec3 colA;
  attribute vec3 colB;
  attribute float ownA;
  attribute float ownB;
  attribute float seed;
  attribute float order;

  uniform float uMix;
  uniform float uSwirl;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixel;
  uniform vec2  uMouse;
  uniform float uRepel;
  uniform float uFocus;      // 1 = J, 2 = Ali, 0 = nessuno
  uniform float uRoute;      // quanta strada è disegnata
  uniform float uRouteOn;    // 1 sulle mappe
  uniform float uDrive;      // velocità delle scie
  uniform float uBack;       // quanto si spengono i punti sul retro del globo
  uniform float uDim;        // quanto si spegne chi non è in primo piano

  varying vec3 vColor;
  varying float vAlpha;

  float dimFor(float own) {
    float other = (own > 0.5 && own < 2.5 && uFocus > 0.5 && abs(own - uFocus) > 0.5) ? 1.0 : 0.0;
    return other;
  }

  void main() {
    float e = uMix;
    vec3 p = mix(position, posB, e);

    // vortice durante il passaggio
    float w = e * (1.0 - e) * 4.0;
    p += vec3(
      sin(seed * 12.9 + uTime * 0.7 + p.y),
      cos(seed * 7.1 + uTime * 0.6 + p.x),
      sin(seed * 3.7 + uTime * 0.5)
    ) * w * uSwirl * (0.6 + seed);

    // respiro leggero, sempre
    p += vec3(sin(uTime * 0.8 + seed * 6.28), cos(uTime * 0.9 + seed * 4.0), sin(uTime * 0.7 + seed * 9.0)) * 0.012;

    // scie della strada
    float own = e < 0.5 ? ownA : ownB;
    if (own > 3.5) {
      p.x = mod(p.x - uTime * uDrive * (0.6 + seed) + 11.0, 22.0) - 11.0;
    }

    // il mouse spinge via i punti
    vec4 world = modelMatrix * vec4(p, 1.0);
    vec2 d = world.xy - uMouse;
    float r2 = dot(d, d);
    world.xy += normalize(d + 1e-5) * uRepel * exp(-r2 * 2.2);

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;

    float isRoute = order >= 0.0 ? 1.0 : 0.0;
    float drawn = isRoute * uRouteOn * (1.0 - step(order, uRoute));
    float size = uSize * (1.0 + isRoute * uRouteOn * 0.9);
    gl_PointSize = size * uPixel * (10.0 / -mv.z);

    vec3 c = mix(colA, colB, e);
    float dim = mix(dimFor(ownA), dimFor(ownB), e) * uDim;
    float grey = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(c, vec3(grey) * 0.85 + 0.1, dim * 0.5);
    vColor = c;

    float a = 1.0 - dim * 0.35;
    a *= 1.0 - drawn;
    // retro del globo
    float facing = clamp(world.z / 3.3, -1.0, 1.0);
    a *= mix(1.0, smoothstep(-0.6, 0.35, facing) * 0.85 + 0.15, uBack);
    vAlpha = a;
  }
`;

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.32, d) * vAlpha;
    if (a < 0.02) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

export type Engine = {
  setShapes: (a: ShapeKey, b: ShapeKey) => void;
  u: Record<string, { value: number | THREE.Vector2 }>;
  points: THREE.Points;
  camera: THREE.PerspectiveCamera;
  resize: () => void;
  render: (t: number) => void;
  /** Coordinate del mouse in pixel → piano z = 0 della scena. */
  pointer: (x: number, y: number) => void;
  dispose: () => void;
};

export function createEngine(canvas: HTMLCanvasElement, shapes: Shapes): Engine {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const n = shapes.n;
  const geo = new THREE.BufferGeometry();
  const posA = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const posB = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const colA = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const colB = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const ownA = new THREE.BufferAttribute(new Float32Array(n), 1);
  const ownB = new THREE.BufferAttribute(new Float32Array(n), 1);
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) seed[i] = Math.random();
  geo.setAttribute("position", posA);
  geo.setAttribute("posB", posB);
  geo.setAttribute("colA", colA);
  geo.setAttribute("colB", colB);
  geo.setAttribute("ownA", ownA);
  geo.setAttribute("ownB", ownB);
  geo.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  geo.setAttribute("order", new THREE.BufferAttribute(shapes.order, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);

  const u = {
    uMix: { value: 0 },
    uSwirl: { value: 1.2 },
    uTime: { value: 0 },
    uSize: { value: 3.1 },
    uPixel: { value: 1 },
    uMouse: { value: new THREE.Vector2(99, 99) },
    uRepel: { value: 0.35 },
    uFocus: { value: 0 },
    uRoute: { value: 0 },
    uRouteOn: { value: 0 },
    uDrive: { value: 0 },
    uBack: { value: 0 },
    uDim: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: u,
    transparent: true,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let curA: ShapeKey | null = null;
  let curB: ShapeKey | null = null;
  const setShapes = (a: ShapeKey, b: ShapeKey) => {
    if (a !== curA) {
      posA.array.set(shapes[a].pos);
      colA.array.set(shapes[a].col);
      ownA.array.set(shapes[a].own);
      posA.needsUpdate = colA.needsUpdate = ownA.needsUpdate = true;
      curA = a;
    }
    if (b !== curB) {
      posB.array.set(shapes[b].pos);
      colB.array.set(shapes[b].col);
      ownB.array.set(shapes[b].own);
      posB.needsUpdate = colB.needsUpdate = ownB.needsUpdate = true;
      curB = b;
    }
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // sugli schermi stretti la camera arretra quanto basta perché stiano in
    // vista circa 10 unità di larghezza (il camion con J e Ali accanto)
    const visibleW = 2 * 10 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
    const fit = Math.max(1, 11 / visibleW);
    camera.userData.fit = fit;
    camera.updateProjectionMatrix();
    u.uPixel.value = dpr * Math.min(1.25, Math.max(0.8, h / 900));
  };

  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  const pointer = (x: number, y: number) => {
    const ndc = new THREE.Vector2((x / canvas.clientWidth) * 2 - 1, -(y / canvas.clientHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hit)) (u.uMouse.value as THREE.Vector2).set(hit.x, hit.y);
  };

  const render = (t: number) => {
    u.uTime.value = t;
    renderer.render(scene, camera);
  };

  return {
    setShapes,
    u: u as Engine["u"],
    points,
    camera,
    resize,
    render,
    pointer,
    dispose: () => {
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
}
