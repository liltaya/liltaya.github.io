// The home page's scene: every project model on one slow carousel.
//
// In the overview the camera looks down on the whole ring. For a project it comes down
// to eye level and the ring turns until that project stands in front, exactly on the
// spot the page reserves for it, with screenshots of the real software floating beside
// it. The page tells the scene where it is with `set`; the scene keeps no timeline.
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  DoubleSide,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  OctahedronGeometry,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';
import { builders, makePlatform, type Model, type ModelKey } from './models.js';
import { createQuality } from './quality';
import { disposeTree } from './stage';

/** Centre and diameter of the lens, in pixels of the frame. */
export interface Lens {
  x: number;
  y: number;
  size: number;
}

export interface Hit {
  index: number;
  x: number;
  y: number;
}

export interface ShowcaseHandle {
  /** `descent` runs 0 to 1 from the overview to eye level, `position` is the project in front. */
  set(descent: number, position: number, fog: string, lens: Lens): void;
  /** The model under a point of the overview, if any. It is drawn raised until the next call. */
  hoverAt(x: number, y: number): Hit | null;
  /** Turns the model in front by an angle in radians. */
  spin(angle: number): void;
  setPaused(paused: boolean): void;
  dispose(): void;
}

const RADIUS = 18;
const TABLE = 7.6; // width of a turntable with its rim, in scene units
const FOV = 30;
const smooth = (x: number): number => x * x * (3 - 2 * x);
const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

interface Slot {
  pivot: Group;
  table: Group;
  model: Model;
  lift: number;
  /** Floating screenshots, made the first time the project comes to the front. */
  shots: Group[] | null;
  shown: number;
}

export interface ShowcaseOptions {
  /** Freeze the animation at this many seconds, for poster captures. */
  freezeAt?: number;
  /** Up to two screenshot addresses per project, in the order of `keys`. */
  shots?: string[][];
}

// Where the two screenshots hang beside a model: x, y, z, turn, width.
const HANG: [number, number, number, number, number][] = [
  [-4.5, 5.1, -2.6, 0.34, 3.7],
  [4.0, 4.4, -1.4, -0.42, 2.9],
  [-8.4, 4.5, -4.2, 0.5, 2.8],
];
const DRIFTERS = 30;

