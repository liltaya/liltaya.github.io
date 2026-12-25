// One WebGL stage for every 3D view on the site.
//
// It renders only while it is on screen and the tab is visible, lowers its pixel ratio
// when frames get slow, survives a lost context, and frees its GPU resources when the
// page goes away. With "reduce motion" it draws single frames in response to input.
import {
  ACESFilmicToneMapping,
  BufferGeometry,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  PerspectiveCamera,
  PointLight,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three';
import { builders, makePlatform, type Model, type ModelKey } from './models.js';

export interface StageModel {
  key: ModelKey;
  position?: [number, number, number];
  scale?: number;
  turn?: number;
}

export interface StageLabel {
  text: string;
  at: [number, number, number];
}

export interface StageOptions {
  models: StageModel[];
  labels?: StageLabel[];
  /** 'orbit' turns the whole way round on a turntable, 'sway' swings gently around a fixed view. */
  motion: 'orbit' | 'sway';
  yaw?: number;
  pitch?: number;
  distance?: number;
  target?: [number, number, number];
  turntable?: boolean;
  floor?: boolean;
  /** Freeze the animation at this many seconds, for poster captures. */
  freezeAt?: number;
}

export interface StageHandle {
  dispose(): void;
  setPaused(paused: boolean): void;
}

const OBSIDIAN = 0x0a0f33;
const MAX_DPR = 2;

function floorGrid(): LineSegments {
  const half = 24;
  const step = 1;
  const points: number[] = [];
  for (let i = -half; i <= half; i += step) {
    points.push(-half, 0, i, half, 0, i, i, 0, -half, i, 0, half);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  const material = new LineBasicMaterial({ color: 0x9fb6ff, transparent: true, opacity: 0.18, depthWrite: false });
  return new LineSegments(geometry, material);
}

export function disposeTree(root: Group | Scene): void {
  const seen = new Set<Material | Texture | BufferGeometry>();
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (mesh.geometry && !seen.has(mesh.geometry)) {
      seen.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const material of materials) {
      if (seen.has(material)) continue;
      seen.add(material);
      const map = (material as Material & { map?: Texture | null }).map;
      if (map && !seen.has(map)) {
        seen.add(map);
        map.dispose();
      }
      material.dispose();
    }
  });
}

