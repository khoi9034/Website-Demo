import {
  BadgeCheck,
  CheckCircle2,
  HeartHandshake,
  Languages,
  Leaf,
  MapPin,
  Sparkles,
  Star,
  Users,
  Wrench,
} from "lucide-react";
import {
  ActionIcon,
  ActionLink,
} from "@/components/business/action-link";
import type { BusinessSectionProps } from "@/components/business/section-types";
import {
  actionLinkProps,
  type ActionResolver,
  type PublicAction,
} from "@/components/business/public-types";
import { GalleryViewer } from "@/components/sections/gallery-controls";
import { DemoImage } from "@/components/ui/demo-image";
import { TodayHours } from "@/components/ui/today-hours";
import type { BusinessConfig, SectionId } from "@/lib/business-schema";
import { formatBusinessHours } from "@/lib/hours";

const ICONS = {
  leaf: Leaf,
  gathering: Users,
  sparkle: Sparkles,
  service: HeartHandshake,
  star: Star,
  verified: BadgeCheck,
  repair: Wrench,
} as const;

const SERVICE_MODE_LABELS = {
  storefront: "Storefront",
  mobile: "Mobile service",
  "on-site": "On-site service",
  remote: "Remote service",
  "appointment-only": "Appointment only",
} as const;

const WALK_IN_LABELS = {
  accepted: "Accepted",
  limited: "Limited availability",
  unavailable: "Unavailable",
} as const;

