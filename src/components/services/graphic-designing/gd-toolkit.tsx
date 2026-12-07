import Image from "next/image";
import type { CSSProperties } from "react";
import { GRAPHIC_TOOLS, UI_TOOLS, type DesignTool } from "@/lib/graphic-design";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { GD_COPY } from "@/lib/copy/graphic-design";
import { copyOf } from "@/lib/copy";

type Copy = {
  label: string;
  heading: string;
  text: string;
  graphicLabel: string;
  uiLabel: string;
  otherLabel: string;
  otherTools: string[];
  trademarkNote: string;
};

function ToolTile({ tool, hidden = false }: { tool: DesignTool; hidden?: boolean }) {
  return (
    <li
      aria-hidden={hidden || undefined}
      className={`group flex w-[112px] shrink-0 flex-col items-center gap-2.5 px-2 sm:w-[128px] ${hidden ? "motion-reduce:hidden" : ""}`}
    >
      <span className="grid h-[68px] w-[68px] place-items-center rounded-[18px] bg-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 sm:h-[76px] sm:w-[76px]">
        <Image
          src={`/images/graphic-design/tools/${tool.file}.png`}
          alt={hidden ? "" : `${tool.name} logo`}
          width={48}
          height={48}
          className="h-11 w-11 object-contain sm:h-12 sm:w-12"
        />
      </span>
      <span className="text-center text-[12px] font-semibold text-white/70 transition-colors group-hover:text-white">{tool.name}</span>
    </li>
  );
}

// The list is rendered twice and the track moves by exactly half its width, so the loop is
// seamless. Each tile carries its own padding (no flex gap) to keep both halves identical.
function ToolRow({ tools, dir, label, duration }: { tools: DesignTool[]; dir: "left" | "right"; label: string; duration: number }) {
  // Repeat the set so each half is wider than a 2560px screen — otherwise a short row would
  // leave an empty gap before the loop point.
  const reps = Math.ceil(2560 / (tools.length * 128));
  const half = Array.from({ length: reps }, () => tools).flat();
  return (
    <div className="marquee overflow-hidden py-3 motion-reduce:[mask-image:none]">
      <ul
        aria-label={label}
        data-dir={dir}
        className="marquee-track motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-6"
        style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
      >
        {[...half, ...half].map((t, i) => (
          <ToolTile key={`${t.file}-${i}`} tool={t} hidden={i >= tools.length} />
        ))}
      </ul>
    </div>
  );
}

export function GdToolkit({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(GD_COPY["gd.toolkit"], section);
  return (
    <section id="design-toolkit" className="relative overflow-hidden bg-navy py-24 text-white lg:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="section-label !text-white/50">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)]">
              <Accented text={c.heading} />
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed text-white/65">{c.text}</p>
          </Reveal>
        </div>
      </div>

      <div className="mt-14 space-y-8">
        <div>
          <p className="wrap mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">{c.graphicLabel}</p>
          <ToolRow tools={GRAPHIC_TOOLS} dir="left" label="Graphic design and image editing tools" duration={64} />
        </div>
        <div>
          <p className="wrap mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">{c.uiLabel}</p>
          <ToolRow tools={UI_TOOLS} dir="right" label="UI/UX and prototyping tools" duration={56} />
        </div>
      </div>

      <div className="wrap mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12.5px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {`${c.otherLabel} `}<span className="text-white/75">{c.otherTools.join(", ")}</span>.
        </p>
        <p className="text-[11px] text-white/35">{c.trademarkNote}</p>
      </div>
    </section>
  );
}
