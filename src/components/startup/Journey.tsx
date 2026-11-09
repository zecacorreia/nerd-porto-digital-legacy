"use client";

import { m, useMotionValueEvent, useScroll } from "framer-motion";
import { useRef, useState } from "react";

import { FadeIn } from "@/components/motion/FadeIn";
import { SplitText } from "@/components/motion/SplitText";
import { formacaoIntro, journeyLabel, journeyStages, startupRoutes, type JourneyStage } from "@/lib/startup";
import { cn } from "@/lib/utils";

const SECTION_ID = "formacao-empreendedora";

function SectionIntro() {
  return (
    <div>
      <span className="text-xs uppercase tracking-[0.12em] text-ink/50">(01) — {startupRoutes[0]?.axis}</span>
      <SplitText
        as="h2"
        trigger="inView"
        text="Formação Empreendedora"
        highlight={["Empreendedora"]}
        className="mt-6 font-display text-[clamp(2.75rem,5vw,5.75rem)] font-semibold leading-[0.92] tracking-[-0.02em]"
      />
      <p className="mt-8 max-w-md text-base text-ink/60 md:text-lg">{formacaoIntro}</p>
      <p className="mt-10 flex items-center gap-3 text-sm uppercase tracking-[0.12em] text-ink/50">
        {journeyLabel}
      </p>
    </div>
  );
}

interface StageCardProps {
  stage: JourneyStage;
  index: number;
  reached: boolean;
  className?: string;
}

function StageCard({ stage, index, reached, className }: StageCardProps) {
  return (
    <article
      className={cn(
        "flex flex-col justify-between gap-10 rounded-large p-7 transition-colors duration-700 md:p-9",
        reached ? "bg-ink text-paper" : "bg-paper-dim text-ink",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span className={cn("font-display text-sm tabular-nums", reached ? "text-brand-light" : "text-ink/50")}>
          Etapa {String(index + 1).padStart(2, "0")}
        </span>
        {stage.phase && (
          <span
            className={cn(
              "rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-700",
              reached ? "bg-brand text-paper" : "bg-ink/10 text-ink",
            )}
          >
            {stage.phase}
          </span>
        )}
      </div>
      <div>
        <h3
          lang="pt-BR"
          // Palavras longas ("Internacionalização") cabem pela escala; hífen automático é a rede de segurança.
          className="hyphens-auto break-words font-display text-[clamp(1.6rem,1.9vw,2.25rem)] font-semibold leading-[1.05] tracking-[-0.02em]"
        >
          {stage.title}
        </h3>
        <p className={cn("mt-4 text-sm md:text-base", reached ? "text-paper/65" : "text-ink/60")}>
          {stage.description}
        </p>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Seção: linha do tempo vertical desenhada pelo scroll                */
/* ------------------------------------------------------------------ */

/**
 * Sem scroll horizontal em nenhuma largura: no desktop a introdução fica "sticky" à esquerda
 * enquanto as etapas rolam na vertical à direita; no mobile tudo empilha.
 */
export function Journey() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 70%"] });
  const [reachedCount, setReachedCount] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setReachedCount(Math.min(journeyStages.length, Math.floor(value * journeyStages.length + 0.15)));
  });

  return (
    <section
      id={SECTION_ID}
      aria-label="Formação Empreendedora"
      className="scroll-mt-20 bg-paper text-ink"
    >
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-24 md:px-10 md:py-32 lg:grid-cols-12 lg:gap-8">
        <FadeIn className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionIntro />
          </div>
        </FadeIn>

        <ol ref={listRef} className="relative flex flex-col gap-5 pl-8 lg:col-span-6 lg:col-start-7">
          <span aria-hidden className="absolute bottom-0 left-[0.4rem] top-0 w-px bg-ink/15" />
          <m.span
            aria-hidden
            className="absolute bottom-0 left-[0.4rem] top-0 w-px origin-top bg-brand"
            style={{ scaleY: scrollYProgress }}
          />
          {journeyStages.map((stage, index) => {
            const reached = index < reachedCount;
            return (
              <li key={stage.id} className="relative">
                <span
                  aria-hidden
                  className={cn(
                    "absolute -left-8 top-8 h-3.5 w-3.5 rounded-full border-2 border-brand transition-colors duration-500",
                    reached ? "bg-brand" : "bg-paper",
                  )}
                />
                <StageCard stage={stage} index={index} reached={reached} />
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
