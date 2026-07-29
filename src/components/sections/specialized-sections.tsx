import { ActionLink } from "@/components/business/action-link";
import type { BusinessSectionProps } from "@/components/business/section-types";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { BeforeAfterViewer } from "@/components/sections/gallery-controls";
import {
  heading,
  sectionClass,
  SectionHeader,
} from "@/components/sections/shared-sections";

export function BeforeAfterSection({ business }: BusinessSectionProps) {
  const comparisons = business.common.beforeAfter;
  if (!comparisons?.length) return null;
  return (
    <section
      className={sectionClass(business, "before-after", true)}
      id="before-after"
      aria-labelledby="before-after-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="See the difference"
          title={heading(business, "before-after", "Before and after")}
          text="Sample comparison media demonstrates the interaction. Approved project imagery is required before publication."
          id="before-after-title"
        />
        <div className="before-after-grid">
          {comparisons.map((comparison, index) => (
            <BeforeAfterViewer
              key={`${comparison.before.alt}-${comparison.after.alt}-${index}`}
              before={comparison.before}
              after={comparison.after}
              label={
                comparison.caption ||
                `Before and after comparison ${index + 1}`
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function EventsSection({
  business,
  resolveAction,
}: BusinessSectionProps) {
  if (!("restaurant" in business) || !business.restaurant) return null;
  const events = [
    ["Catering", business.restaurant.catering],
    ["Private events", business.restaurant.privateEvents],
    ["Reservations", business.restaurant.reservations],
  ] as const;
  const visible = events.filter(([, content]) => Boolean(content));
  if (!visible.length) return null;
  return (
    <section
      className={sectionClass(business, "events")}
      id="events"
      aria-labelledby="events-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="Gather well"
          title={heading(business, "events", "Plan a gathering")}
          id="events-title"
        />
        <div className="business-card-grid">
          {visible.map(([label, content]) => (
            <article className="business-card" key={label}>
              <p className="restaurant-eyebrow">
                {content?.eyebrow || label}
              </p>
              <h3>{content?.heading}</h3>
              <p>{content?.text}</p>
              <ActionLink action={resolveAction(content?.action)} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const BOOKING_PURPOSES = new Set([
  "book-appointment",
  "reservation-inquiry",
  "private-event-inquiry",
]);

function purposeLabel(purpose: string) {
  return purpose
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function FormSection({
  business,
  section,
}: BusinessSectionProps & { section: "booking" | "inquiry" }) {
  const form = business.form;
  if (!form || form.mode === "hidden") return null;
  const booking = BOOKING_PURPOSES.has(form.purpose);
  if ((section === "booking") !== booking) return null;
  const label = purposeLabel(form.purpose);
  return (
    <section
      className={sectionClass(business, section, true)}
      id={section}
      aria-labelledby={`${section}-title`}
    >
      <div className="restaurant-container event-layout">
        <div>
          <p className="restaurant-eyebrow">
            {section === "booking" ? "Plan your visit" : "Start a conversation"}
          </p>
          <h2 className="restaurant-heading" id={`${section}-title`}>
            {heading(
              business,
              section,
              form.heading || `${label} with ${business.shortName}`,
            )}
          </h2>
          <p className="restaurant-lede">
            {form.description ||
              "Use this concept form to preview a clear, low-friction next step."}
          </p>
        </div>
        <InquiryForm
          mode={form.mode}
          purpose={label.toLowerCase()}
          businessName={business.shortName}
          recipient={
            form.mode === "mailto" ? form.recipientEmail : undefined
          }
          subject={form.mode === "mailto" ? form.subject : undefined}
          externalUrl={form.mode === "external" ? form.url : undefined}
          externalLabel={form.mode === "external" ? form.label : undefined}
          submitLabel={form.submitLabel}
          messageLabel={
            form.purpose === "product-inquiry"
              ? business.businessType === "formalwear"
                ? "What product or fitting are you interested in?"
                : "What product category are you looking for?"
              : form.purpose.includes("quote") ||
                  form.purpose.includes("estimate")
                ? "Tell us about the work"
                : "How can we help?"
          }
        />
      </div>
    </section>
  );
}

export function BookingSection(props: BusinessSectionProps) {
  return <FormSection {...props} section="booking" />;
}

export function InquirySection(props: BusinessSectionProps) {
  return <FormSection {...props} section="inquiry" />;
}
