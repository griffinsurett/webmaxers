// src/components/FreeAudit/FreeAuditDialog.tsx
/**
 * Free Audit Dialog — the popup form for requesting a service's free audit.
 *
 * Opened by any link to `#free-audit` on the page (the buttons stay plain
 * links, so every existing CTA component can open it with no extra props),
 * or by landing on the page with that hash. Copy and fields arrive as props
 * from FreeAudit.astro; this component only owns the open state.
 *
 * The form posts natively to Formspree (works whether or not the form has
 * reCAPTCHA, which refuses AJAX), so Formspree handles the round trip and returns to the page
 * at `#free-audit-sent`, which reopens the popup on the "sent" message (with
 * the booking button when the audit offers one).
 */
import { useEffect, useId, useState } from "react";
import Modal from "@/components/Modal";
import FormWrapper from "@/components/Form/FormWrapper";
import Button from "@/components/Button/Button";
import type { FieldConfig } from "@/components/Form/fields";

export const FREE_AUDIT_HASH = "#free-audit";
const SENT_HASH = "#free-audit-sent";

interface Props {
  /** The audit's name, sent with the request (e.g. "Free website review"). */
  audit: string;
  title: string;
  description: string;
  fields: FieldConfig[];
  formspreeEndpoint?: string;
  /** Shown after the request is sent. */
  sent: { title: string; text: string; booking?: { text: string; link: string } };
}

export default function FreeAuditDialog({ audit, title, description, fields, formspreeEndpoint, sent }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const descriptionId = useId();

  useEffect(() => {
    // Drop the hash so a reload or Formspree's return trip doesn't reopen it.
    const open = (asSent = false) => {
      if (window.location.hash === FREE_AUDIT_HASH || window.location.hash === SENT_HASH) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      setIsSent(asSent);
      setIsOpen(true);
    };

    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.(`a[href="${FREE_AUDIT_HASH}"]`);
      if (!link) return;
      event.preventDefault();
      open();
    };

    if (window.location.hash === SENT_HASH) open(true);
    else if (window.location.hash === FREE_AUDIT_HASH) open();
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      ariaLabel={isSent ? sent.title : title}
      ariaDescribedBy={descriptionId}
      overlayClass="bg-black/60 backdrop-blur-[3px]"
      // Pages pin sections with position: sticky, which only holds while the
      // page can scroll; locking scroll would shift the page behind the popup.
      allowScroll
      className="w-full max-w-2xl mx-4"
      closeButtonClass="absolute top-4 right-4 z-10 text-heading/60 hover:text-heading transition-colors"
    >
      <div className="max-h-[90svh] overflow-y-auto rounded-[1.25rem] border border-heading/12 bg-bg p-7 pr-12 shadow-[0_24px_60px_rgba(0,0,0,0.55)] md:p-10 md:pr-14">
        {isSent ? (
          <>
            <h2 className="m-0 text-3xl md:text-4xl font-light tracking-tight leading-tight text-heading">{sent.title}</h2>
            <p id={descriptionId} className="mt-4 mb-0 text-base md:text-lg leading-relaxed text-text/80">
              {sent.text}
            </p>
            {sent.booking && (
              <Button
                href={sent.booking.link}
                variant="primary"
                size="lg"
                rightIcon="lu:arrow-up-right"
                className="mt-8"
                target="_blank"
                rel="noopener noreferrer"
              >
                {sent.booking.text}
              </Button>
            )}
          </>
        ) : (
          <>
            <h2 className="m-0 text-3xl md:text-4xl font-light tracking-tight leading-tight text-heading">{title}</h2>
            <p id={descriptionId} className="mt-4 mb-8 text-base md:text-lg leading-relaxed text-text/80">
              {description}
            </p>
            <FormWrapper
              useNativeFormSubmission
              fields={fields}
              fieldsClassName="grid gap-4 md:grid-cols-2"
              formspreeEndpoint={formspreeEndpoint}
              formspreeFormName="Free Audit Request"
              nextUrl={SENT_HASH}
              className="group flex flex-col relative"
              submitButton={{
                text: "Request my free audit",
                className: "w-full md:w-auto",
                disabled: !formspreeEndpoint,
              }}
            >
              <input type="hidden" name="audit" value={audit} />
            </FormWrapper>
          </>
        )}
      </div>
    </Modal>
  );
}
