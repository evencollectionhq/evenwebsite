"use client";

import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { submitWebsiteForm } from "@/lib/submitForm";
import {
  APPLY_COUNTRIES,
  APPLY_DESTINATIONS,
  APPLY_HOBBIES,
  APPLY_HOTELS,
  APPLY_TITLES,
  APPLY_TRIPS,
} from "@/lib/applyOptions";

const STEPS = ["Personal details", "How you travel", "Your application"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const eyebrow = "font-medium uppercase text-[10px] tracking-[0.28em]";
const label = `block ${eyebrow} text-[var(--color-text-muted)] mb-4`;
const fieldBase =
  "w-full bg-transparent rounded-none border-0 border-b border-[var(--color-border)] pb-3 text-[15px] lg:text-[16px] leading-[1.7] font-body tabular-nums focus-visible:outline-none focus:border-b-[var(--color-text-primary)] transition-colors duration-300";
const input = `${fieldBase} text-[var(--color-text-primary)] placeholder:text-[color-mix(in_srgb,var(--color-text-muted)_65%,transparent)]`;
const panel =
  "absolute left-0 right-0 top-full z-40 mt-2 bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[2px]";
const searchInput =
  "w-full rounded-[2px] border border-[var(--color-border-strong)] bg-transparent px-2 py-2 text-[14px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus-visible:outline-none focus:border-[var(--color-text-primary)] transition-colors duration-300";
const backButton = `${eyebrow} leading-none rounded-[2px] inline-flex items-center justify-center h-12 px-8 min-w-[120px] bg-transparent text-[var(--color-text-primary)] border border-[var(--color-border-strong)] hover:border-[var(--color-text-primary)] transition-colors duration-300 cursor-pointer`;
const primaryButton = `${eyebrow} leading-none rounded-[2px] inline-flex items-center justify-center h-12 px-8 min-w-[160px] bg-[var(--color-action-primary)] text-[var(--color-action-primary-text)] border border-[var(--color-action-primary)] hover:opacity-90 transition-opacity duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed`;

function rowClass(selected: boolean) {
  return `w-full flex items-center gap-3 px-3 py-2.5 text-[14px] tabular-nums text-left cursor-pointer border-0 transition-colors duration-200 text-[var(--color-text-primary)] ${
    selected
      ? "bg-[var(--color-bg-selected)] font-medium"
      : "bg-transparent hover:bg-[color-mix(in_srgb,var(--color-bg-accent)_55%,var(--color-bg-surface))]"
  }`;
}

function fold(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`pointer-events-none absolute right-0 bottom-4 w-4 h-4 text-[var(--color-text-muted)] transition-transform duration-300 ${
        open ? "rotate-180" : "rotate-0"
      }`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** Positioned out of the layout, so showing a message never moves the fields around it. */
function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className={`absolute left-0 top-full mt-3 ${eyebrow} leading-none text-[var(--color-error)]`}
    >
      {message}
    </p>
  );
}

function Trigger({
  display,
  filled,
  open,
  onClick,
}: {
  display: string;
  filled: boolean;
  open: boolean;
  onClick: () => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onClick}
        aria-expanded={open}
        className={`${fieldBase} block text-left cursor-pointer pr-7 truncate ${
          open ? "border-b-[var(--color-text-primary)]" : ""
        } ${
          filled
            ? "text-[var(--color-text-primary)]"
            : "text-[color-mix(in_srgb,var(--color-text-muted)_65%,transparent)]"
        }`}
      >
        {display}
      </button>
      <Chevron open={open} />
    </>
  );
}

type PickerProps = {
  title: string;
  open: boolean;
  onToggle: () => void;
  error?: string;
};

