import { useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useCallback, type PointerEvent } from "react";

/**
 * Pointer-driven 3D tilt, spring-damped (inspired by the NEXA reel).
 * `x`/`y` are normalised -0.5..0.5; pass them to `useParallax` for layers.
 */
export function usePointerTilt(maxDeg = 6) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 120, damping: 18, mass: 0.6 });
  const y = useSpring(py, { stiffness: 120, damping: 18, mass: 0.6 });
  const rotateY = useTransform(x, (v) => (reduce ? 0 : v * maxDeg * 2));
  const rotateX = useTransform(y, (v) => (reduce ? 0 : -v * maxDeg * 2));

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === "touch") return;
      const r = e.currentTarget.getBoundingClientRect();
      px.set((e.clientX - r.left) / r.width - 0.5);
      py.set((e.clientY - r.top) / r.height - 0.5);
    },
    [px, py],
  );
  const onPointerLeave = useCallback(() => {
    px.set(0);
    py.set(0);
  }, [px, py]);

  return { x, y, rotateX, rotateY, handlers: { onPointerMove, onPointerLeave } };
}

/** Parallax offset (px) for a layer at `depth`; negative depth moves opposite the pointer. */
export function useParallax(x: MotionValue<number>, y: MotionValue<number>, depth: number) {
  const reduce = useReducedMotion();
  return {
    x: useTransform(x, (v) => (reduce ? 0 : v * depth)),
    y: useTransform(y, (v) => (reduce ? 0 : v * depth)),
  };
}
