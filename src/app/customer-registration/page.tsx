"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { StudioDatePicker } from "@/components/StudioDatePicker";
import { StudioSelect } from "@/components/StudioSelect";
import { StudioShell } from "@/components/StudioShell";

export default function CustomerRegistrationPage() {
  const [name, setName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [location, setLocation] = useState("");
  const [style, setStyle] = useState("");
  const [firstVisit, setFirstVisit] = useState("");

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    setFirstVisit(`${y}-${m}-${d}`);
  }, []);
  const [snippet, setSnippet] = useState("");
  const [notes, setNotes] = useState("");
  const [amount, setAmount] = useState("");
  const [consent, setConsent] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [savedCode, setSavedCode] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSavedCode("");
    if (phoneDigits.trim().length !== 10) {
      const msg = "Please enter a valid 10-digit WhatsApp number.";
      setError(msg);
      toast.error("Invalid Number", { description: msg });
      return;
    }
    setSubmitting(true);

    try {
      const submittedName = name.trim();
      const fullPhone = `+91 ${phoneDigits.trim()}`.trim();
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: submittedName,
          phone: fullPhone,
          email,
          dob,
          gender,
          location,
          style,
          firstVisit,
          snippet,
          notes,
          amount,
          consent,
        }),
      });
      const data = (await res.json()) as {
        customer?: { code: string };
        error?: string;
      };
      if (!res.ok) {
        const rawMsg = data.error || "Failed to save customer.";
        const msg = rawMsg.includes("SSL") || rawMsg.includes("MongoDB")
          ? "Database is not connected. Please check MongoDB Atlas Network Access."
          : rawMsg;
        setError(msg);
        toast.error("Registration Failed", { description: msg });
      } else {
        const code = data.customer?.code || "Saved";
        setSavedCode(code);
        toast.success("Customer Added!", {
          description: `${submittedName} saved to MongoDB (${code}).`,
        });
        setName("");
        setPhoneDigits("");
        setEmail("");
        setDob("");
        setLocation("");
        setStyle("");
        setAmount("");
        setSnippet("");
        setNotes("");
      }
    } catch {
      const msg = "Network error while saving customer.";
      setError(msg);
      toast.error("Network Error", { description: msg });
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setName("");
    setPhoneDigits("");
    setEmail("");
    setDob("");
    setGender("");
    setLocation("");
    setStyle("");
    setFirstVisit("2026-12-03");
    setSnippet("");
    setNotes("");
    setConsent(true);
    setSavedCode("");
    setError("");
  }

  return (
    <StudioShell>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-surface border-b border-outline px-gutter-md lg:px-gutter-lg py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md min-h-[72px]">
          <div>
            <p className="font-label text-label-sm uppercase text-on-surface-variant">
              IMPRESSIVE TATTOO STUDIOZ / CUSTOMER REGISTRATION
            </p>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Register New Customer
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/customer-management"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-surface hover:bg-surface-container-high text-on-surface border border-outline rounded-md transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                group
              </span>
              <span className="font-label text-label-lg">View Directory</span>
            </Link>
            <Link
              href="/whatsapp-campaigns"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-end hover:opacity-95 text-on-primary rounded-md transition-opacity duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                campaign
              </span>
              <span className="font-label text-label-lg">
                Launch WhatsApp Blast
              </span>
            </Link>
          </div>
        </header>

        <div className="flex-1 p-gutter-md lg:p-gutter-lg flex flex-col w-full">
          <form
            onSubmit={handleSubmit}
            onReset={handleReset}
            className="anim-scale-pop w-full bg-surface border border-outline rounded-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] overflow-visible"
          >
            {/* Card Header */}
            <div className="px-gutter-lg py-5 border-b border-outline flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-surface rounded-t-lg">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Client Intake &amp; Tattoo Profile
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  All fields marked with * are required. Duplicate WhatsApp
                  numbers are automatically blocked in MongoDB.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container border border-outline font-mono text-mono-md shrink-0">
                {savedCode ? `Saved: ${savedCode}` : "Auto-ID on Save"}
              </span>
            </div>

            <div className="p-gutter-lg flex flex-col gap-gutter-lg">
              {error && (
                <div className="p-3.5 rounded-md bg-warning-soft border border-outline text-warning-text font-label text-label-sm">
                  {error}
                </div>
              )}

              {/* 2-Column Input Grid */}
              <div className="anim-slide-right anim-delay-1 grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-on-surface">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface placeholder:text-outline-variant focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-on-surface">
                    WhatsApp Number *
                  </span>
                  <div className="flex gap-2">
                    <span className="px-3.5 py-2.5 bg-surface-container-high border border-outline rounded-md font-mono text-mono-md text-on-surface flex items-center shrink-0">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      inputMode="numeric"
                      value={phoneDigits}
                      inputMode="numeric"
                      maxLength={10}
                      pattern="\d{10}"
                      onChange={(e) =>
                        setPhoneDigits(e.target.value.replace(/\D/g, "").slice(0, 10))
                      }
                      placeholder="Enter 10-digit WhatsApp number"
                      className="flex-1 min-w-0 px-3.5 py-2.5 bg-surface-container border border-outline rounded-md font-mono text-mono-md text-on-surface placeholder:text-outline-variant focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </div>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-on-surface">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address"
                    className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface placeholder:text-outline-variant focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-on-surface">
                    Date of Birth
                  </span>
                  <StudioDatePicker
                    value={dob}
                    onChange={setDob}
                    placeholder="Select date of birth"
                    ariaLabel="Date of Birth"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-on-surface">
                    Gender
                  </span>
                  <StudioSelect
                    value={gender}
                    onChange={setGender}
                    ariaLabel="Gender"
                    options={[
                      { value: "", label: "Prefer not to say" },
                      { value: "Female", label: "Female" },
                      { value: "Male", label: "Male" },
                      { value: "Non-binary", label: "Non-binary" },
                    ]}
                  />
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-on-surface">
                    Customer Location / Neighborhood *
                  </span>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Enter customer location or city"
                    className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface placeholder:text-outline-variant focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-on-surface">
                    Tattoo Style Interested In *
                  </span>
                  <input
                    type="text"
                    required
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    placeholder="Enter tattoo style (e.g. Fine Line, Realism)"
                    className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface placeholder:text-outline-variant focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-on-surface">
                    First Visit Date *
                  </span>
                  <StudioDatePicker
                    value={firstVisit}
                    onChange={setFirstVisit}
                    required
                    placeholder="Select first visit date"
                    ariaLabel="First Visit Date"
                  />
                </div>
              </div>

              {/* Full-Width Fields */}
              <div className="anim-slide-left anim-delay-2 flex flex-col gap-gutter-md">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-on-surface">
                      Amount (₹) *
                    </span>
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      pattern="\d+"
                      value={amount}
                      inputMode="numeric"
                      onChange={(e) =>
                        setAmount(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="Enter tattoo session amount"
                      className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface placeholder:text-outline-variant focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-on-surface">
                      Tattoo Design Preference &amp; Placement
                    </span>
                    <input
                      type="text"
                      value={snippet}
                      onChange={(e) => setSnippet(e.target.value)}
                      placeholder="Enter tattoo design preference and body placement"
                      className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface placeholder:text-outline-variant focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-on-surface">
                    Artist &amp; Studio Notes
                  </span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Enter artist notes, allergies, or session details"
                    className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface placeholder:text-outline-variant focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>
              </div>

              {/* Mandatory WhatsApp Consent Box */}
              <div className="anim-enter anim-delay-3 p-5 rounded-lg border-2 border-primary bg-primary-container flex items-start gap-3.5">
                <input
                  id="wa-consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  required
                  className="mt-1 rounded border-primary text-primary focus:ring-primary"
                />
                <label htmlFor="wa-consent" className="flex-1 cursor-pointer">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-label text-label-lg text-on-surface">
                      WhatsApp Marketing Consent
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-primary to-primary-end text-on-primary font-label text-label-sm uppercase">
                      Mandatory
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Client has explicitly opted in to receive flash drops,
                    studio offers, and 7-day healing check-ins via official
                    WhatsApp Business Cloud API. Client can reply STOP at any
                    time.
                  </p>
                </label>
              </div>

              {/* Form Footer */}
              <div className="pt-4 border-t border-outline flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                {savedCode ? (
                  <span className="font-body text-body-md text-success-text">
                    Customer saved to MongoDB as {savedCode}.
                  </span>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-3 sm:ml-auto">
                  <button
                    type="reset"
                    className="px-4 py-2.5 bg-surface hover:bg-surface-container-high text-on-surface border border-outline rounded-md font-label text-label-lg"
                  >
                    Reset Form
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-primary-end hover:opacity-95 disabled:opacity-60 text-on-primary rounded-md font-label text-label-lg transition-opacity duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      check_circle
                    </span>
                    <span>
                      {submitting ? "Saving..." : "Register Customer"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </StudioShell>
  );
}
