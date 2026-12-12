// A new gesture may retarget an unfinished glide. Only its inertia should be ignored.
export function continuesGesture(
  locked: 1 | -1, direction: 1 | -1, gapMs: number,
  previous: number, amount: number, gliding: boolean,
): boolean {
  if (direction !== locked || gapMs >= 160) return false;
  return gliding || amount < Math.max(40, previous * 1.45);
}

let frame = 0;
const textAnimations = new Set<Animation>();

const textRows = [
  ".hero-eyebrow, .hero-line, .mentor-label, h2:not(.site-footer h2), .section-head .link",
  ".hero-en-line, .mentor-story p:not(.mentor-label), .spread-lead, .paper-ed-item, .join-desc, .rw-tab-titles, .lab-topic-pills",
  ".hero-statement, .mast-links, .mentor-numbers, .mentor-links, .lab-stage-info, .research-panel-copy, .team-member-meta, .join-actions, .footer-id, .footer-nav, .footer-contact, .footer-unis",
];

export function wordTiming(entering: boolean, row: number, glideMs: number) {
  return entering
    ? { delay: glideMs - 174 + row * 86, duration: 760 }
    : { delay: row * 26, duration: 300 };
}

// The wheel glide moves fastest near its midpoint. Give the words their own clock
// so the outgoing lines fade while still readable and the incoming text settles last.
function fadeWords(from: number, to: number, duration: number) {
  const sections = Array.from(document.querySelectorAll<HTMLElement>("main > .home-section"));
  const at = (y: number) => sections.find(section => {
    const box = section.getBoundingClientRect();
    const center = y - from + innerHeight / 2;
    return box.top <= center && center < box.bottom;
  });
  const source = at(from), target = at(to);
  if (!source || !target || source === target) return;
  const direction = Math.sign(to - from);
  for (const section of [source, target]) {
    const entering = section === target;
    textRows.forEach((selector, row) => {
      const timing = wordTiming(entering, row, duration);
      const visible = { opacity: 1, translate: "0 0", filter: "blur(0px)" };
      const away = { opacity: 0, translate: `0 ${direction * (entering ? 22 : -14)}px`, filter: "blur(2px)" };
      section.querySelectorAll<HTMLElement>(selector).forEach(el => {
        if (el.closest("[hidden]")) return;
        const animation = el.animate(entering ? [away, visible] : [visible, away], {
          ...timing,
          easing: entering ? "cubic-bezier(.21,.65,.32,1)" : "ease-in",
          fill: entering ? "backwards" : "both",
        });
        textAnimations.add(animation);
        if (entering) animation.onfinish = () => textAnimations.delete(animation);
      });
    });
  }
}

function clearWords() {
  for (const effect of textAnimations) effect.cancel();
  textAnimations.clear();
}

function stopGlide() {
  clearWords();
  cancelAnimationFrame(frame);
  frame = 0;
}

// The duration is bounded even when a rail click crosses the whole page.
function glide(top: number, reduced: boolean) {
  stopGlide();
  const from = window.scrollY;
  const duration = Math.abs(top - from) > innerHeight * 1.5 ? 580 : 460;
  const start = performance.now();
  if (reduced) {
    window.scrollTo({top, behavior:"instant"});
    return;
  }
  fadeWords(from, top, duration);
  function tick(time: number) {
    const t = Math.min(1, Math.max(0, (time-start) / duration));
    const progress = t*t*t*(10 + t*(-15 + 6*t));
    window.scrollTo({top:from + (top-from)*progress, behavior:"instant"});
    if (t === 1) {
      // Release the departed section immediately. Its next appearance may be native scroll.
      for (const animation of textAnimations) {
        if (animation.effect?.getTiming().fill === "both") {
          animation.cancel();
          textAnimations.delete(animation);
        }
      }
    }
    frame = t < 1 ? requestAnimationFrame(tick) : 0;
  }
  frame = requestAnimationFrame(tick);
}

export function goToSection(section: HTMLElement, reduced: boolean) {
  const nav = document.getElementById("navbar");
  glide(Math.max(0, section.getBoundingClientRect().top + scrollY - (nav?.offsetHeight ?? 0)), reduced);
}

export function enableHomeWheel() {
  const sections = Array.from(document.querySelectorAll<HTMLElement>("main > .home-section"));
  const nav = document.querySelector<HTMLElement>("#navbar");
  if (!sections.length || !nav) return;

  const navHeight = () => nav.offsetHeight;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let previous = 0, last = -Infinity, total = 0, until = 0;
  let locked: 1 | -1 | null = null;
  let destination = 0;

  function reset() {
    stopGlide();
    locked = null;
    total = until = 0;
  }

  function step(event: WheelEvent) {
    if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const target = event.target;
    if (!(target instanceof Element) || target.closest("input,textarea,select,[contenteditable]") ||
        document.querySelector("dialog[open],.menu-open") || visualViewport && visualViewport.scale > 1) return;

    const dir = event.deltaY > 0 ? 1 : -1;
    for (let el: Element | null = target; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY) &&
          (dir < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return;
    }

    const now = performance.now();
    const gap = now - last;
    const amount = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
    const inertia = locked && continuesGesture(locked, dir, gap, previous, amount, now < until);
    last = now;
    previous = amount;
    event.preventDefault();
    if (inertia) return;
    if (gap > 160 || Math.sign(total) !== dir) total = 0;
    total += dir * amount;
    if (Math.abs(total) < 10) return;
    total = 0;

    // Include the bottom of tall sections, so one step never skips unread text.
    const top = navHeight();
    const limit = document.documentElement.scrollHeight - innerHeight;
    const stops = new Set([0, limit]);
    for (const section of sections) {
      const box = section.getBoundingClientRect();
      const start = Math.max(0, box.top + scrollY - top);
      const end = box.bottom + scrollY - innerHeight;
      stops.add(Math.min(limit, start));
      if (end > start + 3) stops.add(Math.min(limit, end));
    }
    const origin = now < until ? destination : scrollY;
    const next = [...stops].sort((a,b) => (a-b)*dir).find(y => (y-origin)*dir > 2);
    if (next === undefined) return;
    const stride = innerHeight - top;
    destination = Math.abs(next-origin) <= stride + 3 ? next : origin + dir*stride;
    locked = dir;
    until = now + (reduced.matches ? 0 : 620);
    glide(destination, reduced.matches);
  }
  window.addEventListener("wheel", step, { passive:false });
  for (const type of ["pointerdown","keydown","resize","pageshow"]) window.addEventListener(type, reset);
}
