"use client";

import { useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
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

const EASE = [0.16, 1, 0.3, 1] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TIME_WINDOWS = [
  { id: "morning", label: "Morning", range: "9:00 – 12:00" },
  { id: "midday", label: "Midday", range: "12:00 – 15:00" },
  { id: "afternoon", label: "Afternoon", range: "15:00 – 18:00" },
];

const STEPS = ["Preferred time", "Your details", "Confirm"] as const;

// Today's date as a stable string, read only in the browser (server renders no dates, so there
// is no hydration mismatch and no dates from the server's clock).
const subscribe = () => () => {};
const todayKey = () => new Date().toDateString();

function nextWeekdays(fromKey: string, count: number) {
  if (!fromKey) return [];
  const out: Date[] = [];
  const d = new Date(fromKey);
  while (out.length < count) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) out.push(new Date(d));
  }
  return out;
}

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dayLabel = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short" });
const dateLabel = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const longLabel = (isoDate: string) =>
  new Date(`${isoDate}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

const inputClass = (invalid: boolean) =>
  `h-12 w-full rounded-xl border bg-white px-4 text-[14.5px] text-navy placeholder:text-steel/45 transition-[border-color,box-shadow] duration-200 focus:outline-none focus:ring-4 ${
    invalid
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
      : "border-navy/15 hover:border-navy/30 focus:border-flame focus:ring-flame/15"
  }`;

type Errors = Partial<Record<"days" | "windows" | "name" | "email" | "country" | "timezone", string>>;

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
 * No scheduling provider is connected yet, so this takes a call *request*: the visitor gives
 * preferred days and times, and NovaroX confirms a real time by email. Nothing here claims a
 * time is available or booked.
 */
function CallRequest() {
  const reduce = useMountedReducedMotion();
  const today = useSyncExternalStore(subscribe, todayKey, () => "");
  const days = useMemo(() => nextWeekdays(today, 10), [today]);
  const timezones = useMemo(() => {
    try {
      return Intl.supportedValuesOf("timeZone");
    } catch {
      return ["UTC"];
    }
  }, []);
  const browserTz = useSyncExternalStore(
    subscribe,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    () => "",
  );

  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [windows, setWindows] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [timezone, setTimezone] = useState("");
  const [topic, setTopic] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const contactEmail = useSiteSettings().contact.email;
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitError, setSubmitError] = useState("");
  const sending = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  const toggle = (list: string[], set: (v: string[]) => void, value: string, key: keyof Errors) => {
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const check = (s: number): Errors => {
    const e: Errors = {};
    if (s === 0) {
      if (!picked.length) e.days = "Choose at least one day that could work.";
      if (!windows.length) e.windows = "Choose at least one time of day.";
    }
    if (s === 1) {
      if (name.trim().length < 2) e.name = "Please enter your name.";
      if (!EMAIL_RE.test(email.trim())) e.email = "Please enter a valid email address.";
      if (!country) e.country = "Please choose your country from the list.";
      if (!timezone) e.timezone = "Please choose your time zone.";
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
    if (sending.current) return;

    if (honeypot.trim()) {
      setStatus("success");
      return;
    }
    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
    if (!accessKey) {
      setSubmitError("Call requests can't be sent right now. Please email us to arrange a call.");
      setStatus("error");
      return;
    }

    sending.current = true;
    setStatus("loading");
    setSubmitError("");
    const preferredDays = picked.map(longLabel).join(", ");
    const preferredTimes =
      windows
        .map((id) => TIME_WINDOWS.find((w) => w.id === id))
        .map((w) => `${w?.label} (${w?.range})`)
        .join(", ") + ` — ${timezone}`;

    // Copy for the admin inbox (/admin/inquiries). Best effort: never blocks or fails the request.
    void fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "call_request",
        name: name.trim(),
        email: email.trim(),
        country,
        message: topic.trim(),
        details: { preferredDays, preferredTimes, timezone },
      }),
    }).catch(() => {});

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `15-minute call request from ${name.trim()}`,
          from_name: "NovaroX Website — Call request",
          request_type: "15-minute discovery call (request, not yet confirmed)",
          name: name.trim(),
          email: email.trim(),
          country,
          timezone,
          preferred_days: preferredDays,
          preferred_times: preferredTimes,
          topic: topic.trim() || "Not provided",
          botcheck: "",
        }),
      });
      const data = (await response.json().catch(() => null)) as { success?: boolean } | null;
      if (!response.ok || !data || data.success !== true) throw new Error("failed");
      setStatus("success");
    } catch {
      setSubmitError("We couldn't send your request just now. Please try again, or email us to arrange a call.");
      setStatus("error");
    } finally {
      sending.current = false;
    }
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
          Request received. We&rsquo;ll confirm your call by email.
        </h2>
        <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-steel">
          Your call isn&rsquo;t booked yet. We&rsquo;ll check our calendar against your preferred
          times and email <span className="font-semibold text-navy">{email}</span> within 24 hours
          with a confirmed time and how we&rsquo;ll connect.
        </p>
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
                  These are your preferences, not confirmed slots. We&rsquo;ll check our calendar and
                  email you a confirmed time.
                </p>

                <fieldset className="mt-7" aria-describedby={errors.days ? "days-error" : undefined}>
                  <legend className="text-[13px] font-semibold text-navy">
                    Days that could work <span className="text-flame">*</span>
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {days.length === 0
                      ? Array.from({ length: 10 }, (_, i) => <span key={i} className="h-[66px] rounded-xl bg-mist" />)
                      : days.map((d) => {
                          const value = iso(d);
                          const on = picked.includes(value);
                          return (
                            <label
                              key={value}
                              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-3 text-center transition-colors duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-flame/20 ${
                                on ? "border-flame bg-flame text-white" : "border-navy/12 text-navy hover:border-navy/30"
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="sr-only"
                                checked={on}
                                onChange={() => toggle(picked, setPicked, value, "days")}
                                aria-label={longLabel(value)}
                              />
                              <span className={`text-[11.5px] font-semibold uppercase tracking-[0.1em] ${on ? "text-white/80" : "text-steel/70"}`}>
                                {dayLabel(d)}
                              </span>
                              <span className="mt-0.5 text-[15px] font-bold">{dateLabel(d)}</span>
                            </label>
                          );
                        })}
                  </div>
                  {errorText("days")}
                </fieldset>

                <fieldset className="mt-7" aria-describedby={errors.windows ? "windows-error" : undefined}>
                  <legend className="text-[13px] font-semibold text-navy">
                    Preferred time of day (your time zone) <span className="text-flame">*</span>
                  </legend>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {TIME_WINDOWS.map((w) => {
                      const on = windows.includes(w.id);
                      return (
                        <label
                          key={w.id}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-flame/20 ${
                            on ? "border-flame bg-flame/[0.06]" : "border-navy/12 hover:border-navy/30"
                          }`}
                        >
                          <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(windows, setWindows, w.id, "windows")} />
                          <span>
                            <span className="block text-[14.5px] font-semibold text-navy">{w.label}</span>
                            <span className="block text-[12.5px] text-steel">{w.range}</span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={`grid h-5 w-5 place-items-center rounded-md border ${on ? "border-flame bg-flame text-white" : "border-navy/25"}`}
                          >
                            {on ? <Check size={12} strokeWidth={3} /> : null}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {errorText("windows")}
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
                      placeholder="e.g., Ayesha Khan"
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
                    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                      <label htmlFor="bk-timezone" className="text-[13px] font-semibold text-navy">
                        Time zone <span className="text-flame">*</span>
                      </label>
                      {browserTz && timezone !== browserTz ? (
                        <button
                          type="button"
                          onClick={() => {
                            setTimezone(browserTz);
                            setErrors((x) => ({ ...x, timezone: undefined }));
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
                        setTimezone(v);
                        setErrors((x) => ({ ...x, timezone: undefined }));
                      }}
                      options={tzOptions}
                      placeholder="Search, e.g. Karachi, London, New York"
                      invalid={Boolean(errors.timezone)}
                      describedBy={errors.timezone ? "timezone-error" : undefined}
                      required
                      noResultsText="No time zone matches. Try a nearby major city."
                    />
                    {errorText("timezone")}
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

            {step === 2 ? (
              <>
                <h2 tabIndex={-1} className="text-[clamp(1.4rem,2.2vw,1.75rem)] font-bold tracking-[-0.03em] text-navy focus:outline-none">
                  Check and send your request
                </h2>
                <dl className="mt-6 divide-y divide-navy/10 rounded-2xl border border-navy/10">
                  {[
                    { k: "Call", v: "15-minute discovery call", edit: null },
                    { k: "Preferred days", v: picked.map(longLabel).join(", "), edit: 0 },
                    {
                      k: "Preferred time",
                      v: `${windows.map((id) => TIME_WINDOWS.find((w) => w.id === id)?.label).join(", ")} · ${timezone.replace(/_/g, " ")}`,
                      edit: 0,
                    },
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
                  Sending this asks NovaroX for a call. It isn&rsquo;t booked until we email you a
                  confirmed time.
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
