"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  Globe2,
  Info,
  Loader2,
  MailCheck,
  Pencil,
  Send,
} from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/site-settings-context";
import { COUNTRIES, COUNTRY_ALIASES } from "@/lib/countries";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { BOOKING, describeSlot, longDateLabel, slotEnd, slotRangeLabel, upcomingSlots, zoneAbbr, zoned } from "@/lib/booking";
import { notifyByEmail, saveErrorMessage, saveInquiry } from "@/lib/submit-inquiry";

const EASE = [0.16, 1, 0.3, 1] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const STEPS = ["Date & time", "Your details", "Confirm"] as const;

// The current minute and the device's time zone, read only in the browser (the server renders no
// dates or slots, so there is no hydration mismatch and nothing from the server's clock).
const subscribe = () => () => {};
const currentMinute = () => Math.floor(Date.now() / 60_000);
const deviceZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "";

const dayLabel = (d: Date, tz: string) => d.toLocaleDateString("en-GB", { timeZone: tz, weekday: "short" });
const dateLabel = (d: Date, tz: string) => d.toLocaleDateString("en-GB", { timeZone: tz, day: "numeric", month: "short" });

type Day = { key: string; slots: Date[] };

/** The next BOOKING.days dates (in the visitor's time zone) that have NovaroX working-hour slots. */
function daysWithSlots(minute: number, tz: string): Day[] {
  if (!minute || !tz) return [];
  const byDay = new Map<string, Date[]>();
  for (const slot of upcomingSlots(new Date(minute * 60_000))) {
    const key = zoned(slot, tz).dateKey;
    if (!byDay.has(key)) {
      if (byDay.size === BOOKING.days) break;
      byDay.set(key, []);
    }
    byDay.get(key)!.push(slot);
  }
  return [...byDay].map(([key, slots]) => ({ key, slots }));
}

/** Start times (ISO) of slots someone has already requested, or null if that couldn't be checked. */
async function fetchTaken(): Promise<string[] | null> {
  try {
    const response = await fetch("/api/booking/availability", { cache: "no-store" });
    const data = (await response.json()) as { ok?: boolean; taken?: string[] };
    return response.ok && data.ok ? (data.taken ?? []) : null;
  } catch {
    return null;
  }
}

const inputClass = (invalid: boolean) =>
  `h-12 w-full rounded-xl border bg-white px-4 text-[14.5px] text-navy placeholder:text-steel/45 transition-[border-color,box-shadow] duration-200 focus:outline-none focus:ring-4 ${
    invalid
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
      : "border-navy/15 hover:border-navy/30 focus:border-flame focus:ring-flame/15"
  }`;

type Errors = Partial<Record<"days" | "slot" | "name" | "email" | "country" | "timezone", string>>;

/** Embedded scheduling page from a real provider (Cal.com, Calendly, …) when configured. */
function ProviderEmbed({ url }: { url: string }) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-navy/10 bg-white shadow-[0_40px_90px_-55px_rgba(16,27,53,0.55)]">
      <iframe
        src={url}
        title="Choose a time for a 15-minute call with NovaroX"
        className="block h-[760px] w-full"
        loading="lazy"
      />
    </div>
  );
}

/**
 * No scheduling provider (Cal.com etc.) is connected, so this takes a call *request* for one exact
 * 15-minute slot within NovaroX's working hours (src/lib/booking.ts), shown in the visitor's time
 * zone. Slots already requested by someone else are disabled (GET /api/booking/availability) and
 * re-checked when the request is saved (POST /api/inquiry). The request is stored in the database
 * and NovaroX confirms the appointment by email: nothing here claims the call is booked.
 */