export function mountShowcase(canvas: HTMLCanvasElement, frame: HTMLElement, keys: ModelKey[], options: ShowcaseOptions = {}): ShowcaseHandle {
  const { freezeAt, shots = [] } = options;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)').matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  let width = 1;
  let height = 1;
  const quality = createQuality((dpr) => {
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    frame.dataset.dpr = dpr.toFixed(2);
  }, coarse);

  const scene = new Scene();
  const fog = new Fog(0x1e33b8, 20, 52);
  scene.fog = fog;
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 240);

  scene.add(new HemisphereLight(0xffffff, 0x2a3aa0, 1.35));
  const key = new DirectionalLight(0xffffff, 2.5);
  key.position.set(-7, 10, 22);
  scene.add(key);
  const rim = new DirectionalLight(0xff5b14, 1.3);
  rim.position.set(12, 4, -8);
  scene.add(rim);

  // One pivot per project on the ring. The model turns on its own turntable inside it.
  const ring = new Group();
  scene.add(ring);
  const step = (Math.PI * 2) / keys.length;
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
    slots[index] = { pivot, table, model, lift: 0, shots: null, shown: 0 };
  };

  // Small shapes adrift around the ring. They give the flight between projects something to pass.
  const drifters = new InstancedMesh(new OctahedronGeometry(0.22), new MeshBasicMaterial({ color: 0xc5ceee, wireframe: true, transparent: true, opacity: 0.55 }), DRIFTERS);
  const seat = new Object3D();
  scene.add(drifters);
  const drift = (seconds: number): void => {
    for (let i = 0; i < DRIFTERS; i += 1) {
      const a = i * 2.39996 + seconds * 0.012 * (1 + (i % 3));
      const r = RADIUS + 3 + ((i * 7.31) % 17) * (i % 2 ? 1 : -0.62);
      seat.position.set(Math.sin(a) * r, 2.2 + ((i * 3.7) % 11) + Math.sin(seconds * 0.4 + i) * 0.5, Math.cos(a) * r);
      seat.rotation.set(seconds * 0.3 + i, seconds * 0.22 + i * 2, 0);
      seat.scale.setScalar(0.6 + ((i * 1.7) % 1.6));
      seat.updateMatrix();
      drifters.setMatrixAt(i, seat.matrix);
    }
    drifters.instanceMatrix.needsUpdate = true;
  };

  // Screenshots of the software itself, hung beside its model like panels in a gallery.
  const loader = new TextureLoader();
  const hang = (index: number): void => {
    const slot = slots[index];
    if (!slot || slot.shots) return;
    slot.shots = [];
    (shots[index] ?? []).slice(0, HANG.length).forEach((address, order) => {
      const place = HANG[order];
      if (!place) return;
      loader.load(address, (texture) => {
        if (disposed) return texture.dispose();
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 4;
        const image = texture.image as { width: number; height: number };
        const wide = place[4];
        const tall = (wide * image.height) / image.width;
        const panel = new Group();
        const back = new Mesh(new PlaneGeometry(wide + 0.16, tall + 0.16), new MeshBasicMaterial({ color: 0xf3eee3, side: DoubleSide, toneMapped: false }));
        back.position.z = -0.02;
        panel.add(back, new Mesh(new PlaneGeometry(wide, tall), new MeshBasicMaterial({ map: texture, toneMapped: false })));
        panel.userData = { place, order };
        panel.scale.setScalar(0.001);
        slot.pivot.add(panel);
        slot.shots?.push(panel);
        dirty = true;
      });
    });
  };

  let descent = 0;
  let position = 0;
  let lens: Lens = { x: 0, y: 0, size: 1 };
  let hovered = -1;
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
  const eye = new Vector3();
  const look = new Vector3();
  const probe = new Vector3();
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
    // The overview needs a wider lens on tall, narrow screens to keep the ring in view.
    const narrow = clamp01((1.25 - camera.aspect) / 0.75);
    camera.fov = mix(mix(FOV, 62, narrow), FOV, t);
    // Up close, stand at the distance at which a turntable is as wide as the page's lens,
    // and shift the picture so that its centre falls on the lens's centre.
    const near = (TABLE * height) / (2 * Math.tan((FOV * Math.PI) / 360) * Math.max(lens.size, 1));
    // A descent below zero is the approach: the camera starts further out and flies in.
    const out = Math.max(0, -descent);
    eye.set(swayX * mix(3, 0.9, t), mix(25, 3.3, t) + swayY * 0.55 + out * 26, mix(RADIUS + mix(80, 66, narrow), RADIUS + near, t) + out * 70);
    look.set(0, mix(mix(12.5, 15, narrow), 1.5, t), mix(0, RADIUS, t));
    camera.position.copy(eye);
    camera.lookAt(look);
    // The overview sits to the right on a wide screen, and low on a tall one, clear of the text.
    const overX = mix(0.2, 0, narrow) * width;
    const overY = mix(-0.05, -0.17, narrow) * height;
    camera.setViewOffset(width, height, -mix(overX, lens.x - width / 2, t), -mix(overY, lens.y - height / 2, t), width, height);
    camera.updateProjectionMatrix();
    fog.near = mix(70, RADIUS + near - 6, t);
    fog.far = mix(180, RADIUS + near + 26, t);
    // In the overview the ring keeps turning slowly by itself.
    ring.rotation.y = -position * step + (1 - t) * clock * 0.07;
  }

  function animate(delta: number): void {
    const count = keys.length;
    const around = ((position % count) + count) % count;
    const front = Math.round(around) % count;
    // Up close a model shrinks away as it leaves the front and the next one grows in,
    // so a settled screen shows one project and nothing at its edges.
    const close = smooth(clamp01((descent - 0.55) / 0.45));
    const narrow = camera.aspect < 1 ? 0.62 : 1;
    drift(clock);
    slots.forEach((slot, index) => {
      if (!slot) return;
      const away = Math.abs(index - around);
      const distance = Math.min(away, count - away);
      // Screenshots swing in once the project is in front, and fold away as it leaves.
      const wanted = close > 0.9 && distance < 0.2 ? 1 : 0;
      if (wanted && !slot.shots) hang(index);
      slot.shown += (wanted - slot.shown) * Math.min(1, delta * (wanted ? 3.2 : 9) || 1);
      for (const panel of slot.shots ?? []) {
        const { place, order } = panel.userData as { place: [number, number, number, number, number]; order: number };
        const k = smooth(clamp01(slot.shown * 1.4 - order * 0.2));
        panel.visible = k > 0.01;
        panel.scale.setScalar(Math.max(k, 0.001) * (narrow < 1 ? 0.8 : 1));
        panel.position.set(place[0] * narrow, place[1] + Math.sin(clock * 0.7 + order * 2) * 0.14 + (1 - k) * -1.2, place[2]);
        panel.rotation.set(-0.04 + swayY * 0.05, place[3] * (0.4 + 0.6 * k) + swayX * 0.12, (order ? 1 : -1) * 0.035);
      }
      const size = mix(1, smooth(clamp01((0.96 - distance) / 0.4)), close);
      slot.pivot.visible = size > 0.01;
      if (!slot.pivot.visible) return;
      slot.lift += ((index === hovered ? 1 : 0) - slot.lift) * Math.min(1, delta * 10 || 1);
      slot.table.scale.setScalar(size * (1 + 0.16 * slot.lift));
      slot.table.position.y = slot.lift * 0.9;
      slot.model.update(clock);
      if (moving()) slot.table.rotation.y += delta * (index === front || index === hovered ? 0.26 : 0.1);
    });
  }

  function render(now: number): void {
    const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    if (moving()) {
      clock += delta;
      swayX += (pointerX - swayX) * Math.min(1, delta * 2.5);
      swayY += (pointerY - swayY) * Math.min(1, delta * 2.5);
      quality.frame(delta, now);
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
    set(nextDescent: number, nextPosition: number, fogHex: string, nextLens: Lens): void {
      descent = nextDescent;
      position = nextPosition;
      lens = nextLens;
      fog.color.copy(fogColor.set(fogHex));
      dirty = true;
    },
    hoverAt(x: number, y: number): Hit | null {
      let best: Hit | null = null;
      let nearest = Math.max(64, width * 0.07);
      if (descent < 0.4) {
        slots.forEach((slot, index) => {
          if (!slot) return;
          slot.pivot.getWorldPosition(probe);
          probe.y += 1.6;
          probe.project(camera);
          const px = (probe.x * 0.5 + 0.5) * width;
          const py = (-probe.y * 0.5 + 0.5) * height;
          const distance = Math.hypot(px - x, py - y);
          if (distance < nearest) {
            nearest = distance;
            best = { index, x: px, y: py };
          }
        });
      }
      const next = (best as Hit | null)?.index ?? -1;
      if (next !== hovered) dirty = true;
      hovered = next;
      return best;
    },
    spin(angle: number): void {
      const count = keys.length;
      const slot = slots[((Math.round(position) % count) + count) % count];
      if (slot) slot.table.rotation.y += angle;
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
