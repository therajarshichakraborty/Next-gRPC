import { ArrowRightIcon, PlayIcon } from "lucide-react";
import { AuroraBackground } from "@/components/synapse-ui/aurora-background";
import { Button } from "@/components/synapse-ui/button";

export default function HeroProduct() {
  return (
    <AuroraBackground className="w-full">
      <section className="mx-auto max-w-6xl px-6 pt-24 pb-16 text-center md:pt-32">
        <h1 className="text-display mx-auto max-w-3xl font-semibold">
          Your product, in its best light
        </h1>
        <p className="text-body-lg text-muted-foreground mx-auto mt-6 max-w-xl">
          Showcase your app in a framed window with a soft aurora behind it. Swap the placeholder
          for a screenshot or video.
        </p>
        <div className="mt-10 flex justify-center gap-3">
          <Button size="lg" variant="gradient">
            Get started <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <Button size="lg" variant="glass">
            <PlayIcon data-icon="inline-start" /> Watch video
          </Button>
        </div>
        <div className="relative mx-auto mt-16 max-w-5xl">
          <div
            aria-hidden="true"
            className="bg-brand/10 absolute inset-x-10 -top-6 h-24 rounded-full blur-3xl"
          />
          <div className="border-border bg-surface-1/80 relative rounded-2xl border p-2 shadow-2xl backdrop-blur">
            <div className="flex items-center gap-1.5 px-3 py-2">
              <span className="bg-border-strong size-2.5 rounded-full" />
              <span className="bg-border-strong size-2.5 rounded-full" />
              <span className="bg-border-strong size-2.5 rounded-full" />
            </div>
            {/* TODO: replace with a real product screenshot */}
            <div className="border-border bg-background grid aspect-[16/9] grid-cols-[180px_1fr] gap-2 overflow-hidden rounded-xl border p-2 text-left">
              <div className="bg-surface-1 hidden space-y-2 rounded-lg p-3 sm:block">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-6 rounded-md ${i === 1 ? "bg-primary/20" : "bg-muted"}`}
                  />
                ))}
              </div>
              <div className="col-span-2 grid grid-rows-[auto_1fr] gap-2 sm:col-span-1">
                <div className="grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="bg-surface-1 h-20 rounded-lg" />
                  ))}
                </div>
                <div className="from-primary/15 via-surface-1 to-surface-1 rounded-lg bg-gradient-to-br" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </AuroraBackground>
  );
}