export function mountStage(root: HTMLElement, options: StageOptions): StageHandle {
  const canvas = root.querySelector('canvas');
  if (!canvas) throw new Error('Stage has no canvas');
  const labelLayer = root.querySelector<HTMLElement>('[data-labels]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)').matches;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(OBSIDIAN, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  // Slow machines, software renderers included, may go below one device pixel per pixel.
  const minDpr = 0.6;
  let dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : MAX_DPR);
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  scene.fog = new Fog(OBSIDIAN, 13, 30);
  const camera = new PerspectiveCamera(30, 1, 0.5, 80);

  scene.add(new HemisphereLight(0xffffff, 0x2a3aa0, 1.35));
  const key = new DirectionalLight(0xffffff, 2.5);
  key.position.set(-6, 9, 6);
  scene.add(key);
  const rim = new DirectionalLight(new Color(0xff6a3d), 1.3);
  rim.position.set(8, 4, -10);
  scene.add(rim);

  const world = new Group();
  scene.add(world);
  if (options.floor) world.add(floorGrid());
  if (options.turntable) world.add(makePlatform());

  const models: Model[] = [];
  for (const entry of options.models) {
    const model = builders[entry.key]();
    model.group.position.set(...(entry.position ?? [0, 0, 0]));
    model.group.scale.setScalar(entry.scale ?? 1);
    model.group.rotation.y = entry.turn ?? 0;
    world.add(model.group);
    models.push(model);
    if (entry.key === 'forge') {
      // Warm light from the die, so the press reads as the hot part of the cell.
      const glow = new PointLight(0xff7a45, 3, 5, 1.6);
      glow.position.set(0, 1.25, 0.2);
      model.group.add(glow);
    }
  }

  const labels = (options.labels ?? []).map((label) => {
    const element = document.createElement('span');
    element.className = 'stage-label';
    element.textContent = label.text;
    labelLayer?.append(element);
    return { element, at: new Vector3(...label.at) };
  });

  const target = new Vector3(...(options.target ?? [0, 1.3, 0]));
  const baseYaw = options.yaw ?? -0.55;
  let yaw = baseYaw;
  let pitch = options.pitch ?? 0.3;
  const distance = options.distance ?? 13;
  let width = 0;
  let height = 0;

  let ready = false;
  let disposed = false;
  let visible = false;
  let paused = false;
  let lost = false;
  let dragging = false;
  let idleUntil = 0;
  let dirty = true;
  let clock = options.freezeAt ?? 0;
  let last = 0;
  let slowFrames = 0;
  let fastFrames = 0;
  let firstFrame = true;
  let swayPhase = 0;
  const projected = new Vector3();

  const moving = (): boolean => !paused && !reduced.matches && options.freezeAt === undefined;

  function resize(): void {
    const box = root.getBoundingClientRect();
    width = Math.max(1, Math.round(box.width));
    height = Math.max(1, Math.round(box.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Keep the subject inside narrow, tall frames by backing the camera off.
    camera.fov = camera.aspect < 1 ? 30 + (1 - camera.aspect) * 22 : 30;
    camera.updateProjectionMatrix();
    dirty = true;
  }

  function placeCamera(): void {
    const flat = Math.cos(pitch) * distance;
    camera.position.set(target.x + Math.sin(yaw) * flat, target.y + Math.sin(pitch) * distance, target.z + Math.cos(yaw) * flat);
    camera.lookAt(target);
  }

  function placeLabels(): void {
    for (const label of labels) {
      projected.copy(label.at).project(camera);
      const hidden = projected.z > 1 || Math.abs(projected.x) > 1.05 || Math.abs(projected.y) > 1.05;
      label.element.style.opacity = hidden ? '0' : '1';
      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;
      label.element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
  }

  function adapt(delta: number): void {
    // Lower the pixel ratio after a run of slow frames, raise it again after a long run of fast ones.
    if (delta > 0.028) {
      slowFrames += delta > 0.055 ? 9 : 1;
      fastFrames = 0;
    } else if (delta < 0.014) {
      fastFrames += 1;
      slowFrames = 0;
    }
    const ceiling = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : MAX_DPR);
    if (slowFrames > 24 && dpr > minDpr) {
      dpr = Math.max(minDpr, dpr - 0.2);
      slowFrames = 0;
    } else if (fastFrames > 300 && dpr < ceiling) {
      dpr = Math.min(ceiling, dpr + 0.2);
      fastFrames = 0;
    } else {
      return;
    }
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    root.dataset.dpr = dpr.toFixed(2);
  }

  function frame(now: number): void {
    const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    if (moving()) {
      clock += delta;
      if (!dragging && now > idleUntil) {
        if (options.motion === 'orbit') {
          yaw += delta * 0.22;
        } else {
          swayPhase += delta * 0.16;
          yaw += (baseYaw + Math.sin(swayPhase) * 0.28 - yaw) * Math.min(1, delta * 1.5);
        }
      }
      adapt(delta);
    } else if (!dirty) {
      return;
    }
    for (const model of models) model.update(clock);
    placeCamera();
    renderer.render(scene, camera);
    placeLabels();
    dirty = false;
    if (firstFrame) {
      firstFrame = false;
      root.dataset.state = 'live';
      root.dataset.dpr = dpr.toFixed(2);
    }
  }

  function sync(): void {
    const run = ready && visible && !document.hidden && !lost;
    last = 0;
    renderer.setAnimationLoop(run ? frame : null);
  }

  const resizer = new ResizeObserver(resize);
  resizer.observe(root);
  const viewer = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      sync();
    },
    { rootMargin: '80px' },
  );
  viewer.observe(root);

  const onVisibility = (): void => sync();
  document.addEventListener('visibilitychange', onVisibility);

  const onLost = (event: Event): void => {
    event.preventDefault();
    lost = true;
    root.dataset.state = 'lost';
    sync();
  };
  const onRestored = (): void => {
    lost = false;
    firstFrame = true;
    dirty = true;
    sync();
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  let startX = 0;
  let startY = 0;
  let startYaw = 0;
  let startPitch = 0;
  const clampPitch = (value: number): number => Math.min(0.9, Math.max(0.06, value));

  const onDown = (event: PointerEvent): void => {
    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    startYaw = yaw;
    startPitch = pitch;
    canvas.setPointerCapture(event.pointerId);
    root.dataset.drag = 'true';
  };
  const onMove = (event: PointerEvent): void => {
    if (!dragging) return;
    yaw = startYaw - ((event.clientX - startX) / Math.max(width, 1)) * 3.2;
    if (event.pointerType !== 'touch') pitch = clampPitch(startPitch + ((event.clientY - startY) / Math.max(height, 1)) * 1.4);
    dirty = true;
  };
  const onUp = (event: PointerEvent): void => {
    if (!dragging) return;
    dragging = false;
    idleUntil = performance.now() + 2500;
    swayPhase = Math.asin(Math.max(-1, Math.min(1, (yaw - baseYaw) / 0.28))) || 0;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    delete root.dataset.drag;
  };
  const onKey = (event: KeyboardEvent): void => {
    const step = 0.16;
    if (event.key === 'ArrowLeft') yaw -= step;
    else if (event.key === 'ArrowRight') yaw += step;
    else if (event.key === 'ArrowUp') pitch = clampPitch(pitch + 0.08);
    else if (event.key === 'ArrowDown') pitch = clampPitch(pitch - 0.08);
    else if (event.key === 'Home') {
      yaw = baseYaw;
      pitch = options.pitch ?? 0.3;
    } else return;
    event.preventDefault();
    idleUntil = performance.now() + 4000;
    dirty = true;
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('keydown', onKey);

  const onMotionPreference = (): void => {
    dirty = true;
  };
  reduced.addEventListener('change', onMotionPreference);

  resize();
  placeCamera();
  // Compile the shaders off the main thread where the browser can, then start drawing.
  void renderer
    .compileAsync(scene, camera)
    .catch(() => undefined)
    .then(() => {
      if (disposed) return;
      ready = true;
      sync();
    });

  return {
    setPaused(next: boolean): void {
      paused = next;
      dirty = true;
    },
    dispose(): void {
      disposed = true;
      renderer.setAnimationLoop(null);
      resizer.disconnect();
      viewer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reduced.removeEventListener('change', onMotionPreference);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('keydown', onKey);
      for (const label of labels) label.element.remove();
      disposeTree(scene);
      renderer.dispose();
      delete root.dataset.state;
    },
  };
}
