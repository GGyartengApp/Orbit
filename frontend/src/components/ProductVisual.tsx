import {
  Backpack, BatteryCharging, BedDouble, BriefcaseMedical, Bug, Calculator, Coffee, CookingPot, Droplet,
  Fan, Footprints, GlassWater, Headphones, Lamp, Laptop, NotebookPen, Package, PenLine, Pill, PlugZap,
  Shirt, Soup, Sparkles, SprayCan, Sun, Wheat, type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import type { Category, Product } from "../lib/types";

// Each product shows its real photo (public/images/<id>.webp, served at
// product.image). The category-tinted gradient underneath is the loading
// placeholder, and the tag icon is the fallback if a photo fails to load.
const ICONS: Record<string, LucideIcon> = {
  earbuds: Headphones, headphones: Headphones, powerbank: BatteryCharging, charger: PlugZap,
  laptop: Laptop, bag: Backpack, backpack: Backpack, notebook: NotebookPen, pen: PenLine,
  calculator: Calculator, rice: Wheat, oil: Droplet, tomato: CookingPot, noodles: Soup,
  water: GlassWater, fan: Fan, kettle: Coffee, bedsheet: BedDouble, lamp: Lamp, shoes: Footprints,
  sneakers: Footprints, jacket: Shirt, tshirt: Shirt, serum: Sparkles, shea: Droplet,
  sunscreen: Sun, firstaid: BriefcaseMedical, paracetamol: Pill, medicine: Pill,
  sanitizer: SprayCan, mosquito: Bug,
};

const TINT: Record<Category, [string, string, string]> = {
  // [deep, mid, highlight]: all sit on midnight navy, each category gets its own glow.
  electronics: ["#05070f", "#0b3a5c", "#22e6ff"],
  fashion: ["#0a0a24", "#2e2a7a", "#a5b4ff"],
  groceries: ["#04141a", "#0c5a52", "#5fffc8"],
  home: ["#060d24", "#1d3f8f", "#93c5fd"],
  beauty: ["#120a24", "#4c2f8f", "#f0abfc"],
  school: ["#05121f", "#0e5f7a", "#a5f3fc"],
  health: ["#04140f", "#0b5e48", "#6ee7b7"],
};

export function iconFor(p: Product): LucideIcon {
  for (const t of p.tags) if (ICONS[t]) return ICONS[t];
  return Package;
}

export function ProductVisual({ product, size = "md", className = "" }: {
  product: Product;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const [deep, mid, light] = TINT[product.category] ?? TINT.electronics;
  const [state, setState] = useState<"loading" | "ready" | "failed">(product.image ? "loading" : "failed");
  // The same slot can switch products (hero preview cycling, "Swap" in the AI
  // cart): reset the load state when the image changes, during render.
  const [src, setSrc] = useState(product.image);
  if (src !== product.image) {
    setSrc(product.image);
    setState(product.image ? "loading" : "failed");
  }
  const Icon = iconFor(product);
  const iconSize = size === "lg" ? "w-1/3" : size === "sm" ? "w-1/2" : "w-[30%]";
  // Performance: gradients only (painted once). No filter/blur/blend layers.
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(80% 70% at 30% 20%, ${light}40 0%, transparent 60%),
                     linear-gradient(150deg, ${mid}, ${deep})`,
      }}
    >
      {state !== "failed" ? (
        <img
          src={product.image}
          alt={product.name}
          loading={size === "lg" ? "eager" : "lazy"}
          decoding="async"
          width={800}
          height={600}
          onLoad={() => setState("ready")}
          onError={() => setState("failed")}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${state === "ready" ? "opacity-100" : "opacity-0"}`}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center" role="img" aria-label={product.name}>
          <Icon className={`${iconSize} h-auto text-white`} strokeWidth={1.1} aria-hidden />
        </div>
      )}
    </div>
  );
}