export function sectionClass(
  business: BusinessConfig,
  id: SectionId,
  surface = false,
) {
  const variant = business.sections?.variants?.[id];
  return [
    "restaurant-section",
    "business-section",
    surface || variant === "surface" ? "restaurant-section--surface" : "",
    variant === "contrast" ? "restaurant-section--dark" : "",
    variant ? `business-section--${variant}` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function heading(
  business: BusinessConfig,
  id: SectionId,
  fallback: string,
) {
  return business.sections?.headings?.[id] || fallback;
}

export function SectionHeader({
  eyebrow,
  title,
  text,
  id,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  id: string;
}) {
  return (
    <div className="restaurant-section-header">
      <div>
        {eyebrow && <p className="restaurant-eyebrow">{eyebrow}</p>}
        <h2 className="restaurant-heading" id={id}>
          {title}
        </h2>
      </div>
      {text && <p className="restaurant-lede">{text}</p>}
    </div>
  );
}

function heroFacts(business: BusinessConfig) {
  const facts: { label: string; value: string }[] = [];
  if ("restaurant" in business && business.restaurant) {
    facts.push({ label: "Cuisine", value: business.restaurant.cuisine });
    if (business.restaurant.priceRange)
      facts.push({
        label: "Experience",
        value: business.restaurant.priceRange,
      });
  }
  if ("services" in business && business.services) {
    facts.push({
      label: "Services",
      value: `${business.services.categories.length} categories`,
    });
  }
  if ("retail" in business && business.retail) {
    facts.push({
      label: "Shop",
      value: `${business.retail.categories.length} collections`,
    });
  }
  if ("professional" in business && business.professional) {
    facts.push({
      label: "Expertise",
      value: `${business.professional.services.length} services`,
    });
  }
  if ("fitness" in business && business.fitness) {
    facts.push({
      label: "Programs",
      value: `${business.fitness.programs.length} options`,
    });
  }
  if (business.contact.address?.city)
    facts.push({ label: "Serving", value: business.contact.address.city });
  const establishedYear =
    typeof business.establishedYear === "number"
      ? business.fictional
        ? business.establishedYear
        : undefined
      : business.establishedYear?.verified
        ? business.establishedYear.value
        : undefined;
  if (establishedYear)
    facts.push({
      label: "Established",
      value: String(establishedYear),
    });
  return facts.slice(0, 3);
}

export function Hero({
  business,
  resolveAction,
}: {
  business: BusinessConfig;
  resolveAction: ActionResolver;
}) {
  const primary = resolveAction(business.hero.primaryAction);
  const secondary = resolveAction(business.hero.secondaryAction);
  const facts = heroFacts(business);

  return (
    <section className="restaurant-hero business-hero" aria-labelledby="hero-title">
      <div className="restaurant-hero__media">
        <DemoImage
          src={business.hero.image}
          alt={
            business.hero.imageAlt ||
            `Sample visual direction for ${business.name}`
          }
          priority
        />
      </div>
      <div className="restaurant-hero__inner">
        <div className="restaurant-hero__copy">
          {(business.hero.badge || business.hero.eyebrow) && (
            <p className="restaurant-hero__eyebrow">
              {business.hero.badge || business.hero.eyebrow}
            </p>
          )}
          <h1 id="hero-title">{business.hero.heading}</h1>
          {business.hero.text && (
            <p className="restaurant-hero__text">{business.hero.text}</p>
          )}
          {(business.hero.trustNote ||
            business.hero.availabilityNote ||
            business.hero.promotion) && (
            <div className="hero-notes">
              {[
                business.hero.trustNote,
                business.hero.availabilityNote,
                business.hero.promotion,
              ]
                .filter(Boolean)
                .map((note) => (
                  <span key={note}>{note}</span>
                ))}
            </div>
          )}
          {(primary || secondary) && (
            <div className="restaurant-hero__actions">
              <ActionLink action={primary} />
              <ActionLink action={secondary} />
            </div>
          )}
        </div>
        {facts.length > 0 && (
          <div
            className="restaurant-hero__aside"
            aria-label={`${business.name} details`}
          >
            {facts.map((fact) => (
              <div className="restaurant-hero__fact" key={fact.label}>
                <span>{fact.label}</span>
                <strong>{fact.value}</strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function quickActionDetail(
  action: PublicAction,
  business: BusinessConfig,
) {
  if (action.kind === "call")
    return business.contact.displayPhone || "Call the business";
  if (action.kind === "directions")
    return business.contact.address
      ? `${business.contact.address.city}, ${business.contact.address.state}`
      : "Open map directions";
  if (action.kind === "book") return "Public booking page";
  if (action.href === "#hours") return "Published hours at a glance";
  if (action.href === "#location")
    return business.businessType === "food-truck"
      ? "Confirm today’s stop"
      : "Address and visit details";
  if (action.href === "#menu") return "Representative menu preview";
  if (action.href === "#services") return "Representative service overview";
  if (action.href === "#products") return "Representative category preview";
  if (action.href === "#projects") return "Representative project gallery";
  if (action.href === "#inquiry" || action.href === "#booking")
    return "Preview the no-send request";
  return "Helpful next step";
}

export function QuickActions({
  business,
  actions,
  sectionIds,
}: {
  business: BusinessConfig;
  actions: readonly PublicAction[];
  sectionIds: readonly SectionId[];
}) {
  const catalogSection = (
    ["menu", "services", "products", "projects"] as const
  ).find((section) => sectionIds.includes(section));
  const catalogAction: PublicAction | undefined = catalogSection
    ? {
        id: `quick-${catalogSection}`,
        kind: "section",
        label:
          catalogSection === "menu"
            ? "Browse Menu"
            : catalogSection === "services"
              ? "View Services"
              : catalogSection === "products"
                ? "Browse Categories"
                : "View Sample Work",
        href: `#${catalogSection}`,
        icon: "arrow-right",
        treatment: "secondary",
        desktop: true,
        mobile: true,
        external: false,
      }
    : undefined;
  const supplemental: PublicAction | undefined = sectionIds.includes("hours")
    ? {
        id: "quick-hours",
        kind: "section",
        label: "See Hours",
        href: "#hours",
        icon: "calendar-days",
        treatment: "secondary",
        desktop: true,
        mobile: true,
        external: false,
      }
    : sectionIds.includes("location")
      ? {
          id: "quick-location",
          kind: "section",
          label:
            business.businessType === "food-truck"
              ? "Today’s Location"
              : "Visit Details",
          href: "#location",
          icon: "map-pin",
          treatment: "secondary",
          desktop: true,
          mobile: true,
          external: false,
        }
      : undefined;
  const selected = [
    actions.find((action) => action.id === business.hero.primaryAction),
    actions.find((action) => action.kind === "call"),
    actions.find((action) => action.kind === "directions"),
    catalogAction,
    supplemental,
  ]
    .filter((action): action is PublicAction => Boolean(action))
    .filter(
      (action, index, items) =>
        items.findIndex((item) => item.href === action.href) === index,
    )
    .slice(0, 4);
  if (!selected.length) return null;

  return (
    <nav className="quick-actions" aria-label="Customer quick actions">
      <div className="restaurant-container quick-actions__inner">
        <div className="quick-actions__intro">
          <p>Easy actions</p>
          <strong>Plan the next step in one tap.</strong>
        </div>
        <div className="quick-actions__grid">
          {selected.map((action, index) => (
            <a
              className="quick-action"
              data-primary={index === 0 ? "true" : undefined}
              href={action.href}
              aria-label={action.ariaLabel || action.label}
              key={action.id}
              {...actionLinkProps(action)}
            >
              <span className="quick-action__icon">
                <ActionIcon kind={action.kind} icon={action.icon} />
              </span>
              <span>
                <strong>{action.label}</strong>
                <small>{quickActionDetail(action, business)}</small>
              </span>
              {action.external && (
                <span className="sr-only">(opens in a new tab)</span>
              )}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

export function StorySection({ business }: BusinessSectionProps) {
  const story = business.common.story;
  if (!story) return null;
  return (
    <section
      className={sectionClass(business, "story", true)}
      id="story"
      aria-labelledby="story-title"
    >
      <div className="restaurant-container story-layout">
        <div className="story-copy">
          <p className="restaurant-eyebrow">{story.eyebrow || "Our story"}</p>
          <h2
            className="restaurant-heading restaurant-heading--small"
            id="story-title"
          >
            {heading(business, "story", story.heading)}
          </h2>
          {story.text.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <DemoImage
          className="story-image"
          src={story.image}
          alt={story.imageAlt || `Sample story visual for ${business.name}`}
          sizes="(max-width: 700px) 100vw, 48vw"
        />
      </div>
    </section>
  );
}

function Highlights({
  business,
  items,
  id,
  eyebrow,
  fallbackHeading,
}: {
  business: BusinessConfig;
  items: readonly { icon?: string; title: string; text: string }[];
  id: "why-us";
  eyebrow: string;
  fallbackHeading: string;
}) {
  return (
    <section
      className={sectionClass(business, id)}
      id={id}
      aria-labelledby={`${id}-title`}
    >
      <div className="restaurant-container">
        <p className="restaurant-eyebrow">{eyebrow}</p>
        <h2
          className="restaurant-heading restaurant-heading--small"
          id={`${id}-title`}
        >
          {heading(business, id, fallbackHeading)}
        </h2>
        <div className="highlight-grid">
          {items.map((item) => {
            const Icon =
              ICONS[item.icon as keyof typeof ICONS] || CheckCircle2;
            return (
              <article className="restaurant-highlight" key={item.title}>
                <Icon aria-hidden="true" />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function WhyUsSection({ business }: BusinessSectionProps) {
  const items = business.common.whyChooseUs || business.common.highlights;
  if (!items?.length) return null;
  return (
    <Highlights
      business={business}
      items={items}
      id="why-us"
      eyebrow="Why choose us"
      fallbackHeading="Care in every detail"
    />
  );
}

export function GallerySection({ business }: BusinessSectionProps) {
  const images = business.common.gallery;
  if (!images?.length) return null;
  return (
    <section
      className={sectionClass(business, "gallery", true)}
      id="gallery"
      aria-labelledby="gallery-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="A closer look"
          title={heading(business, "gallery", "Explore the experience")}
          text="Concept imagery establishes visual direction. Final media requires owner approval."
          id="gallery-title"
        />
        <GalleryViewer images={images} label={`${business.name} gallery`} />
      </div>
    </section>
  );
}

export function ProjectsSection({ business }: BusinessSectionProps) {
  const images = business.common.projects;
  if (!images?.length) return null;
  return (
    <section
      className={sectionClass(business, "projects")}
      id="projects"
      aria-labelledby="projects-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="Selected work"
          title={heading(business, "projects", "Project gallery")}
          text="Sample project visuals are clearly marked until approved work is supplied."
          id="projects-title"
        />
        <GalleryViewer images={images} label={`${business.name} projects`} />
      </div>
    </section>
  );
}

export function ProcessSection({ business }: BusinessSectionProps) {
  const steps = business.common.process;
  if (!steps?.length) return null;
  return (
    <section
      className={sectionClass(business, "process", true)}
      id="process"
      aria-labelledby="process-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="What to expect"
          title={heading(business, "process", "A clear, simple process")}
          id="process-title"
        />
        <ol className="process-list">
          {steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function TeamSection({ business }: BusinessSectionProps) {
  const team = business.common.team;
  if (!team?.length) return null;
  return (
    <section
      className={sectionClass(business, "team")}
      id="team"
      aria-labelledby="team-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="Meet the team"
          title={heading(business, "team", "People behind the work")}
          id="team-title"
        />
        <div className="team-grid">
          {team.map((member) => (
            <article className="business-card" key={`${member.name}-${member.role}`}>
              <DemoImage
                src={member.image}
                alt={member.imageAlt || `Sample portrait for ${member.name}`}
                sizes="(max-width: 700px) 100vw, 33vw"
                sampleLabel={member.sample ? "Fictional sample team" : "Sample imagery"}
              />
              <h3>{member.name}</h3>
              <p>{member.role}</p>
              {member.bio && <p>{member.bio}</p>}
              {member.specialties?.length && (
                <div className="business-card__meta">
                  {member.specialties.map((specialty) => (
                    <span key={specialty}>{specialty}</span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrustSection({ business }: BusinessSectionProps) {
  const claims = business.common.trust?.claims;
  const testimonials = business.common.trust?.testimonials;
  if (!claims?.length && !testimonials?.length) return null;
  return (
    <section
      className={sectionClass(business, "trust", true)}
      id="trust"
      aria-labelledby="trust-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="Verified details"
          title={heading(business, "trust", "Reasons to feel confident")}
          id="trust-title"
        />
        {claims?.length && (
          <div className="trust-strip">
            {claims.map((claim) => (
              <div key={claim.label}>
                <strong>{claim.label}</strong>
                {claim.detail && <span>{claim.detail}</span>}
              </div>
            ))}
          </div>
        )}
        {testimonials?.length && (
          <div className="testimonial-grid">
            {testimonials.map((testimonial) => (
              <figure className="testimonial" key={testimonial.quote}>
                <blockquote>“{testimonial.quote}”</blockquote>
                <figcaption>
                  <strong>{testimonial.author}</strong>
                  {testimonial.attribution && (
                    <span>{testimonial.attribution}</span>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function ServiceAreaSection({ business }: BusinessSectionProps) {
  const area = business.common.serviceArea;
  if (!area) return null;
  const locations = [...(area.cities || []), ...(area.zipCodes || [])];
  return (
    <section
      className={sectionClass(business, "service-area")}
      id="service-area"
      aria-labelledby="service-area-title"
    >
      <div className="restaurant-container story-layout">
        <div className="story-copy">
          <p className="restaurant-eyebrow">Where we work</p>
          <h2
            className="restaurant-heading restaurant-heading--small"
            id="service-area-title"
          >
            {heading(business, "service-area", area.heading)}
          </h2>
          <p>{area.text}</p>
          {area.travelRadius && <p className="story-note">{area.travelRadius}</p>}
          {locations.length > 0 && (
            <ul className="service-area-list">
              {locations.map((location) => (
                <li key={location}>{location}</li>
              ))}
            </ul>
          )}
        </div>
        <DemoImage
          className="story-image"
          src={area.mapImage}
          alt={area.mapImageAlt || `Sample service-area map for ${business.name}`}
          sizes="(max-width: 700px) 100vw, 48vw"
          sampleLabel="Sample service-area map"
        />
      </div>
    </section>
  );
}

export function FinancingSection({
  business,
  resolveAction,
}: BusinessSectionProps) {
  const content = business.common.financing;
  if (!content || (!business.fictional && content.verified !== true)) {
    return null;
  }
  return (
    <section
      className={sectionClass(business, "financing", true)}
      id="financing"
      aria-labelledby="financing-title"
    >
      <div className="restaurant-container event-layout event-layout--solo">
        <div>
          <p className="restaurant-eyebrow">{content.eyebrow || "Options"}</p>
          <h2 className="restaurant-heading" id="financing-title">
            {heading(business, "financing", content.heading)}
          </h2>
          <p className="restaurant-lede">{content.text}</p>
          <ActionLink action={resolveAction(content.action)} />
        </div>
      </div>
    </section>
  );
}

export function HoursSection({ business }: BusinessSectionProps) {
  if (!business.hours) return null;
  const days = business.hours.days.map((day) => ({
    day: day.day,
    hours: formatBusinessHours(day),
  }));
  return (
    <section
      className={sectionClass(business, "hours")}
      id="hours"
      aria-labelledby="hours-title"
    >
      <div className="restaurant-container">
        <p className="restaurant-eyebrow">Availability</p>
        <h2
          className="restaurant-heading restaurant-heading--small"
          id="hours-title"
        >
          {heading(business, "hours", "Hours")}
        </h2>
        {business.hours.showOpenStatus && (
          <TodayHours hours={business.hours} timeZone={business.timeZone} />
        )}
        <dl
          className="hours-list hours-list--availability"
          aria-label="Service availability"
        >
          <div className="hours-row">
            <dt>Service mode</dt>
            <dd>{SERVICE_MODE_LABELS[business.hours.serviceMode]}</dd>
          </div>
          {business.hours.walkIns && (
            <div className="hours-row">
              <dt>Walk-ins</dt>
              <dd>{WALK_IN_LABELS[business.hours.walkIns]}</dd>
            </div>
          )}
        </dl>
        <dl className="hours-list">
          {days.map(({ day, hours }) => (
            <div className="hours-row" key={day}>
              <dt>{day}</dt>
              <dd>{hours}</dd>
            </div>
          ))}
        </dl>
        {[
          business.hours.holidayNotice,
          business.hours.temporaryNotice,
          typeof business.hours.emergencyServiceNote === "string"
            ? business.fictional
              ? business.hours.emergencyServiceNote
              : undefined
            : business.hours.emergencyServiceNote?.verified
              ? business.hours.emergencyServiceNote.text
              : undefined,
        ]
          .filter(Boolean)
          .map((notice) => (
            <p className="hours-notice" key={notice}>
              {notice}
            </p>
          ))}
      </div>
    </section>
  );
}

export function LocationSection({
  business,
  actions,
}: BusinessSectionProps) {
  const address = business.contact.address;
  const directions = actions.find((action) => action.kind === "directions");
  const call = actions.find((action) => action.kind === "call");
  if (!address && !business.contact.parkingNote && !business.contact.accessibilityNote)
    return null;
  return (
    <section
      className={sectionClass(business, "location", true)}
      id="location"
      aria-labelledby="location-title"
    >
      <div className="restaurant-container location-grid">
        <div>
          <p className="restaurant-eyebrow">Plan your visit</p>
          <h2
            className="restaurant-heading restaurant-heading--small"
            id="location-title"
          >
            {heading(business, "location", address ? "Location" : "Visit details")}
          </h2>
          {business.description && <p className="restaurant-lede">{business.description}</p>}
        </div>
        <div className="location-card">
          <div className="location-card__pin" aria-hidden="true">
            <MapPin />
          </div>
          <h3 className="restaurant-heading restaurant-heading--small">
            {business.shortName}
          </h3>
          {address && (
            <address>
              {address.street}
              <br />
              {address.city}, {address.state} {address.zip}
            </address>
          )}
          {business.contact.displayPhone && (
            <a className="location-card__phone" href={call?.href}>
              {business.contact.displayPhone}
            </a>
          )}
          <div className="restaurant-hero__actions">
            <ActionLink action={directions} />
            <ActionLink action={call} />
          </div>
          {(business.contact.parkingNote ||
            business.contact.accessibilityNote) && (
            <div className="location-meta">
              {business.contact.parkingNote && (
                <div>
                  <span>Parking</span>
                  <p>{business.contact.parkingNote}</p>
                </div>
              )}
              {business.contact.accessibilityNote && (
                <div>
                  <span>Accessibility</span>
                  <p>{business.contact.accessibilityNote}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function FaqSection({ business }: BusinessSectionProps) {
  const faqs = business.common.faqs;
  if (!faqs?.length) return null;
  return (
    <section
      className={sectionClass(business, "faqs", true)}
      id="faqs"
      aria-labelledby="faqs-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="Good to know"
          title={heading(business, "faqs", "Frequently asked questions")}
          id="faqs-title"
        />
        <div className="faq-list">
          {faqs.map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCtaSection({
  business,
  resolveAction,
}: BusinessSectionProps) {
  const content = business.common.finalCta;
  if (!content) return null;
  const primary = resolveAction(content.primaryAction);
  const secondary = resolveAction(content.secondaryAction);
  if (!primary && !secondary) return null;
  return (
    <section
      className={`${sectionClass(business, "final-cta")} final-cta`}
      id="final-cta"
      aria-labelledby="final-cta-title"
    >
      <div className="final-cta__inner">
        <p className="restaurant-eyebrow">Take the next step</p>
        <h2 id="final-cta-title">
          {heading(business, "final-cta", content.heading)}
        </h2>
        <p>{content.text}</p>
        <div className="final-cta__actions">
          <ActionLink action={primary} />
          <ActionLink action={secondary} />
        </div>
      </div>
    </section>
  );
}

export function BusinessFooter({
  business,
  actions,
}: {
  business: BusinessConfig;
  actions: BusinessSectionProps["actions"];
}) {
  const address = business.contact.address;
  const directions = actions.find((action) => action.kind === "directions");
  const call = actions.find((action) => action.kind === "call");
  return (
    <footer className="restaurant-footer business-footer">
      <div className="restaurant-container">
        <div className="restaurant-footer__top">
          <div className="restaurant-footer__brand">{business.name}</div>
          <div className="restaurant-footer__column">
            <strong>{address ? "Visit" : "Service"}</strong>
            {address && (
              <span>
                {address.street}
                <br />
                {address.city}, {address.state} {address.zip}
              </span>
            )}
            <ActionLink action={directions} />
          </div>
          <div className="restaurant-footer__column">
            <strong>Contact</strong>
            {business.contact.displayPhone && call && (
              <a href={call.href}>{business.contact.displayPhone}</a>
            )}
            {business.contact.email && (
              <a href={`mailto:${business.contact.email}`}>
                {business.contact.email}
              </a>
            )}
            {business.contact.socialLinks?.map((social) => (
              <a
                href={social.url}
                key={`${social.platform}-${social.url}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {social.label}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ))}
            {business.footer.languages?.length && (
              <span className="restaurant-footer__language">
                <Languages aria-hidden="true" />
                {business.footer.languages.join(" · ")}
              </span>
            )}
          </div>
        </div>
        <div className="restaurant-footer__bottom">
          <p>
            <strong>Unofficial concept.</strong> {business.disclosure}
            {business.fictional && " Fictional sample content."}
            {business.footer.note && ` ${business.footer.note}`}
          </p>
          <span>Concept Demo — {business.shortName}</span>
        </div>
      </div>
    </footer>
  );
}
