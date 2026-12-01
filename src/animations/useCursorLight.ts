import type { PointerEvent as ReactPointerEvent } from "react";
import { gsap } from "./gsap";

/**
 * Cursor-following background light (the same one the Hero uses).
 * Put the returned handlers on any element that also has the
 * `lightField` class from styles/lightField.module.css.
 */
export function useCursorLight(rest = { x: "70%", y: "45%" }) {
  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    gsap.to(event.currentTarget, {
      "--light-x": `${x}%`,
      "--light-y": `${y}%`,
      "--light-opacity": 0.55,
      duration: 0.6,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const onPointerLeave = (event: ReactPointerEvent<HTMLElement>) => {
    gsap.to(event.currentTarget, {
      "--light-x": rest.x,
      "--light-y": rest.y,
      "--light-opacity": 0.2,
      duration: 1.2,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  return { onPointerMove, onPointerLeave };
}