function SinglePicker({
  title,
  open,
  onToggle,
  error,
  options,
  value,
  onSelect,
}: PickerProps & {
  options: readonly string[];
  value: string;
  onSelect: (option: string) => void;
}) {
  return (
    <div className="relative">
      <p className={label}>{title}</p>
      <div className="relative" data-picker>
        <Trigger display={value || "Select"} filled={!!value} open={open} onClick={onToggle} />
        {open && (
          <div className={`${panel} max-h-[260px] overflow-y-auto`}>
            {options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onSelect(option)}
                className={rowClass(value === option)}
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
      <FieldError message={error} />
    </div>
  );
}

function MultiPicker({
  title,
  open,
  onToggle,
  error,
  options,
  value,
  onChange,
}: PickerProps & {
  options: readonly string[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const needle = fold(query.trim());
  const shown = needle ? options.filter((o) => fold(o).includes(needle)) : options;

  return (
    <div className="relative">
      <p className={label}>{title}</p>
      <div className="relative" data-picker>
        <Trigger
          display={value.length ? value.join(", ") : "Select"}
          filled={value.length > 0}
          open={open}
          onClick={onToggle}
        />
        {open && (
          <div className={panel}>
            <div className="p-2 border-b border-[var(--color-border)]">
              <input
                type="text"
                placeholder="Search"
                aria-label={`Search ${title.toLowerCase()}`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={searchInput}
              />
            </div>
            <div className="max-h-[260px] overflow-y-auto">
              {shown.length === 0 && (
                <p className="px-3 py-3 text-[14px] leading-[1.7] text-[var(--color-text-muted)]">No match</p>
              )}
              {shown.map((option) => {
                const on = value.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => onChange(on ? value.filter((v) => v !== option) : [...value, option])}
                    className={rowClass(on)}
                  >
                    <span
                      aria-hidden
                      className={`shrink-0 w-[14px] h-[14px] rounded-[2px] border transition-colors duration-200 ${
                        on
                          ? "bg-[var(--color-action-primary)] border-[var(--color-action-primary)]"
                          : "bg-transparent border-[var(--color-border-strong)]"
                      }`}
                    />
                    <span className="flex-1 text-left">{option}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <FieldError message={error} />
    </div>
  );
}

function TextField({
  id,
  title,
  error,
  children,
}: {
  id: string;
  title: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <label htmlFor={id} className={label}>
        {title}
      </label>
      {children}
      <FieldError message={error} />
    </div>
  );
}

type Errors = Record<string, string>;
const REQUIRED = "Required";

export default function ApplyPage() {
  const progressRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState(1);
  const [picker, setPicker] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sendError, setSendError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const [title, setTitle] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [country, setCountry] = useState("");
  const [countryQuery, setCountryQuery] = useState("");
  const [email, setEmail] = useState("");
  const [dial, setDial] = useState({ flag: "\u{1F1EC}\u{1F1E7}", code: "+44" });
  const [dialQuery, setDialQuery] = useState("");
  const [mobile, setMobile] = useState("");
  const [destinations, setDestinations] = useState<string[]>([]);
  const [hotels, setHotels] = useState<string[]>([]);
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [trips, setTrips] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);

  // Clicking outside a dropdown, or pressing Escape, closes it.
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (!(e.target as Element).closest("[data-picker]")) setPicker(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPicker(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const toggle = (name: string) => () => setPicker((current) => (current === name ? null : name));

  /** A message clears as soon as its field is filled in. */
  const clearError = (name: string) =>
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });

  const validate = (): Errors => {
    const found: Errors = {};
    if (step === 1) {
      if (!title) found.title = REQUIRED;
      if (!firstName.trim()) found.firstName = REQUIRED;
      if (!lastName.trim()) found.lastName = REQUIRED;
      if (!country) found.country = REQUIRED;
      if (!email.trim()) found.email = REQUIRED;
      else if (!EMAIL_PATTERN.test(email.trim())) found.email = "Please enter a valid email";
      if (!mobile.trim()) found.mobile = REQUIRED;
    }
    if (step === 2) {
      if (!destinations.length) found.destinations = REQUIRED;
      if (!hotels.length) found.hotels = REQUIRED;
      if (!hobbies.length) found.hobbies = REQUIRED;
      if (!trips) found.trips = REQUIRED;
    }
    if (step === 3) {
      if (!notes.trim()) found.notes = REQUIRED;
      if (!consent) found.consent = "Please accept the terms and conditions to continue.";
    }
    return found;
  };

  const goToStep = (next: number) => {
    setStep(next);
    setErrors({});
    setPicker(null);
    requestAnimationFrame(() => {
      const el = progressRef.current;
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 140, behavior: "smooth" });
    });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setPicker(null);

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      const first = document.querySelector('[role="alert"]');
      if (first) window.scrollBy({ top: first.getBoundingClientRect().top - 220, behavior: "smooth" });
      return;
    }
    if (step < 3) {
      goToStep(step + 1);
      return;
    }

    setSubmitting(true);
    setSendError("");
    try {
      await submitWebsiteForm({
        formType: "membership-application",
        email: email.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: `${dial.code} ${mobile.trim()}`,
        message: notes.trim(),
        fields: {
          title,
          country,
          destinations: destinations.join(", "),
          hotels: hotels.join(", "),
          interests: hobbies.join(", "),
          tripsPerYear: trips,
        },
      });
      setSent(true);
      window.scrollTo(0, 0);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Failed to send application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="bg-[var(--color-bg-surface)]">
        <section className="mx-auto max-w-[860px] px-6 lg:px-12 pt-32 lg:pt-44 pb-20 lg:pb-[120px]">
          <div className="border border-[var(--color-border)] rounded-[2px] bg-white px-8 lg:px-14 py-14 lg:py-20 flex flex-col items-center text-center">
            <span className="w-11 h-11 rounded-full border border-[var(--color-border-strong)] flex items-center justify-center text-[var(--color-text-primary)]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            <h2 className="font-editorial font-normal text-[26px] lg:text-[34px] leading-[1.1] tracking-[-0.015em] text-[var(--color-text-primary)] mt-8">
              Thank you for your application
            </h2>
            <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-5 max-w-[440px]">
              Your application has been received. Our team will review your details and be in touch personally within
              fourteen days.
            </p>
            <Link
              href="/"
              className={`flex items-center justify-center h-[50px] sm:h-[46px] px-12 mt-10 bg-[var(--color-action-primary)] text-[var(--color-action-primary-text)] border border-[var(--color-action-primary)] rounded-[2px] ${eyebrow} hover:opacity-[0.88] transition-opacity duration-300`}
            >
              Close
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const countryOpen = picker === "country";
  const countryNeedle = fold(countryQuery);
  const countryMatches = APPLY_COUNTRIES.filter((c) => fold(c.name).includes(countryNeedle));
  const dialNeedle = dialQuery.trim();
  const dialMatches = APPLY_COUNTRIES.filter(
    (c) => fold(c.name).includes(fold(dialNeedle)) || c.code.includes(dialNeedle),
  );

  return (
    <div className="bg-[var(--color-bg-surface)]">
      <header className="pt-32 lg:pt-44 pb-14 lg:pb-20">
        <div className="mx-auto max-w-[860px] px-6 lg:px-12">
          <p className={`${eyebrow} text-[var(--color-text-muted)]`}>Private Membership</p>
          <h1 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mt-8 lg:mt-10">
            Apply for membership
          </h1>
          <p className="text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-8 max-w-[620px]">
            Membership is considered individually. Complete the application below and our team will be in touch.
          </p>
        </div>
      </header>

      <form noValidate onSubmit={submit} className="mx-auto max-w-[860px] px-6 lg:px-12 pb-16 lg:pb-[88px]">
        <nav
          ref={progressRef}
          aria-label="Application progress"
          className="grid grid-cols-3 gap-3 sm:gap-5 mb-14 lg:mb-16"
        >
          {STEPS.map((name, i) => {
            const number = i + 1;
            const done = number < step;
            const current = number === step;
            return (
              <button
                key={name}
                type="button"
                disabled={!done}
                aria-current={current ? "step" : undefined}
                onClick={() => goToStep(number)}
                className={`flex flex-col text-left bg-transparent border-0 p-0 transition-colors duration-300 ${
                  current
                    ? "text-[var(--color-text-primary)] cursor-default"
                    : done
                      ? "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] cursor-pointer"
                      : "text-[color-mix(in_srgb,var(--color-text-muted)_70%,transparent)] cursor-default"
                }`}
              >
                <span
                  className={`block w-full h-[2px] transition-colors duration-500 ${
                    number <= step ? "bg-[var(--color-text-primary)]" : "bg-[var(--color-border)]"
                  }`}
                />
                <span className={`flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 pt-4 ${eyebrow} leading-[1.6]`}>
                  <span className="tabular-nums">0{number}</span>
                  <span>{name}</span>
                </span>
              </button>
            );
          })}
        </nav>

        {step === 1 && (
          <fieldset>
            <h2 className="font-editorial font-normal text-[22px] lg:text-[26px] leading-[1.25] tracking-[-0.012em] text-[var(--color-text-primary)]">
              Personal details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-11 mt-10 lg:mt-14">
              <SinglePicker
                title="Title"
                open={picker === "title"}
                onToggle={toggle("title")}
                error={errors.title}
                options={APPLY_TITLES}
                value={title}
                onSelect={(option) => {
                  setTitle(option);
                  setPicker(null);
                  clearError("title");
                }}
              />
              <TextField id="ap-first" title="First name" error={errors.firstName}>
                <input
                  id="ap-first"
                  type="text"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    clearError("firstName");
                  }}
                  className={input}
                />
              </TextField>
              <TextField id="ap-last" title="Last name" error={errors.lastName}>
                <input
                  id="ap-last"
                  type="text"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    clearError("lastName");
                  }}
                  className={input}
                />
              </TextField>
              <TextField id="ap-country" title="Country of residence" error={errors.country}>
                <div className="relative" data-picker>
                  <input
                    id="ap-country"
                    type="text"
                    role="combobox"
                    aria-expanded={countryOpen}
                    aria-controls="ap-country-list"
                    autoComplete="off"
                    value={countryOpen ? countryQuery : country}
                    onFocus={() => {
                      setPicker("country");
                      setCountryQuery("");
                    }}
                    onChange={(e) => {
                      setPicker("country");
                      setCountryQuery(e.target.value);
                    }}
                    className={`${input} pr-7`}
                  />
                  <Chevron open={countryOpen} />
                  {countryOpen && (
                    <div id="ap-country-list" className={`${panel} max-h-[260px] overflow-y-auto`}>
                      {countryMatches.map((c) => (
                        <button
                          key={`${c.name}-${c.code}`}
                          type="button"
                          onClick={() => {
                            setCountry(c.name);
                            setPicker(null);
                            setCountryQuery("");
                            clearError("country");
                          }}
                          className={rowClass(country === c.name)}
                        >
                          <span className="shrink-0">{c.flag}</span>
                          <span className="flex-1 text-left">{c.name}</span>
                        </button>
                      ))}
                      {countryMatches.length === 0 && (
                        <p className="px-3 py-3 text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
                          No match
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </TextField>
              <TextField id="ap-email" title="Email" error={errors.email}>
                <input
                  id="ap-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError("email");
                  }}
                  className={input}
                />
              </TextField>
              <TextField id="ap-mobile" title="Mobile number" error={errors.mobile}>
                <div className="flex items-end gap-4">
                  <div className="relative shrink-0 w-[92px]" data-picker>
                    <Trigger
                      display={dial.code}
                      filled
                      open={picker === "dial"}
                      onClick={toggle("dial")}
                    />
                    {picker === "dial" && (
                      <div className="absolute left-0 z-40 mt-2 w-[280px] bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[2px]">
                        <div className="p-2 border-b border-[var(--color-border)]">
                          <input
                            type="text"
                            placeholder="Search country"
                            aria-label="Search country"
                            value={dialQuery}
                            onChange={(e) => setDialQuery(e.target.value)}
                            className={searchInput}
                          />
                        </div>
                        <div className="max-h-[220px] overflow-y-auto">
                          {dialMatches.map((c) => (
                            <button
                              key={`${c.name}-${c.code}`}
                              type="button"
                              onClick={() => {
                                setDial({ flag: c.flag, code: c.code });
                                setPicker(null);
                                setDialQuery("");
                              }}
                              className={rowClass(dial.code === c.code && dial.flag === c.flag)}
                            >
                              <span className="shrink-0">{c.flag}</span>
                              <span className="flex-1 text-left">{c.name}</span>
                              <span className="shrink-0 text-[var(--color-text-muted)]">{c.code}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <input
                    id="ap-mobile"
                    type="tel"
                    autoComplete="tel"
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value);
                      clearError("mobile");
                    }}
                    className={input}
                  />
                </div>
              </TextField>
            </div>
            <div className="flex justify-end mt-16 lg:mt-20">
              <button type="submit" className={primaryButton}>
                Continue
              </button>
            </div>
          </fieldset>
        )}

        {step === 2 && (
          <fieldset>
            <h2 className="font-editorial font-normal text-[22px] lg:text-[26px] leading-[1.25] tracking-[-0.012em] text-[var(--color-text-primary)]">
              How you travel
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-11 mt-10 lg:mt-14">
              <MultiPicker
                title="Favourite destinations"
                open={picker === "destinations"}
                onToggle={toggle("destinations")}
                error={errors.destinations}
                options={APPLY_DESTINATIONS}
                value={destinations}
                onChange={(next) => {
                  setDestinations(next);
                  clearError("destinations");
                }}
              />
              <MultiPicker
                title="Favourite hotels"
                open={picker === "hotels"}
                onToggle={toggle("hotels")}
                error={errors.hotels}
                options={APPLY_HOTELS}
                value={hotels}
                onChange={(next) => {
                  setHotels(next);
                  clearError("hotels");
                }}
              />
              <MultiPicker
                title="Hobbies and interests"
                open={picker === "hobbies"}
                onToggle={toggle("hobbies")}
                error={errors.hobbies}
                options={APPLY_HOBBIES}
                value={hobbies}
                onChange={(next) => {
                  setHobbies(next);
                  clearError("hobbies");
                }}
              />
              <SinglePicker
                title="Trips per year"
                open={picker === "trips"}
                onToggle={toggle("trips")}
                error={errors.trips}
                options={APPLY_TRIPS}
                value={trips}
                onSelect={(option) => {
                  setTrips(option);
                  setPicker(null);
                  clearError("trips");
                }}
              />
            </div>
            <div className="flex items-center justify-between gap-4 mt-16 lg:mt-20">
              <button type="button" onClick={() => goToStep(1)} className={backButton}>
                Back
              </button>
              <button type="submit" className={primaryButton}>
                Continue
              </button>
            </div>
          </fieldset>
        )}

        {step === 3 && (
          <fieldset>
            <h2 className="font-editorial font-normal text-[22px] lg:text-[26px] leading-[1.25] tracking-[-0.012em] text-[var(--color-text-primary)]">
              Your application
            </h2>
            <div className="flex flex-col gap-11 mt-10 lg:mt-14">
              <TextField
                id="ap-notes"
                title="What are you looking for in a concierge membership?"
                error={errors.notes}
              >
                <textarea
                  id="ap-notes"
                  rows={4}
                  placeholder="Tell us what you would like EVEN to manage for you."
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    clearError("notes");
                  }}
                  className={`${input} resize-none block`}
                />
              </TextField>
            </div>
            <div className="relative flex flex-col gap-5 mt-10 lg:mt-14">
              <label htmlFor="ap-consent" className="flex items-start gap-4 cursor-pointer">
                <span className="relative mt-0.5 shrink-0 w-[18px] h-[18px]">
                  <input
                    id="ap-consent"
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      clearError("consent");
                    }}
                    className="peer absolute inset-0 w-full h-full appearance-none rounded-[2px] border border-[var(--color-border-strong)] bg-transparent checked:bg-[var(--color-action-primary)] checked:border-[var(--color-action-primary)] cursor-pointer transition-colors duration-200"
                  />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--color-action-primary-text)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                    className="pointer-events-none absolute inset-0 w-full h-full p-[3px] opacity-0 peer-checked:opacity-100 transition-opacity duration-150"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </span>
                <span className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
                  I agree to the EVEN{" "}
                  <Link href="/terms" className="text-[var(--color-text-primary)] underline underline-offset-[3px]">
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="text-[var(--color-text-primary)] underline underline-offset-[3px]">
                    Privacy Policy
                  </Link>
                  , including communications regarding my application and membership.
                </span>
              </label>
              {errors.consent && (
                <p
                  role="alert"
                  className={`absolute left-0 top-full mt-4 ${eyebrow} leading-[1.6] text-[var(--color-error)]`}
                >
                  {errors.consent}
                </p>
              )}
            </div>
            <div className="flex items-center justify-between gap-4 mt-16 lg:mt-20">
              <button type="button" onClick={() => goToStep(2)} className={backButton}>
                Back
              </button>
              <button type="submit" disabled={submitting} className={primaryButton}>
                {submitting ? "Sending…" : "Submit Application"}
              </button>
            </div>
            {sendError && (
              <p role="alert" className="text-[14px] leading-[1.7] text-[var(--color-error)] mt-7 text-right">
                {sendError}
              </p>
            )}
            <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-7 text-right">
              We reply to every application.
            </p>
          </fieldset>
        )}
      </form>
      <div className="h-16 lg:h-24" />
    </div>
  );
}
