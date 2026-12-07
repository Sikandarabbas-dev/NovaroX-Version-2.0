"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  HelpCircle,
  Loader2,
  Megaphone,
  PenTool,
  RefreshCw,
  Send,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useSiteSettings } from "@/components/site/site-settings-context";
import { COUNTRIES, COUNTRY_ALIASES } from "@/lib/countries";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { SearchableSelect } from "@/components/ui/searchable-select";

const OTHER = "Other / Not Sure Yet";

const SERVICE_OPTIONS = [
  { label: "Digital Marketing", icon: Megaphone, hint: "SEO, ads, social" },
  { label: "Web Development", icon: Code2, hint: "Websites & web apps" },
  { label: "E-Commerce Development", icon: ShoppingBag, hint: "Online stores" },
  { label: "AI Automation", icon: Bot, hint: "Chatbots & workflows" },
  { label: "Graphic Designing", icon: PenTool, hint: "Logos & creatives" },
  { label: "AI Business Solutions", icon: Sparkles, hint: "Assistants & insights" },
  { label: OTHER, icon: HelpCircle, hint: "We'll help you decide" },
] as const;

// Ranges only, so visitors can signal scale; they are not NovaroX prices.
const BUDGETS = ["Under $500", "$500 – $1,500", "$1,500 – $5,000", "$5,000+", "Not sure yet"];
const TIMELINES = ["As soon as possible", "Within 1 month", "1 – 3 months", "3+ months", "Flexible"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s()-]{6,19}$/;
const EASE = [0.16, 1, 0.3, 1] as const;

const STEPS = [
  { title: "Your details", short: "Details" },
  { title: "What do you need?", short: "Services" },
  { title: "Project information", short: "Project" },
] as const;

type Values = {
  name: string;
  email: string;
  country: string;
  phone: string;
  company: string;
  budget: string;
  timeline: string;
  message: string;
};

type ErrorKey = "name" | "email" | "country" | "phone" | "services" | "message";
type Errors = Partial<Record<ErrorKey, string>>;

const EMPTY: Values = {
  name: "",
  email: "",
  country: "",
  phone: "",
  company: "",
  budget: "",
  timeline: "",
  message: "",
};

const STEP_FIELDS: ErrorKey[][] = [["name", "email", "country", "phone"], ["services"], ["message"]];
const FOCUS_TARGET: Record<ErrorKey, string> = {
  name: "name",
  email: "email",
  country: "country",
  phone: "phone",
  services: "service-0",
  message: "message",
};

const inputClass = (invalid: boolean) =>
  `h-12 w-full rounded-xl border bg-white px-4 text-[14.5px] text-navy placeholder:text-steel/45 transition-[border-color,box-shadow] duration-200 focus:outline-none focus:ring-4 ${
    invalid
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
      : "border-navy/15 hover:border-navy/30 focus:border-flame focus:ring-flame/15"
  }`;

