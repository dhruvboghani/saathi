"use client";

import { useEffect, useRef } from "react";

export function CustomCursor() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const cdRef = useRef<HTMLDivElement | null>(null);
  const crRef = useRef<HTMLDivElement | null>(null);
  const clRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    document.body.classList.add("fc");

    let tx = 0;
    let ty = 0;
    let rx = 0;
    let ry = 0;
    let vis = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!vis) {
        vis = true;
        rx = tx;
        ry = ty;
      }

      const target = e.target as HTMLElement | null;
      const el = target?.closest?.(
        "[data-cur], a, button, input, select, textarea, .chart, .pg, tr"
      ) as HTMLElement | null;
      const isInput = Boolean(
        el &&
          (el.tagName === "INPUT" ||
            el.tagName === "SELECT" ||
            el.tagName === "TEXTAREA")
      );

      wrapRef.current?.classList.toggle("on", !isInput);
      const hov = Boolean(el && !isInput && el.tagName !== "TR");
      crRef.current?.classList.toggle("h", hov);

      const lab = el?.dataset?.cur;
      if (lab && clRef.current) {
        clRef.current.textContent = lab;
        clRef.current.classList.add("on");
      } else {
        clRef.current?.classList.remove("on");
      }

      const btn = target?.closest?.(".btn") as HTMLElement | null;
      if (btn) {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--mx", `${(e.clientX - r.left - r.width / 2) * 0.2}px`);
        btn.style.setProperty("--my", `${(e.clientY - r.top - r.height / 2) * 0.3}px`);
      }
    };

    const onOut = (e: PointerEvent) => {
      const btn = (e.target as HTMLElement | null)?.closest?.(".btn") as HTMLElement | null;
      if (btn) {
        btn.style.setProperty("--mx", "0px");
        btn.style.setProperty("--my", "0px");
      }
    };

    const onLeaveDoc = () => wrapRef.current?.classList.remove("on");

    const onDown = (e: PointerEvent) => {
      crRef.current?.classList.add("p");
      const r = document.createElement("div");
      r.className = "rp";
      r.style.left = `${e.clientX}px`;
      r.style.top = `${e.clientY}px`;
      document.body.appendChild(r);
      const anim = r.animate(
        [
          { transform: "scale(.4)", opacity: 1 },
          { transform: "scale(3)", opacity: 0 },
        ],
        { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)" }
      );
      anim.onfinish = () => r.remove();
    };

    const onUp = () => crRef.current?.classList.remove("p");

    const tick = () => {
      rx += (tx - rx) * 0.18;
      ry += (ty - ry) * 0.18;
      if (cdRef.current) {
        cdRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }
      if (crRef.current) {
        crRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      }
      if (clRef.current) {
        clRef.current.style.transform = `translate3d(${rx + 30}px, ${ry + 22}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerout", onOut, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveDoc);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove("fc");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", onOut);
      document.documentElement.removeEventListener("pointerleave", onLeaveDoc);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={wrapRef} className="cur" aria-hidden="true">
      <div ref={crRef} className="cr" />
      <div ref={clRef} className="cl" />
      <div ref={cdRef} className="cd" />
    </div>
  );
}
