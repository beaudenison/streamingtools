"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Feeds scroll progress to the few places that use it. The CSS decides what moves.
 *
 * data-scroll="past"    --t: 0 to 1 while the element scrolls away from the top of the page
 * data-scroll="pinned"  --t: 0 to 1 while its pinned part is held in place
 * data-scroll="enter"   --t: 0 to 1 from the bottom of the screen to the middle
 */
export default function Motion() {
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = [...document.querySelectorAll<HTMLElement>("[data-scroll]")].map((el) => ({ el, now: -1 }));
    if (!items.length) return;
    let frame = 0;
    let then = 0;

    function target(el: HTMLElement) {
      const box = el.getBoundingClientRect();
      const view = window.innerHeight;
      if (el.dataset.scroll === "past") return clamp(-box.top / box.height);
      if (el.dataset.scroll === "pinned") return clamp(-box.top / Math.max(1, box.height - view));
      return clamp((view * 0.92 - box.top) / (view * 0.5));
    }

    function tick(time: number) {
      const ease = 1 - Math.exp(-Math.min(64, time - then || 16) / 80);
      then = time;
      let busy = false;
      for (const item of items) {
        const to = target(item.el);
        const next = item.now < 0 || Math.abs(to - item.now) < 0.001 ? to : item.now + (to - item.now) * ease;
        if (next === item.now) continue;
        item.now = next;
        item.el.style.setProperty("--t", next.toFixed(4));
        busy = true;
      }
      frame = busy ? requestAnimationFrame(tick) : 0;
    }

    function wake() {
      if (frame) return;
      then = 0;
      frame = requestAnimationFrame(tick);
    }

    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [path]);

  return null;
}