function CallRequest() {
  const reduce = useMountedReducedMotion();
  const minute = useSyncExternalStore(subscribe, currentMinute, () => 0);
  const browserTz = useSyncExternalStore(subscribe, deviceZone, () => "");
  const timezones = useMemo(() => {
    try {
      return Intl.supportedValuesOf("timeZone");
    } catch {
      return ["UTC"];
    }
  }, []);

  const [step, setStep] = useState(0);
  const [chosenTz, setChosenTz] = useState("");
  const timezone = chosenTz || browserTz;
  const [dayKey, setDayKey] = useState("");
  const [slotIso, setSlotIso] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [topic, setTopic] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const contactEmail = useSiteSettings().contact.email;
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitError, setSubmitError] = useState("");
  const [taken, setTaken] = useState<ReadonlySet<string>>(new Set());
  const [availability, setAvailability] = useState<"loading" | "ready" | "failed">("loading");
  const sending = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  const days = useMemo(() => daysWithSlots(minute, timezone), [minute, timezone]);
  const day = days.find((d) => d.key === dayKey);
  const slot = slotIso ? new Date(slotIso) : null;
  const isFree = (s: Date) => !taken.has(s.toISOString());

  const applyTaken = useCallback((list: string[] | null) => {
    if (list) setTaken(new Set(list));
    setAvailability(list ? "ready" : "failed");
  }, []);
  const loadTaken = useCallback(() => void fetchTaken().then(applyTaken), [applyTaken]);

  useEffect(() => {
    let live = true;
    fetchTaken().then((list) => live && applyTaken(list));
    return () => {
      live = false;
    };
  }, [applyTaken]);

  const check = (s: number): Errors => {
    const e: Errors = {};
    if (s === 0) {
      if (!timezone) e.timezone = "Please choose your time zone.";
      if (!day) e.days = "Choose a date for the call.";
      else if (!slot || !isFree(slot)) e.slot = "Choose an available 15-minute time slot.";
    }
    if (s === 1) {
      if (name.trim().length < 2) e.name = "Please enter your name.";
      if (!EMAIL_RE.test(email.trim())) e.email = "Please enter a valid email address.";
      if (!country) e.country = "Please choose your country from the list.";
    }
    return e;
  };

  const go = (to: number) => {
    setStep(to);
    top.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    window.setTimeout(() => top.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }), 50);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (step < 2) {
      const e = check(step);
      setErrors(e);
      if (Object.keys(e).length) return;
      return go(step + 1);
    }
    if (sending.current || !slot) return;

    if (honeypot.trim()) {
      setStatus("success");
      return;
    }

    sending.current = true;
    setStatus("loading");
    setSubmitError("");
    const requestedTime = describeSlot(slot, timezone);
    const novaroxTime = describeSlot(slot, BOOKING.timeZone);

    // Saved in the database first; the thank-you message only follows a confirmed save.
    const saved = await saveInquiry({
      source: "call_request",
      name: name.trim(),
      email: email.trim(),
      country,
      message: topic.trim(),
      details: {
        requestedTime,
        novaroxTime,
        timezone,
        slotStart: slot.toISOString(),
        slotEnd: slotEnd(slot).toISOString(),
      },
    });
    sending.current = false;

    if (!saved.ok) {
      setSubmitError(saveErrorMessage(saved.error, "call"));
      setStatus("error");
      if (saved.error === "slot_taken" || saved.error === "slot_unavailable") {
        // Someone else got there first (or the slot passed): refresh availability and pick again.
        if (saved.error === "slot_taken") setTaken((prev) => new Set(prev).add(slot.toISOString()));
        setSlotIso("");
        loadTaken();
        go(0);
      }
      return;
    }

    // Optional email copy to NovaroX; never affects the result above.
    notifyByEmail({
      subject: `15-minute call request from ${name.trim()}`,
      from_name: "NovaroX Website — Call request",
      request_type: "15-minute discovery call (request, to be confirmed by NovaroX)",
      name: name.trim(),
      email: email.trim(),
      country,
      requested_time: requestedTime,
      novarox_time: novaroxTime,
      topic: topic.trim() || "Not provided",
    });
    setStatus("success");
  };

  const errorText = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`${key}-error`} className="mt-2 flex items-center gap-1.5 text-[12.5px] font-medium text-red-600">
        <AlertCircle size={13} aria-hidden="true" />
        {errors[key]}
      </p>
    ) : null;

  if (status === "success") {
    return (
      <div className="rounded-[28px] border border-navy/10 bg-white p-8 shadow-[0_40px_90px_-55px_rgba(16,27,53,0.55)] sm:p-12" role="status">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <MailCheck size={26} strokeWidth={1.8} />
        </span>
        <h2 className="mt-6 text-[clamp(1.6rem,2.6vw,2.1rem)] font-bold leading-tight tracking-[-0.03em] text-navy">
          Thank you!
        </h2>
        <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-steel">
          Your call request has been successfully submitted. We&rsquo;ll be in touch to confirm your appointment.
        </p>
        {slot ? (
          <p className="mt-4 max-w-lg text-[14px] leading-relaxed text-steel">
            Requested time: <span className="font-semibold text-navy">{describeSlot(slot, timezone)}</span>
          </p>
        ) : null}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/contact" className="btn-ghost-light">
            <ArrowLeft size={16} />
            Back to Contact
          </Link>
          <Link href="/" className="btn-primary">
            Go to the homepage
          </Link>
        </div>
      </div>
    );
  }

  const tzOptions = browserTz && !timezones.includes(browserTz) ? [browserTz, ...timezones] : timezones;
  const tzName = timezone.replace(/_/g, " ");
  const abbr = timezone && days[0] ? zoneAbbr(days[0].slots[0], timezone) : "";

  return (
    <div ref={top} className="scroll-mt-28 overflow-hidden rounded-[28px] border border-navy/10 bg-white shadow-[0_40px_90px_-55px_rgba(16,27,53,0.55)]">
      <div className="border-b border-navy/10 bg-mist/60 px-6 py-5 sm:px-9">
        <p className="sr-only" aria-live="polite">
          Step {step + 1} of 3: {STEPS[step]}
        </p>
        <ol className="grid grid-cols-3 gap-2" aria-hidden="true">
          {STEPS.map((label, i) => (
            <li key={label}>
              <div className="h-1 overflow-hidden rounded-full bg-navy/10">
                <div className={`h-full rounded-full bg-flame transition-[width] duration-500 ${i <= step ? "w-full" : "w-0"}`} />
              </div>
              <p className={`mt-2.5 flex items-center gap-1.5 text-[12px] font-semibold ${i === step ? "text-navy" : i < step ? "text-steel" : "text-steel/50"}`}>
                {i < step ? <Check size={13} className="text-flame" /> : <span className="tabular-nums">{i + 1}.</span>}
                {label}
              </p>
            </li>
          ))}
        </ol>
      </div>

      <form noValidate onSubmit={onSubmit} className="px-6 pb-8 pt-7 sm:px-9 sm:pb-9" aria-busy={status === "loading"}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={reduce ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: -16 }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            {step === 0 ? (
              <>
                <h2 tabIndex={-1} className="text-[clamp(1.4rem,2.2vw,1.75rem)] font-bold tracking-[-0.03em] text-navy focus:outline-none">
                  When would suit you?
                </h2>
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-ice/70 px-4 py-3 text-[13.5px] leading-relaxed text-navy/80">
                  <Info size={16} className="mt-0.5 shrink-0 text-flame" aria-hidden="true" />
                  Pick a free 15-minute slot. Your request is saved straight away and we&rsquo;ll email you
                  to confirm the appointment.
                </p>

                <div className="mt-7">
                  <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                    <label htmlFor="bk-timezone" className="flex items-center gap-1.5 text-[13px] font-semibold text-navy">
                      <Globe2 size={14} className="text-flame" aria-hidden="true" />
                      Times shown in your time zone <span className="text-flame">*</span>
                    </label>
                    {browserTz && chosenTz && chosenTz !== browserTz ? (
                      <button
                        type="button"
                        onClick={() => {
                          setChosenTz("");
                          setDayKey("");
                          setSlotIso("");
                        }}
                        className="text-[12.5px] font-semibold text-navy underline decoration-flame underline-offset-2 hover:text-flame"
                      >
                        Use this device&rsquo;s time zone ({browserTz.replace(/_/g, " ")})
                      </button>
                    ) : null}
                  </div>
                  <SearchableSelect
                    id="bk-timezone"
                    value={timezone}
                    onChange={(v) => {
                      setChosenTz(v);
                      setDayKey("");
                      setSlotIso("");
                      setErrors((x) => ({ ...x, timezone: undefined }));
                    }}
                    options={tzOptions}
                    placeholder="Search, e.g. Karachi, London, New York"
                    invalid={Boolean(errors.timezone)}
                    describedBy={errors.timezone ? "timezone-error" : undefined}
                    required
                    noResultsText="No time zone matches. Try a nearby major city."
                  />
                  {abbr ? (
                    <p className="mt-1.5 text-[12.5px] text-steel/75">
                      {tzName} ({abbr})
                    </p>
                  ) : null}
                  {errorText("timezone")}
                </div>

                <fieldset className="mt-7" aria-describedby={errors.days ? "days-error" : undefined}>
                  <legend className="text-[13px] font-semibold text-navy">
                    Date <span className="text-flame">*</span>
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {days.length === 0
                      ? Array.from({ length: BOOKING.days }, (_, i) => <span key={i} className="h-[66px] rounded-xl bg-mist" />)
                      : days.map((d) => {
                          const on = d.key === dayKey;
                          const free = d.slots.filter(isFree).length;
                          return (
                            <label
                              key={d.key}
                              className={`flex flex-col items-center justify-center rounded-xl border px-2 py-3 text-center transition-colors duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-flame/20 ${
                                free === 0
                                  ? "cursor-not-allowed border-navy/8 text-steel/40"
                                  : on
                                    ? "cursor-pointer border-flame bg-flame text-white"
                                    : "cursor-pointer border-navy/12 text-navy hover:border-navy/30"
                              }`}
                            >
                              <input
                                type="radio"
                                name="bk-day"
                                className="sr-only"
                                checked={on}
                                disabled={free === 0}
                                onChange={() => {
                                  setDayKey(d.key);
                                  setSlotIso("");
                                  setErrors((e) => ({ ...e, days: undefined, slot: undefined }));
                                }}
                                aria-label={`${longDateLabel(d.slots[0], timezone)}${free === 0 ? " (fully booked)" : ""}`}
                              />
                              <span className={`text-[11.5px] font-semibold uppercase tracking-[0.1em] ${on ? "text-white/80" : "text-steel/70"}`}>
                                {dayLabel(d.slots[0], timezone)}
                              </span>
                              <span className="mt-0.5 text-[15px] font-bold">{dateLabel(d.slots[0], timezone)}</span>
                            </label>
                          );
                        })}
                  </div>
                  {errorText("days")}
                </fieldset>

                <fieldset className="mt-7" aria-describedby={errors.slot ? "slot-error" : undefined}>
                  <legend className="text-[13px] font-semibold text-navy">
                    15-minute time slot <span className="text-flame">*</span>
                  </legend>
                  {!day ? (
                    <p className="mt-3 rounded-xl border border-dashed border-navy/15 px-4 py-4 text-[13.5px] text-steel">
                      Choose a date to see the available times.
                    </p>
                  ) : (
                    <>
                      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {day.slots.map((s) => {
                          const value = s.toISOString();
                          const free = isFree(s);
                          const on = value === slotIso;
                          return (
                            <label
                              key={value}
                              className={`flex items-center justify-center rounded-xl border px-2 py-2.5 text-center text-[13.5px] font-semibold tabular-nums transition-colors duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-flame/20 ${
                                !free
                                  ? "cursor-not-allowed border-navy/8 text-steel/40 line-through"
                                  : on
                                    ? "cursor-pointer border-flame bg-flame text-white"
                                    : "cursor-pointer border-navy/12 text-navy hover:border-navy/30"
                              }`}
                            >
                              <input
                                type="radio"
                                name="bk-slot"
                                className="sr-only"
                                value={value}
                                checked={on}
                                disabled={!free}
                                onChange={() => {
                                  setSlotIso(value);
                                  setErrors((e) => ({ ...e, slot: undefined }));
                                }}
                                aria-label={`${slotRangeLabel(s, timezone)}${free ? "" : " (already requested)"}`}
                              />
                              {slotRangeLabel(s, timezone)}
                            </label>
                          );
                        })}
                      </div>
                      {availability === "loading" ? (
                        <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-steel/75">
                          <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                          Checking which times are already taken&hellip;
                        </p>
                      ) : availability === "failed" ? (
                        <p className="mt-2 text-[12.5px] text-steel/75">
                          We couldn&rsquo;t check live availability; we&rsquo;ll confirm your slot when you send the request.
                        </p>
                      ) : null}
                    </>
                  )}
                  {errorText("slot")}
                </fieldset>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <h2 tabIndex={-1} className="text-[clamp(1.4rem,2.2vw,1.75rem)] font-bold tracking-[-0.03em] text-navy focus:outline-none">
                  Your details
                </h2>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bk-name" className="mb-2 block text-[13px] font-semibold text-navy">
                      Name <span className="text-flame">*</span>
                    </label>
                    <input
                      id="bk-name"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setErrors((x) => ({ ...x, name: undefined }));
                      }}
                      placeholder="Your Name"
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? "name-error" : undefined}
                      className={inputClass(Boolean(errors.name))}
                    />
                    {errorText("name")}
                  </div>
                  <div>
                    <label htmlFor="bk-email" className="mb-2 block text-[13px] font-semibold text-navy">
                      Email <span className="text-flame">*</span>
                    </label>
                    <input
                      id="bk-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrors((x) => ({ ...x, email: undefined }));
                      }}
                      placeholder="name@company.com"
                      aria-invalid={errors.email ? true : undefined}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      className={inputClass(Boolean(errors.email))}
                    />
                    {errorText("email")}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="bk-country" className="mb-2 block text-[13px] font-semibold text-navy">
                      Country <span className="text-flame">*</span>
                    </label>
                    <SearchableSelect
                      id="bk-country"
                      value={country}
                      onChange={(v) => {
                        setCountry(v);
                        setErrors((x) => ({ ...x, country: undefined }));
                      }}
                      options={COUNTRIES}
                      aliases={COUNTRY_ALIASES}
                      placeholder="Search for your country"
                      invalid={Boolean(errors.country)}
                      describedBy={errors.country ? "country-error" : undefined}
                      required
                    />
                    {errorText("country")}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="bk-topic" className="mb-2 flex justify-between text-[13px] font-semibold text-navy">
                      What would you like to discuss?
                      <span className="text-[12px] font-normal text-steel/70">Optional</span>
                    </label>
                    <textarea
                      id="bk-topic"
                      rows={3}
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="A sentence or two is enough."
                      className={`${inputClass(false)} h-auto resize-y py-3 leading-relaxed`}
                    />
                  </div>
                </div>
              </>
            ) : null}

            {step === 2 && slot ? (
              <>
                <h2 tabIndex={-1} className="text-[clamp(1.4rem,2.2vw,1.75rem)] font-bold tracking-[-0.03em] text-navy focus:outline-none">
                  Check and send your request
                </h2>
                <dl className="mt-6 divide-y divide-navy/10 rounded-2xl border border-navy/10">
                  {[
                    { k: "Call", v: "15-minute discovery call", edit: null },
                    { k: "Date", v: longDateLabel(slot, timezone), edit: 0 },
                    { k: "Time", v: `${slotRangeLabel(slot, timezone)} · ${tzName} (${zoneAbbr(slot, timezone)})`, edit: 0 },
                    { k: "Name", v: name, edit: 1 },
                    { k: "Email", v: email, edit: 1 },
                    { k: "Country", v: country, edit: 1 },
                    ...(topic.trim() ? [{ k: "Topic", v: topic.trim(), edit: 1 }] : []),
                  ].map((row) => (
                    <div key={row.k} className="flex items-start gap-4 px-5 py-3.5">
                      <dt className="w-32 shrink-0 text-[13px] font-semibold text-steel">{row.k}</dt>
                      <dd className="min-w-0 flex-1 break-words text-[14px] text-navy">{row.v}</dd>
                      {row.edit !== null ? (
                        <button
                          type="button"
                          onClick={() => go(row.edit as number)}
                          aria-label={`Edit ${row.k.toLowerCase()}`}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-steel/60 hover:bg-mist hover:text-navy"
                        >
                          <Pencil size={14} />
                        </button>
                      ) : null}
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-[13px] leading-relaxed text-steel">
                  Sending this requests the call at this time. We&rsquo;ll email you to confirm the appointment.
                </p>
              </>
            ) : null}
          </motion.div>
        </AnimatePresence>

        <div className="hidden" aria-hidden="true">
          <label htmlFor="bk-botcheck">Leave this field empty</label>
          <input id="bk-botcheck" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </div>

        {status === "error" ? (
          <div role="alert" className="mt-7 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-[13px] leading-relaxed text-red-700">
            <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-600" />
            <p>
              <span className="font-semibold">{submitError}</span>{" "}
              <a href={`mailto:${contactEmail}?subject=15-minute%20call`} className="font-semibold underline underline-offset-2">
                {contactEmail}
              </a>
            </p>
          </div>
        ) : null}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-navy/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          {step > 0 ? (
            <button type="button" onClick={() => go(step - 1)} className="btn-ghost-light">
              <ArrowLeft size={16} />
              Back
            </button>
          ) : (
            <Link href="/contact" className="text-[13px] font-semibold text-steel underline-offset-4 hover:text-navy hover:underline">
              Prefer to write? Send a project inquiry
            </Link>
          )}
          {step < 2 ? (
            <button type="submit" className="btn-primary group">
              Continue
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
          ) : (
            <button type="submit" disabled={status === "loading"} className="btn-primary min-w-[220px] disabled:pointer-events-none disabled:opacity-70">
              {status === "loading" ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Sending&hellip;
                </>
              ) : (
                <>
                  Send call request
                  <Send size={15} />
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export function CallBooking() {
  return siteConfig.bookingEmbedUrl ? <ProviderEmbed url={siteConfig.bookingEmbedUrl} /> : <CallRequest />;
}

export function BookingModeNote() {
  return siteConfig.bookingEmbedUrl ? (
    <p className="flex items-center gap-2 text-[13.5px] text-white/65">
      <CalendarCheck size={16} className="text-flame" aria-hidden="true" />
      Pick a time below. Your booking is confirmed by our scheduling system.
    </p>
  ) : null;
}
