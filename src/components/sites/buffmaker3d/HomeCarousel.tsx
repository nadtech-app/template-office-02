"use client";

import { Children, type PointerEvent, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

export default function HomeCarousel({ children, label, kind, labels }: {
  children: ReactNode;
  label: string;
  kind: "hero" | "products" | "news" | "partners";
  labels: { previous: string; next: string; page: string };
}) {
  const track = useRef<HTMLDivElement>(null);
  const slides = Children.toArray(children);
  const pointer = useRef<{ x: number; scroll: number; dragged: boolean } | null>(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(kind === "products" ? 5 : kind === "partners" ? 6 : 1);
  const pages = Math.ceil(slides.length / visible);

  useEffect(() => {
    const rail = track.current;
    if (!rail) return;
    function update() {
      if (!rail) return;
      const count = Number(getComputedStyle(rail).getPropertyValue("--home-visible")) || 1;
      const end = rail.scrollWidth - rail.clientWidth;
      setVisible(count);
      setActive(end > 1 && rail.scrollLeft >= end - 2
        ? Math.ceil(rail.children.length / count) - 1
        : Math.round(rail.scrollLeft / rail.clientWidth));
    }
    const observer = new ResizeObserver(update);
    observer.observe(rail);
    rail.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      rail.removeEventListener("scroll", update);
    };
  }, []);

  const go = useCallback((index: number) => {
    const rail = track.current;
    if (!rail) return;
    const page = (index + pages) % pages;
    const slide = rail.children[page * visible] as HTMLElement;
    const offset = slide.offsetLeft - (rail.firstElementChild as HTMLElement).offsetLeft;
    rail.scrollTo({ left: offset, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [pages, visible]);

  useEffect(() => {
    if (kind !== "hero" && kind !== "news") return;
    const timer = window.setInterval(() => {
      const rail = track.current;
      const bounds = rail?.getBoundingClientRect();
      if (!bounds || bounds.bottom < 0 || bounds.top > innerHeight
        || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches
        || rail?.parentElement?.matches(":hover, :focus-within")) return;
      go(active + 1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [active, go, kind]);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    const rail = event.currentTarget;
    pointer.current = null;
    if (event.pointerType !== "mouse" || event.button !== 0 || rail.scrollWidth <= rail.clientWidth) return;
    pointer.current = { x: event.clientX, scroll: rail.scrollLeft, dragged: false };
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    const rail = event.currentTarget;
    if (!start || event.buttons !== 1 || (!start.dragged && Math.abs(event.clientX - start.x) < 5)) return;
    if (!start.dragged) {
      start.dragged = true;
      rail.setPointerCapture(event.pointerId);
      rail.classList.add("bh-dragging");
    }
    rail.scrollLeft = start.scroll + start.x - event.clientX;
  }

  function stopDrag(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.classList.remove("bh-dragging");
  }

  return (
    <div className={`bh-carousel bh-carousel-${kind}`} aria-label={label} aria-roledescription="carousel" role="region">
      <div
        className="bh-rail"
        ref={track}
        tabIndex={pages > 1 ? 0 : undefined}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onDragStart={event => event.preventDefault()}
        onClickCapture={event => {
          if (pointer.current?.dragged && event.detail > 0) {
            event.preventDefault();
            event.stopPropagation();
          }
          pointer.current = null;
        }}
      >
        {slides.map((slide, index) => <div className="bh-slide" key={index}>{slide}</div>)}
      </div>
      {pages > 1 && <>
        <button type="button" className="bh-carousel-arrow bh-prev" onClick={() => go(active - 1)} aria-label={labels.previous}><i aria-hidden="true" /></button>
        <button type="button" className="bh-carousel-arrow bh-next" onClick={() => go(active + 1)} aria-label={labels.next}><i aria-hidden="true" /></button>
        <div className="bh-dots">
          {Array.from({ length: pages }, (_, index) =>
            <button type="button" key={index} aria-label={`${labels.page} ${index + 1}`} aria-current={index === active ? "true" : undefined} onClick={() => go(index)} />
          )}
        </div>
      </>}
    </div>
  );
}
