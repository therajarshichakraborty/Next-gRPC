"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export type AnimatedTooltipItem = {
  id: number | string;
  name: string;
  designation: string;
  image?: string;
};

/** An overlapping avatar stack with springy tooltips that tilt with the pointer. */
export function AnimatedTooltip({
  items,
  className,
}: {
  items: AnimatedTooltipItem[];
  className?: string;
}) {
  const [hovered, setHovered] = React.useState<AnimatedTooltipItem["id"] | null>(null);
  const x = useMotionValue(0);
  const spring = { stiffness: 120, damping: 8 };
  const rotate = useSpring(useTransform(x, [-100, 100], [-35, 35]), spring);
  const translateX = useSpring(useTransform(x, [-100, 100], [-40, 40]), spring);

  return (
    <ul className={cn("flex items-center", className)}>
      {items.map((item) => (
        <li
          key={item.id}
          className="group relative -mr-3"
          onMouseEnter={() => setHovered(item.id)}
          onMouseLeave={() => setHovered(null)}
          onMouseMove={(e) => {
            const half = e.currentTarget.offsetWidth / 2;
            x.set(e.nativeEvent.offsetX - half);
          }}
        >
          <AnimatePresence>
            {hovered === item.id && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.6 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { type: "spring", stiffness: 260, damping: 12 },
                }}
                exit={{ opacity: 0, y: 20, scale: 0.6 }}
                style={{ translateX, rotate }}
                className="border-border bg-popover absolute -top-16 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center rounded-lg border px-4 py-2 whitespace-nowrap shadow-xl"
                role="tooltip"
              >
                <span className="via-brand absolute inset-x-6 -bottom-px h-px bg-gradient-to-r from-transparent to-transparent" />
                <span className="text-sm font-semibold">{item.name}</span>
                <span className="text-muted-foreground text-xs">{item.designation}</span>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            type="button"
            aria-label={`${item.name}, ${item.designation}`}
            onFocus={() => setHovered(item.id)}
            onBlur={() => setHovered(null)}
            className="border-background focus-visible:ring-ring relative block size-12 overflow-hidden rounded-full border-2 transition-transform duration-300 outline-none group-hover:z-30 group-hover:scale-105 focus-visible:ring-2"
          >
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.image} alt="" className="size-full object-cover" />
            ) : (
              <span className="bg-muted text-foreground flex size-full items-center justify-center text-sm font-semibold">
                {item.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")}
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
