"use client";

import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { buildMailtoHref } from "@/lib/urls";

type ActiveFormMode = "demo" | "mailto" | "external";

export function InquiryForm({
  mode,
  purpose,
  businessName,
  recipient,
  subject,
  externalUrl,
  externalLabel = "Continue to the external form",
  messageLabel = "How can we help?",
  submitLabel,
}: {
  mode: ActiveFormMode;
  purpose: string;
  businessName: string;
  recipient?: string;
  subject?: string;
  externalUrl?: string;
  externalLabel?: string;
  messageLabel?: string;
  submitLabel?: string;
}) {
  const [submitted, setSubmitted] = useState(false);
  const success = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const noticeId = useId();

  useEffect(() => {
    if (submitted) success.current?.focus();
  }, [submitted]);

  if (mode === "external") {
    if (!externalUrl) return null;
    return (
      <div className="inquiry-form inquiry-form--external">
        <p id={noticeId} className="inquiry-form__notice">
          This link opens the business&apos;s configured external system. No
          information is entered or stored on this demo.
        </p>
        <a
          className="restaurant-button restaurant-button--accent"
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-describedby={noticeId}
        >
          {externalLabel}
          <ExternalLink aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const currentForm = event.currentTarget;
    if (!currentForm.reportValidity()) return;

    const data = new FormData(currentForm);
    if (mode === "mailto") {
      if (!recipient) return;
      window.location.href = buildMailtoHref(
        recipient,
        subject || `${purpose} inquiry`,
        {
          Name: String(data.get("name")),
          Email: String(data.get("email")),
          Phone: String(data.get("phone") || "Not provided"),
          Message: String(data.get("message")),
        },
      );
      return;
    }

    currentForm.reset();
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div
        ref={success}
        className="inquiry-success"
        role="status"
        tabIndex={-1}
      >
        <span>
          <Check aria-hidden="true" />
        </span>
        <div>
          <h3>Demo request prepared</h3>
          <p>
            This preview did not send or store information. A published site
            can connect this form to {businessName}&apos;s approved contact
            method.
          </p>
          <button
            className="restaurant-text-link inquiry-success__reset"
            type="button"
            onClick={() => {
              setSubmitted(false);
              requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
            }}
          >
            Start over
          </button>
        </div>
      </div>
    );
  }

  const unavailable = mode === "mailto" && !recipient;
  return (
    <form ref={form} className="inquiry-form" onSubmit={submit}>
      <p id={noticeId} className="inquiry-form__notice">
        {mode === "demo"
          ? "Demonstration only — submitting will not send or store information."
          : unavailable
            ? "Email inquiries are unavailable until a recipient is configured."
            : "Submitting opens your email application with a prepared message. Nothing is stored on this demo."}
      </p>
      <div className="inquiry-form__row">
        <label>
          Name
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
      </div>
      <label>
        Phone <span>(optional)</span>
        <input name="phone" type="tel" autoComplete="tel" />
      </label>
      <label>
        {messageLabel}
        <textarea name="message" rows={4} minLength={10} required />
      </label>
      <button
        className="restaurant-button restaurant-button--accent"
        type="submit"
        aria-describedby={noticeId}
        disabled={unavailable}
      >
        {submitLabel ||
          (mode === "mailto" ? `Email ${businessName}` : `Preview ${purpose}`)}
        <ArrowRight aria-hidden="true" />
      </button>
    </form>
  );
}
