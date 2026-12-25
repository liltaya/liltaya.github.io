// The home page's scene: every project model on one slow carousel.
//
// At the top of the page the camera looks down on the whole ring. Scrolling brings it
// down to eye level and turns the ring so that one project at a time stands in front.
// The page tells the scene where it is with `set`; the scene never reads the scroll.
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { builders, makePlatform, type Model, type ModelKey } from './models.js';
import { disposeTree } from './stage';

export interface ShowcaseHandle {
  /** `descent` runs 0 to 1 from the overview to eye level, `position` is the project in front. */
  set(descent: number, position: number, fog: string): void;
  setPaused(paused: boolean): void;
  dispose(): void;
}

const RADIUS = 18;
const smooth = (x: number): number => x * x * (3 - 2 * x);
const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export function mountShowcase(canvas: HTMLCanvasElement, frame: HTMLElement, keys: ModelKey[], freezeAt?: number): ShowcaseHandle {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)').matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  // Start below full resolution, while the canvas is still fading in, and climb quickly
  // if frames are fast. A machine that cannot keep up never pays for full resolution.
  const minDpr = 0.6;
  const ceiling = (): number => Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
  let dpr = Math.min(ceiling(), 0.75);
  let settled = false;
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const fog = new Fog(0x0a0f33, 20, 52);
  scene.fog = fog;
  const camera = new PerspectiveCamera(30, 1, 0.5, 120);

  scene.add(new HemisphereLight(0xffffff, 0x2a3aa0, 1.35));
  const key = new DirectionalLight(0xffffff, 2.5);
  key.position.set(-7, 10, 22);
  scene.add(key);
  const rim = new DirectionalLight(0xff6a3d, 1.3);
  rim.position.set(12, 4, -8);
  scene.add(rim);

  // One pivot per project on the ring. The model turns on its own turntable inside it.
  const ring = new Group();
  scene.add(ring);
  const step = (Math.PI * 2) / keys.length;
  interface Slot {
    pivot: Group;
    table: Group;
    model: Model;
  }
  const slots: (Slot | undefined)[] = keys.map(() => undefined);
  const build = (index: number): void => {
    const modelKey = keys[index];
    if (!modelKey) return;
    const pivot = new Group();
    const angle = index * step;
    pivot.position.set(Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS);
    pivot.rotation.y = angle;
    const table = new Group();
    const model: Model = builders[modelKey]();
    table.add(makePlatform(), model.group);
    pivot.add(table);
    ring.add(pivot);
    slots[index] = { pivot, table, model };
  };

  let width = 1;
  let height = 1;
  let descent = 0;
  let position = 0;
  let pointerX = 0;
  let pointerY = 0;
  let swayX = 0;
  let swayY = 0;
  let clock = freezeAt ?? 0;
  let last = 0;
  let visible = false;
  let paused = false;
  let lost = false;
  let ready = false;
  let disposed = false;
  let dirty = true;
  let firstFrame = true;
  let slow = 0;
  let fast = 0;
  const eye = new Vector3();
  const look = new Vector3();
  const fogColor = new Color();

  const moving = (): boolean => !paused && !reduced.matches && freezeAt === undefined;

  function resize(): void {
    const box = frame.getBoundingClientRect();
    width = Math.max(1, Math.round(box.width));
    height = Math.max(1, Math.round(box.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    dirty = true;
  }

  function place(): void {
    const t = smooth(clamp01(descent));
    // Narrow screens need a wider lens to keep a whole model in view.
    const narrow = clamp01((1.25 - camera.aspect) / 0.75);
    camera.fov = mix(30, 44, narrow);
    camera.updateProjectionMatrix();
    eye.set(swayX * mix(3, 0.9, t), mix(25, 3.4, t) + swayY * 0.5, mix(RADIUS + 66, RADIUS + mix(19, 20, narrow), t));
    // Looking above the ring pushes it into the lower half of the frame, under the headline.
    // Looking a little left of the front model leaves room for its text on that side.
    look.set(mix(0, mix(-1.05, 0, narrow), t), mix(mix(12.5, 15, narrow), mix(1.2, 2.4, narrow), t), mix(0, RADIUS, t));
    fog.near = mix(70, 22, t);
    fog.far = mix(180, 50, t);
    camera.position.copy(eye);
    camera.lookAt(look);
    ring.rotation.y = -position * step;
  }

  function animate(delta: number): void {
    const front = Math.round(position);
    // Up close a model shrinks away as it leaves the front and the next one grows in,
    // so a settled screen shows one project and nothing at its edges.
    const close = smooth(clamp01((descent - 0.55) / 0.45));
    slots.forEach((slot, index) => {
      if (!slot) return;
      const away = Math.abs(index - position);
      const distance = Math.min(away, keys.length - away);
      const size = mix(1, smooth(clamp01((0.96 - distance) / 0.4)), close);
      slot.pivot.visible = size > 0.01;
      if (!slot.pivot.visible) return;
      slot.table.scale.setScalar(size);
      slot.model.update(clock);
      if (moving()) slot.table.rotation.y += delta * (index === front ? 0.26 : 0.1);
    });
  }

  function adapt(delta: number): void {
    if (delta > 0.028) {
      // A very slow frame counts for many: a software renderer should not need half a
      // second of stutter before the resolution comes down.
      slow += delta > 0.055 ? 9 : 1;
      fast = 0;
    } else if (delta < 0.014) {
      fast += 1;
      slow = 0;
    }
    if (slow > 24 && dpr > minDpr) {
      dpr = Math.max(minDpr, dpr - (slow > 60 ? 0.4 : 0.2));
      settled = true;
    } else if (fast > 14 && !settled && dpr < ceiling()) {
      dpr = Math.min(ceiling(), dpr + 0.5);
    } else {
      return;
    }
    slow = 0;
    fast = 0;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    frame.dataset.dpr = dpr.toFixed(2);
  }

  function render(now: number): void {
    const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    if (moving()) {
      clock += delta;
      swayX += (pointerX - swayX) * Math.min(1, delta * 2.5);
      swayY += (pointerY - swayY) * Math.min(1, delta * 2.5);
      adapt(delta);
    } else if (!dirty) {
      return;
    }
    animate(delta);
    place();
    renderer.render(scene, camera);
    dirty = false;
    if (firstFrame) {
      firstFrame = false;
      frame.dataset.state = 'live';
      frame.dataset.dpr = dpr.toFixed(2);
    }
  }

  function sync(): void {
    last = 0;
    renderer.setAnimationLoop(ready && visible && !document.hidden && !lost ? render : null);
  }

  const resizer = new ResizeObserver(resize);
  resizer.observe(frame);
  const viewer = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    sync();
  });
  viewer.observe(frame);
  const onVisibility = (): void => sync();
  document.addEventListener('visibilitychange', onVisibility);
  const onPointer = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (event.clientY / window.innerHeight - 0.5) * -2;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });
  const onLost = (event: Event): void => {
    event.preventDefault();
    lost = true;
    frame.dataset.state = 'lost';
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

  resize();
  place();
  // Build one model per task, so that no single task holds the page for long, then
  // compile the shaders off the main thread where the browser can, then start drawing.
  void (async () => {
    for (let index = 0; index < keys.length; index += 1) {
      if (disposed) return;
      build(index);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    await renderer.compileAsync(scene, camera).catch(() => undefined);
    if (disposed) return;
    ready = true;
    sync();
  })();

  return {
    set(nextDescent: number, nextPosition: number, fogHex: string): void {
      descent = nextDescent;
      position = nextPosition;
      fog.color.copy(fogColor.set(fogHex));
      dirty = true;
    },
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
      window.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      disposeTree(scene);
      renderer.dispose();
      delete frame.dataset.state;
    },
  };
}
