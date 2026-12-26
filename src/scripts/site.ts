// Small behaviours every page shares. Each one is an enhancement: the page reads and
// works the same with this file missing.

const motion = matchMedia('(prefers-reduced-motion: no-preference)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

// 1. Heroes and tiles follow the pointer: big type drifts and tiles lean a few degrees. Values are written as custom properties; CSS does the rest.
if (motion && fine) {
  for (const element of document.querySelectorAll<HTMLElement>('[data-pointer]')) {
    let queued = false;
    let x = 0;
    let y = 0;
    const write = (): void => {
      queued = false;
      const box = element.getBoundingClientRect();
      const px = (x - box.left) / box.width;
      const py = (y - box.top) / box.height;
      element.style.setProperty('--px', (px * 2 - 1).toFixed(3));
      element.style.setProperty('--py', (py * 2 - 1).toFixed(3));
      element.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      element.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    };
    element.addEventListener('pointermove', (event) => {
      x = event.clientX;
      y = event.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(write);
    });
    element.addEventListener('pointerleave', () => {
      element.style.setProperty('--px', '0');
      element.style.setProperty('--py', '0');
    });
  }
}

// 2. Section lists (case study contents, lab benches) mark the section being read.
for (const list of document.querySelectorAll<HTMLElement>('[data-spy]')) {
  const links = [...list.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const targets = links.map((link) => document.getElementById(link.hash.slice(1)));
  if (!('IntersectionObserver' in window) || links.length === 0) continue;
  const visible = new Set<Element>();
  const mark = (): void => {
    const index = targets.findIndex((target) => target !== null && visible.has(target));
    links.forEach((link, position) => {
      if (position === index) {
        link.setAttribute('aria-current', 'true');
        if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: link.offsetLeft - list.clientWidth / 2 + link.offsetWidth / 2, behavior: motion ? 'smooth' : 'auto' });
      } else link.removeAttribute('aria-current');
    });
  };
  const spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      mark();
    },
    { rootMargin: '-30% 0px -55% 0px' },
  );
  for (const target of targets) if (target) spy.observe(target);
}

// 3. A thin bar under the navigation shows how far down a long page the reader is.
const meter = document.querySelector<HTMLElement>('[data-progress]');
if (meter) {
  let queued = false;
  const write = (): void => {
    queued = false;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    meter.style.setProperty('--read', range > 0 ? Math.min(1, window.scrollY / range).toFixed(4) : '0');
  };
  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(write);
    },
    { passive: true },
  );
  write();
}
