"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BookOpen, Check, ClipboardList, MessageSquare, Send, UserRound, Users } from "lucide-react";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { AI_COPY } from "@/lib/copy/ai-automation";

type Copy = { label: string; heading: string; text: string; capabilities: string[] };

type Msg = { from: "visitor" | "assistant"; text: string; step?: number };

// An example website-assistant conversation. `step` lights up the matching workflow step.
const CONVERSATION: Msg[] = [
  { from: "visitor", text: "Hi, are you open on Saturdays?" },
  { from: "assistant", text: "Yes — we’re open 10am to 4pm on Saturdays. Can I help with anything else?", step: 0 },
  { from: "visitor", text: "I’d like a quote for our office, about 25 people." },
  { from: "assistant", text: "Happy to help. What’s your name and the best email for the quote?", step: 1 },
  { from: "visitor", text: "Sara Khan — sara@example.com" },
  { from: "assistant", text: "Thanks, Sara. I’ve passed your request to our sales team; they’ll email your quote.", step: 3 },
];

const STEPS = [
  { icon: BookOpen, title: "Answer from approved content", copy: "Opening hours come from your FAQ — not guessed." },
  { icon: ClipboardList, title: "Collect the details", copy: "Name, email and request captured in the chat." },
  { icon: Users, title: "Create the lead", copy: "A CRM contact is created with the conversation attached." },
  { icon: UserRound, title: "Hand off to your team", copy: "A person takes over for the quote." },
];

export function AiChatbot({ section }: { section?: object } = {}) {
  const c = { ...AI_COPY["ai.chatbot"].defaults, ...section } as Copy;
  const reduce = useMountedReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [shown, setShown] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setStarted(true), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || !started) return;
    const id = window.setInterval(() => setShown((n) => (n >= CONVERSATION.length + 3 ? 1 : n + 1)), 1700);
    return () => window.clearInterval(id);
  }, [reduce, started]);

  const visible = reduce ? CONVERSATION.length : Math.min(shown, CONVERSATION.length);
  const msgs = CONVERSATION.slice(0, visible);
  const typing = !reduce && started && visible < CONVERSATION.length && CONVERSATION[visible].from === "assistant";
  // Highest workflow step reached so far; step 2 (CRM) happens together with the handoff.
  const reachedStep = msgs.reduce((m, x) => (x.step !== undefined ? Math.max(m, x.step) : m), -1);

  return (
    <section id="ai-chatbots" className="bg-white py-24 lg:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)] text-navy">
              <Accented text={c.heading} />
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>
          <ul className="mt-8 space-y-3">
            {c.capabilities.map((cap, i) => (
              <li key={i} className="flex items-start gap-3 text-[14.5px] text-navy">
                <Check size={16} className="mt-0.5 shrink-0 text-flame" aria-hidden="true" />
                {cap}
              </li>
            ))}
          </ul>
        </div>

        <div ref={ref} className="grid gap-5 sm:grid-cols-[1.1fr_1fr] lg:col-span-7">
          {/* Chat window */}
          <div aria-hidden="true" className="flex h-[400px] flex-col sm:h-[460px] overflow-hidden rounded-[24px] border border-navy/10 bg-[#f7f9fd] shadow-[0_40px_80px_-55px_rgba(16,27,53,0.6)]">
            <div className="flex items-center gap-3 border-b border-navy/[0.07] bg-white px-4 py-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-white">
                <MessageSquare size={15} />
              </span>
              <div>
                <p className="text-[13px] font-bold text-navy">Website assistant</p>
                <p className="flex items-center gap-1.5 text-[11px] text-steel">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2f8a4c]" /> Typically replies instantly
                </p>
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-end gap-2.5 overflow-hidden px-4 py-4">
              {msgs.map((m, i) => (
                <p
                  key={i}
                  className={`ec-rise max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-snug ${
                    m.from === "visitor"
                      ? "self-end rounded-br-md bg-navy text-white"
                      : "self-start rounded-bl-md border border-navy/[0.07] bg-white text-navy"
                  }`}
                >
                  {m.text}
                </p>
              ))}
              {typing ? (
                <span className="flex w-14 items-center justify-center gap-1 self-start rounded-2xl rounded-bl-md border border-navy/[0.07] bg-white py-3">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="h-1.5 w-1.5 animate-pulse rounded-full bg-navy/40" style={{ animationDelay: `${d * 0.2}s` }} />
                  ))}
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-2 border-t border-navy/[0.07] bg-white px-3 py-2.5">
              <span className="flex-1 rounded-full bg-mist px-3.5 py-2 text-[12px] text-navy/40">Type a message…</span>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-flame text-white">
                <Send size={14} />
              </span>
            </div>
          </div>

          {/* What happens behind the conversation */}
          <div className="flex flex-col">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-steel">Behind the conversation</p>
            <ol className="mt-4 flex-1 space-y-2">
              {STEPS.map((st, i) => {
                const on = reachedStep >= i || (i === 2 && reachedStep >= 3);
                const Icon = st.icon;
                return (
                  <li
                    key={st.title}
                    className={`flex gap-3 rounded-2xl border p-3 transition-colors duration-500 ${
                      on ? "border-flame/40 bg-flame/[0.04]" : "border-navy/10"
                    }`}
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors duration-500 ${
                        on ? "bg-flame text-white" : "bg-mist text-navy/45"
                      }`}
                    >
                      <Icon size={15} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[13px] font-bold text-navy">{st.title}</span>
                      <span className="block text-[12px] leading-snug text-steel">{st.copy}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
            <div className="relative mt-3 aspect-[16/9] overflow-hidden rounded-2xl bg-mist">
              <Image
                src="/images/ai-automation/support-agent-headset.webp"
                alt="Customer support agent with a headset working at her computer"
                fill
                sizes="(max-width: 640px) 92vw, 320px"
                className="object-cover object-[60%_30%]"
              />
              <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-[10.5px] font-semibold text-navy">
                Your team takes over
              </span>
            </div>
          </div>
          <p className="text-[11.5px] text-steel sm:col-span-2">
            Example conversation for illustration. What an assistant can answer depends on the
            content and systems you connect.
          </p>
        </div>
      </div>
    </section>
  );
}