function Field({
  id,
  label,
  optional,
  error,
  hint,
  children,
  className = "",
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between gap-2 text-[13px] font-semibold text-navy">
        <span>
          {label}
          {optional ? null : (
            <span aria-hidden="true" className="ml-0.5 text-flame">
              *
            </span>
          )}
        </span>
        {optional ? <span className="text-[12px] font-normal text-steel/70">Optional</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-red-600">
          <AlertCircle size={13} aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[12.5px] text-steel/75">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function InquiryForm() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>(EMPTY);
  const [services, setServices] = useState<string[]>([]);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitError, setSubmitError] = useState("");
  const contactEmail = useSiteSettings().contact.email;
  const [submittedName, setSubmittedName] = useState("");
  const reduce = useMountedReducedMotion();
  const submitting = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stepChanged = useRef(false);

  // Move focus to the new step's heading so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (stepChanged.current) headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const validate = (): Errors => {
    const next: Errors = {};
    if (values.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!EMAIL_RE.test(values.email.trim())) next.email = "Please enter a valid email address.";
    if (!values.country) next.country = "Please choose your country from the list.";
    if (values.phone.trim() && !PHONE_RE.test(values.phone.trim()))
      next.phone = "Use digits with an optional +, spaces or dashes.";
    if (services.length === 0) next.services = "Choose at least one option.";
    if (values.message.trim().length < 20)
      next.message = "Please add at least 20 characters so we understand the project.";
    return next;
  };

  const stepErrors = (index: number) => {
    const all = validate();
    const keys = STEP_FIELDS[index];
    return Object.fromEntries(keys.filter((k) => all[k]).map((k) => [k, all[k]])) as Errors;
  };

  const focusFirst = (errs: Errors, keys: ErrorKey[]) => {
    const first = keys.find((k) => errs[k]);
    if (first) window.setTimeout(() => document.getElementById(FOCUS_TARGET[first])?.focus(), 0);
  };

  const blurValidate = (key: ErrorKey) => {
    const all = validate();
    setErrors((prev) => ({ ...prev, [key]: all[key] }));
  };

  const set = (key: keyof Values) => (value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (key in errors) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const goTo = (next: number) => {
    stepChanged.current = true;
    setStep(next);
    document.getElementById("inquiry-form")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const next = () => {
    const errs = stepErrors(step);
    setErrors((prev) => ({ ...prev, ...errs, ...Object.fromEntries(STEP_FIELDS[step].filter((k) => !errs[k]).map((k) => [k, undefined])) }));
    if (Object.keys(errs).length) return focusFirst(errs, STEP_FIELDS[step]);
    goTo(step + 1);
  };

  const toggleService = (label: string) => {
    setServices((prev) => (prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]));
    setErrors((prev) => ({ ...prev, services: undefined }));
  };

  const firstName = () => values.name.trim().split(/\s+/)[0] || "there";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < STEPS.length - 1) return next();
    if (submitting.current) return;

    // Re-check every step; jump back to the first one with a problem.
    const all = validate();
    setErrors(all);
    const badStep = STEP_FIELDS.findIndex((keys) => keys.some((k) => all[k]));
    if (badStep !== -1) {
      if (badStep !== step) goTo(badStep);
      return focusFirst(all, STEP_FIELDS[badStep]);
    }

    // Honeypot filled: a bot. Show the normal confirmation without sending anything.
    if (honeypot.trim()) {
      setSubmittedName(firstName());
      setStatus("success");
      return;
    }

    // Web3Forms delivers to the inbox tied to this access key (the email in CMS → Site settings should match it).
    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
    if (!accessKey) {
      setSubmitError("Our form is temporarily unavailable. Please email us directly.");
      setStatus("error");
      return;
    }

    submitting.current = true;
    setStatus("loading");
    setSubmitError("");

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      country: values.country,
      phone: values.phone.trim() || "Not provided",
      company: values.company.trim() || "Not provided",
      services: services.join(", "),
      budget: values.budget || "Not specified",
      timeline: values.timeline || "Not specified",
      message: values.message.trim(),
    };

    // Copy for the admin inbox (/admin/inquiries). Best effort: never blocks or fails the submission.
    void fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {});

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `New NovaroX Project Query from ${payload.name}`,
          from_name: "NovaroX Website",
          ...payload,
          botcheck: "",
        }),
      });
      const data = (await response.json().catch(() => null)) as { success?: boolean } | null;
      if (!response.ok || !data || data.success !== true) throw new Error("submission failed");

      setSubmittedName(firstName());
      setStatus("success");
    } catch {
      setSubmitError("We couldn't send your inquiry just now. Please try again, or email us directly.");
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setServices([]);
    setErrors({});
    setSubmitError("");
    setHoneypot("");
    setStatus("idle");
    stepChanged.current = false;
    setStep(0);
  };

  const describedBy = (key: ErrorKey, hint = false) =>
    errors[key] ? `${FOCUS_TARGET[key]}-error` : hint ? `${FOCUS_TARGET[key]}-hint` : undefined;

  return (
    <div id="inquiry-form" className="scroll-mt-28 lg:col-span-7">
      <div className="overflow-hidden rounded-[28px] border border-navy/10 bg-white shadow-[0_40px_90px_-55px_rgba(16,27,53,0.55)]">
        {status === "success" ? (
          <div className="px-7 py-12 sm:px-10 sm:py-14" role="status">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={28} strokeWidth={1.8} />
            </span>
            <h2 className="mt-6 text-[clamp(1.6rem,2.6vw,2.1rem)] font-bold leading-tight tracking-[-0.03em] text-navy">
              Thank you, {submittedName}. Your inquiry has been sent.
            </h2>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-steel">
              We&rsquo;ll reply to <span className="font-semibold text-navy">{values.email || "your email"}</span> within
              24 hours. If anything is urgent, email{" "}
              <a href={`mailto:${contactEmail}`} className="font-semibold text-navy underline decoration-flame underline-offset-2">
                {contactEmail}
              </a>
              .
            </p>
            <button type="button" onClick={reset} className="btn-ghost-light mt-8">
              Send another inquiry
              <RefreshCw size={14} />
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} aria-busy={status === "loading"}>
            {/* Step indicator */}
            <div className="border-b border-navy/10 bg-mist/60 px-6 py-5 sm:px-9">
              <p className="sr-only" aria-live="polite">
                Step {step + 1} of {STEPS.length}: {STEPS[step].title}
              </p>
              <ol className="grid grid-cols-3 gap-2" aria-hidden="true">
                {STEPS.map((s, i) => {
                  const done = i < step;
                  const current = i === step;
                  return (
                    <li key={s.title}>
                      <div className="h-1 overflow-hidden rounded-full bg-navy/10">
                        <div
                          className={`h-full rounded-full bg-flame transition-[width] duration-500 ease-out-expo ${
                            done || current ? "w-full" : "w-0"
                          } ${current ? "opacity-100" : done ? "opacity-60" : ""}`}
                        />
                      </div>
                      <p
                        className={`mt-2.5 flex items-center gap-1.5 text-[12px] font-semibold ${
                          current ? "text-navy" : done ? "text-steel" : "text-steel/50"
                        }`}
                      >
                        {done ? <Check size={13} className="text-flame" /> : <span className="tabular-nums">{i + 1}.</span>}
                        {s.short}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="px-6 pb-8 pt-7 sm:px-9 sm:pb-9">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={reduce ? false : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? undefined : { opacity: 0, x: -16 }}
                  transition={{ duration: 0.28, ease: EASE }}
                >
                  <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-flame">
                    Step {step + 1} of {STEPS.length}
                  </p>
                  <h2
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-2 text-[clamp(1.5rem,2.4vw,1.9rem)] font-bold leading-tight tracking-[-0.03em] text-navy focus:outline-none"
                  >
                    {STEPS[step].title}
                  </h2>

                  {step === 0 ? (
                    <div className="mt-7 grid gap-x-5 gap-y-5 sm:grid-cols-2">
                      <Field id="name" label="Full name" error={errors.name}>
                        <input
                          id="name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          placeholder="e.g., Ayesha Khan"
                          value={values.name}
                          onChange={(e) => set("name")(e.target.value)}
                          onBlur={() => values.name && blurValidate("name")}
                          aria-invalid={errors.name ? true : undefined}
                          aria-describedby={describedBy("name")}
                          aria-required="true"
                          className={inputClass(Boolean(errors.name))}
                        />
                      </Field>
                      <Field id="email" label="Work email" error={errors.email}>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          placeholder="name@company.com"
                          value={values.email}
                          onChange={(e) => set("email")(e.target.value)}
                          onBlur={() => values.email && blurValidate("email")}
                          aria-invalid={errors.email ? true : undefined}
                          aria-describedby={describedBy("email")}
                          aria-required="true"
                          className={inputClass(Boolean(errors.email))}
                        />
                      </Field>
                      <Field id="country" label="Country" error={errors.country} hint="Type to search, then choose from the list." className="sm:col-span-2">
                        <SearchableSelect
                          id="country"
                          value={values.country}
                          onChange={set("country")}
                          options={COUNTRIES}
                          aliases={COUNTRY_ALIASES}
                          placeholder="Search for your country"
                          invalid={Boolean(errors.country)}
                          describedBy={describedBy("country", true)}
                          required
                          noResultsText="No country matches that. Check the spelling."
                        />
                      </Field>
                      <Field id="phone" label="Phone / WhatsApp" optional error={errors.phone} hint="Include your country code, e.g. +92 300 1234567.">
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="+92 300 1234567"
                          value={values.phone}
                          onChange={(e) => set("phone")(e.target.value)}
                          onBlur={() => blurValidate("phone")}
                          aria-invalid={errors.phone ? true : undefined}
                          aria-describedby={describedBy("phone", true)}
                          className={inputClass(Boolean(errors.phone))}
                        />
                      </Field>
                      <Field id="company" label="Company / business name" optional>
                        <input
                          id="company"
                          name="company"
                          type="text"
                          autoComplete="organization"
                          placeholder="e.g., Khan Textiles"
                          value={values.company}
                          onChange={(e) => set("company")(e.target.value)}
                          className={inputClass(false)}
                        />
                      </Field>
                    </div>
                  ) : null}

                  {step === 1 ? (
                    <fieldset className="mt-6" aria-describedby={errors.services ? "service-0-error" : "services-hint"}>
                      <legend className="text-[14.5px] leading-relaxed text-steel">
                        Choose one or more. Not sure? Pick &ldquo;Other / Not Sure Yet&rdquo; and we&rsquo;ll help you decide.
                      </legend>
                      <p id="services-hint" className="sr-only">
                        You can select several services.
                      </p>
                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {SERVICE_OPTIONS.map(({ label, icon: Icon, hint }, i) => {
                          const checked = services.includes(label);
                          return (
                            <label
                              key={label}
                              htmlFor={`service-${i}`}
                              className={`group relative flex cursor-pointer items-center gap-3.5 rounded-2xl border p-4 transition-[border-color,background-color,box-shadow] duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-flame/20 ${
                                checked
                                  ? "border-flame bg-flame/[0.05] shadow-[0_10px_30px_-20px_rgba(255,94,26,0.8)]"
                                  : errors.services
                                    ? "border-red-300 hover:border-red-400"
                                    : "border-navy/12 hover:border-navy/30 hover:bg-mist/60"
                              } ${i === SERVICE_OPTIONS.length - 1 ? "sm:col-span-2" : ""}`}
                            >
                              <input
                                id={`service-${i}`}
                                type="checkbox"
                                name="services"
                                value={label}
                                checked={checked}
                                onChange={() => toggleService(label)}
                                className="peer sr-only"
                              />
                              <span
                                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors duration-200 ${
                                  checked ? "bg-flame text-white" : "bg-ice text-navy"
                                }`}
                              >
                                <Icon size={18} strokeWidth={1.8} />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-[14.5px] font-semibold text-navy">{label}</span>
                                <span className="mt-0.5 block text-[12.5px] text-steel">{hint}</span>
                              </span>
                              <span
                                aria-hidden="true"
                                className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${
                                  checked ? "border-flame bg-flame text-white" : "border-navy/25 bg-white"
                                }`}
                              >
                                {checked ? <Check size={12} strokeWidth={3} /> : null}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      {errors.services ? (
                        <p id="service-0-error" className="mt-3 flex items-center gap-1.5 text-[12.5px] font-medium text-red-600">
                          <AlertCircle size={13} aria-hidden="true" />
                          {errors.services}
                        </p>
                      ) : (
                        <p className="mt-3 text-[12.5px] text-steel/75" aria-live="polite">
                          {services.length ? `${services.length} selected` : "Nothing selected yet"}
                        </p>
                      )}
                    </fieldset>
                  ) : null}

                  {step === 2 ? (
                    <div className="mt-7 grid gap-x-5 gap-y-5 sm:grid-cols-2">
                      <Field id="budget" label="Project budget" optional hint="A rough range helps us suggest the right scope.">
                        <div className="relative">
                        <select
                          id="budget"
                          name="budget"
                          value={values.budget}
                          onChange={(e) => set("budget")(e.target.value)}
                          aria-describedby="budget-hint"
                          className={`${inputClass(false)} appearance-none pr-10 ${
                            values.budget ? "" : "text-steel/60"
                          }`}
                        >
                          <option value="">Select a range</option>
                          {BUDGETS.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-steel/60" />
                        </div>
                      </Field>
                      <Field id="timeline" label="Project timeline" optional>
                        <div className="relative">
                        <select
                          id="timeline"
                          name="timeline"
                          value={values.timeline}
                          onChange={(e) => set("timeline")(e.target.value)}
                          className={`${inputClass(false)} appearance-none pr-10 ${
                            values.timeline ? "" : "text-steel/60"
                          }`}
                        >
                          <option value="">When would you like to start?</option>
                          {TIMELINES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-steel/60" />
                        </div>
                      </Field>
                      <Field
                        id="message"
                        label="Tell us about your project"
                        error={errors.message}
                        hint={`${values.message.trim().length < 20 ? `At least 20 characters (${values.message.trim().length}/20)` : "Thanks, that helps."}`}
                        className="sm:col-span-2"
                      >
                        <textarea
                          id="message"
                          name="message"
                          rows={6}
                          placeholder="What are you trying to achieve, what do you have today, and is there a deadline?"
                          value={values.message}
                          onChange={(e) => set("message")(e.target.value)}
                          onBlur={() => values.message && blurValidate("message")}
                          aria-invalid={errors.message ? true : undefined}
                          aria-describedby={describedBy("message", true)}
                          aria-required="true"
                          className={`${inputClass(Boolean(errors.message))} h-auto resize-y py-3.5 leading-relaxed`}
                        />
                      </Field>
                    </div>
                  ) : null}
                </motion.div>
              </AnimatePresence>

              {/* Honeypot: hidden from people and assistive tech. */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="botcheck">Leave this field empty</label>
                <input
                  id="botcheck"
                  name="botcheck"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {status === "error" ? (
                <div role="alert" className="mt-7 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5">
                  <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-600" />
                  <div className="text-[13px] leading-relaxed text-red-700">
                    <p className="font-semibold">{submitError}</p>
                    <p className="mt-1">
                      Email:{" "}
                      <a href={`mailto:${contactEmail}`} className="font-semibold underline decoration-red-400 underline-offset-2">
                        {contactEmail}
                      </a>
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-navy/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                {step > 0 ? (
                  <button type="button" onClick={() => goTo(step - 1)} className="btn-ghost-light">
                    <ArrowLeft size={16} />
                    Back
                  </button>
                ) : (
                  <p className="text-[12.5px] text-steel/75">
                    <span className="text-flame">*</span> Required. Takes about 2 minutes.
                  </p>
                )}
                {step < STEPS.length - 1 ? (
                  <button type="submit" className="btn-primary group">
                    Continue
                    <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="btn-primary min-w-[200px] disabled:pointer-events-none disabled:opacity-70"
                  >
                    {status === "loading" ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Sending&hellip;
                      </>
                    ) : status === "error" ? (
                      <>
                        Try again
                        <RefreshCw size={15} />
                      </>
                    ) : (
                      <>
                        Send inquiry
                        <Send size={15} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
