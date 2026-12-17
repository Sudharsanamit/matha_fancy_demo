import { RevealText } from "@/views/motion/RevealText";
import { LiquidGold } from "./LiquidGold";

/** Slides over the last frame of the film like a sheet of porcelain. */
export function Weight() {
  return (
    <section data-tone="light" className="relative z-10 -mt-[100svh] bg-porcelain text-ink">
      <div className="gutter grid min-h-svh items-center gap-10 pb-16 pt-28 lap:grid-cols-[1fr_1.05fr] lap:gap-16 lap:py-24">
        <div>
          <RevealText className="max-w-[12ch] text-title">What one gram really means</RevealText>
          <p className="mt-7 max-w-[46ch] text-lede">1 gram gold jewellery is a fine layer of gold over a lighter base metal. You get the colour, the carving and the stones of a temple piece without the weight on your neck, or the price of solid gold.</p>
          <p className="mt-5 max-w-[46ch] text-lede">So one saree can have its own haram. And so can the next one.</p>
        </div>
        <LiquidGold />
      </div>
    </section>
  );
}
