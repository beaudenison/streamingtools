"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

type Mover = { el: HTMLElement; top: number; height: number };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/**
 * Drives every scroll and pointer effect on the page. It only writes numbers; the CSS decides what
 * moves. The page itself scrolls normally, and everything rests at the CSS defaults without this.
 *
 * data-p      --p: 1 entering at the bottom, 0 centered, -1 gone at the top
 * data-t      --t: 0 to 1 while the element is scrolled past ("pin": while its pinned part is held)
 * data-stack  --h: its height, and --out: 0 to 1 while the next section slides over it
 * data-scene  --mx, --my: pointer position, -0.5 to 0.5
 * data-v      --v: scroll speed, -1 to 1
 */
export default function Motion() {
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    const find = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-${name}]`)];
    const passing = find("p");
    const timed = find("t");
    const stacked = find("stack");
    const scenes = find("scene").map((el) => ({ el, x: 0, y: 0, toX: 0, toY: 0 }));
    const speedy = find("v");
    const mark = document.querySelector<HTMLElement>(".brand-mark");

    let movers = new Map<HTMLElement, Mover>();
    let view = window.innerHeight;
    let end = 1;
    let at = window.scrollY;
    let speed = 0;
    let frame = 0;
    let then = 0;
    const written = new WeakMap<HTMLElement, Record<string, string>>();

    function write(el: HTMLElement, name: string, value: number, unit = "") {
      const text = `${Math.round(value * 10000) / 10000}${unit}`;
      const seen = written.get(el) ?? {};
      if (seen[name] === text) return;
      seen[name] = text;
      written.set(el, seen);
      el.style.setProperty(name, text);
    }

    // Layout positions, without transforms and with nothing stuck.
    function measure() {
      root.classList.add("is-measuring");
      view = window.innerHeight;
      movers = new Map();
      for (const el of new Set([...passing, ...timed, ...stacked])) {
        let top = 0;
        for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) {
          top += node.offsetTop;
        }
        movers.set(el, { el, top, height: el.offsetHeight });
      }
      end = Math.max(1, root.scrollHeight - view);
      root.classList.remove("is-measuring");
      for (const el of stacked) write(el, "--h", movers.get(el)!.height, "px");
      wake();
    }

    function passAt({ top, height }: Mover, scroll: number) {
      return (top + height / 2 - scroll - view / 2) / ((view + height) / 2);
    }

    function draw() {
      for (const el of passing) {
        const mover = movers.get(el)!;
        let p = passAt(mover, at);
        const first = passAt(mover, 0);
        const last = passAt(mover, end);
        // Already on screen when the page opens: start at rest.
        if (first < 0.95) p -= Math.max(0, first);
        // Too close to the end of the page to reach the middle: finish by the time it ends.
        else if (last > 0.3) p = 1 - ((1 - p) * 0.75) / (1 - last);
        write(el, "--p", clamp(p, -1, 1));
      }
      for (const el of timed) {
        const { top, height } = movers.get(el)!;
        const length = el.dataset.t === "pin" ? height - view : height;
        write(el, "--t", clamp((at - top) / Math.max(1, length), 0, 1));
      }
      for (const el of stacked) {
        const { top, height } = movers.get(el)!;
        write(el, "--out", clamp((at - (top + height - view)) / view, 0, 1));
      }
      for (const el of speedy) write(el, "--v", speed);
      for (const { el, x, y } of scenes) {
        write(el, "--mx", x);
        write(el, "--my", y);
      }
      if (mark) write(mark, "--spin", at / 4, "deg");
    }

    function tick(now: number) {
      const passed = Math.min(64, now - then || 16);
      then = now;
      const ease = 1 - Math.exp(-passed / 90);
      const gap = window.scrollY - at;
      at += gap * ease;
      speed += (clamp(gap / 260, -1, 1) - speed) * ease;
      let busy = Math.abs(gap) > 0.3 || Math.abs(speed) > 0.002;
      for (const scene of scenes) {
        scene.x += (scene.toX - scene.x) * ease * 0.7;
        scene.y += (scene.toY - scene.y) * ease * 0.7;
        if (Math.abs(scene.toX - scene.x) + Math.abs(scene.toY - scene.y) > 0.001) busy = true;
      }
      if (!busy) {
        at = window.scrollY;
        speed = 0;
      }
      draw();
      frame = busy ? requestAnimationFrame(tick) : 0;
    }

    function wake() {
      if (frame) return;
      then = 0;
      frame = requestAnimationFrame(tick);
    }

    function point(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const inside = (event.target as Element | null)?.closest?.("[data-scene]");
      for (const scene of scenes) {
        const here = scene.el === inside;
        scene.toX = here ? event.clientX / window.innerWidth - 0.5 : 0;
        scene.toY = here ? event.clientY / view - 0.5 : 0;
      }
      wake();
    }

    // A section that slid under the next one still counts as on screen, so bring focus back to it.
    function focus(event: FocusEvent) {
      const el = event.target as HTMLElement;
      const section = el.closest<HTMLElement>("[data-stack]");
      const mover = section && movers.get(section);
      if (!section || !mover || !el.matches(":focus-visible")) return;
      const stuck = window.scrollY - (mover.top + mover.height - view);
      if (stuck > 0) window.scrollBy({ top: -stuck });
    }

    const resized = new ResizeObserver(measure);
    resized.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("pointermove", point, { passive: true });
    document.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", point);
      document.removeEventListener("focusin", focus);
    };
  }, [path]);

  return null;
}
