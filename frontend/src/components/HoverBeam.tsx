import { useState, type ReactNode } from "react";
import { BeamBorder, type BeamBorderProps } from "@/components/ui/border-beam";

/**
 * A soft beam glow around a button while it's hovered or
 * keyboard-focused (or while `busy`, e.g. while the AI is working).
 * Defaults match the midnight + cyan theme.
 */
export function HoverBeam({ children, busy = false, className, borderRadius = 24, ...rest }: {
  children: ReactNode;
  busy?: boolean;
  className?: string;
} & Omit<BeamBorderProps, "children" | "active" | "className">) {
  const [hot, setHot] = useState(false);
  return (
    <BeamBorder
      // pulse-outside glows *behind* the button, so it reads on solid cyan pills
      // (a "line" beam drawn on the button edge disappears against the fill).
      size="pulse-outside"
      colorVariant="ocean"
      theme="dark"
      {...rest}
      // Pill buttons use rounded-full, which computes to ~33,554,432px; the beam
      // auto-detects that and draws badly, so pills get an explicit radius.
      borderRadius={borderRadius}
      active={hot || busy}
      className={className}
      onMouseEnter={() => setHot(true)}
      onMouseLeave={() => setHot(false)}
      onFocus={() => setHot(true)}
      onBlur={() => setHot(false)}
    >
      {children}
    </BeamBorder>
  );
}
