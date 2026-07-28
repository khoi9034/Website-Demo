import type { CSSProperties, ReactNode } from "react";
import {
  ArrowRight,
  HeartHandshake,
  Languages,
  Leaf,
  MapPin,
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import {
  InquiryForm,
  MenuPreview,
  MobileActionBar,
  type PublicAction,
  RestaurantHeader,
  TodayHours,
} from "@/components/restaurant/interactive";
import { RestaurantImage } from "@/components/ui/restaurant-image";
import {
  getThemeStyle,
  type ActionId,
  type RestaurantConfig,
} from "@/lib";

const DEFAULT_ORDER = [
  "featured",
  "menu",
  "story",
  "highlights",
  "gallery",
  "testimonials",
  "catering",
  "privateEvents",
  "reservations",
  "location",
  "faqs",
  "finalCta",
] as const;

type SectionKey = (typeof DEFAULT_ORDER)[number];

const NAV_LABELS: Partial<Record<SectionKey, string>> = {
  menu: "Menu",
  story: "Our story",
  gallery: "Gallery",
  catering: "Gatherings",
  privateEvents: "Private events",
  reservations: "Reservations",
  location: "Visit",
  faqs: "FAQ",
};

const ICONS = {
  leaf: Leaf,
  gathering: Users,
  sparkle: Sparkles,
  service: HeartHandshake,
  dining: UtensilsCrossed,
  star: Star,
} as const;

function externalProps(href: string) {
  return /^https?:\/\//.test(href)
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}

function getAction(
  restaurant: RestaurantConfig,
  id?: ActionId,
): PublicAction | undefined {
  if (!id) return;
  const item = restaurant.actions[id];
  return item?.href && !item.hidden
    ? { label: item.label, href: item.href }
    : undefined;
}

function ActionLink({
  action,
  variant = "accent",
}: {
  action?: PublicAction;
  variant?: "accent" | "light";
}) {
  if (!action) return null;
  return (
    <a
      className={`restaurant-button restaurant-button--${variant}`}
      href={action.href}
      {...externalProps(action.href)}
    >
      {action.label}
      <ArrowRight aria-hidden="true" />
    </a>
  );
}

function formatPeriod(period: { open: string; close: string }) {
  return `${period.open}–${period.close}`;
}

function formatDay(day: RestaurantConfig["hours"]["days"][number]) {
  return day.closed || !day.periods.length
    ? "Closed"
    : day.periods.map(formatPeriod).join(", ");
}

function Hero({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  const primary = getAction(restaurant, restaurant.hero.primary);
  const secondary = getAction(restaurant, restaurant.hero.secondary);
  const city = restaurant.contact.address?.city;

  return (
    <section className="restaurant-hero" id="top" aria-labelledby="hero-title">
      <div className="restaurant-hero__media">
        <RestaurantImage
          src={restaurant.hero.image}
          alt={restaurant.hero.imageAlt || `${restaurant.name} dining concept`}
          priority
        />
      </div>
      <div className="restaurant-hero__inner">
        <div className="restaurant-hero__copy">
          {restaurant.hero.eyebrow && (
            <p className="restaurant-hero__eyebrow">
              {restaurant.hero.eyebrow}
            </p>
          )}
          <h1 id="hero-title">{restaurant.hero.heading}</h1>
          {restaurant.hero.text && (
            <p className="restaurant-hero__text">{restaurant.hero.text}</p>
          )}
          {(primary || secondary) && (
            <div className="restaurant-hero__actions">
              <ActionLink action={primary} />
              <ActionLink action={secondary} variant="light" />
            </div>
          )}
        </div>
        <div className="restaurant-hero__aside" aria-label="Restaurant details">
          <div className="restaurant-hero__fact">
            <span>Cuisine</span>
            <strong>{restaurant.cuisine}</strong>
          </div>
          {city && (
            <div className="restaurant-hero__fact">
              <span>Located in</span>
              <strong>{city}</strong>
            </div>
          )}
          {restaurant.priceRange && (
            <div className="restaurant-hero__fact">
              <span>Experience</span>
              <strong>{restaurant.priceRange}</strong>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Featured({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  const dishes = (restaurant.menu?.categories || [])
    .flatMap((category) => category.items)
    .filter((item) => item.featured && item.available !== false)
    .slice(0, 6);

  if (!dishes.length) return null;

  return (
    <section
      className="restaurant-section restaurant-section--surface"
      id="featured"
      aria-labelledby="featured-title"
    >
      <div className="restaurant-container">
        <div className="restaurant-section-header">
          <div>
            <p className="restaurant-eyebrow">A first taste</p>
            <h2 className="restaurant-heading" id="featured-title">
              Signature dishes
            </h2>
          </div>
          <p className="restaurant-lede">
            A small preview of the flavors and craft at the heart of{" "}
            {restaurant.shortName}.
          </p>
        </div>
        <div className="featured-grid">
          {dishes.map((dish) => (
            <article className="featured-dish" key={dish.name}>
              <RestaurantImage
                className="featured-dish__image"
                src={dish.image}
                alt={dish.imageAlt || `${dish.name} sample presentation`}
                sizes="(max-width: 700px) 100vw, (max-width: 960px) 50vw, 33vw"
              />
              <div className="featured-dish__body">
                <div className="featured-dish__top">
                  <h3>{dish.name}</h3>
                  {dish.price && <span>{dish.price}</span>}
                </div>
                {dish.description && <p>{dish.description}</p>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Menu({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  const categories = (restaurant.menu?.categories || [])
    .map((category) => ({
      ...category,
      items: category.items.filter((item) => item.available !== false),
    }))
    .filter((category) => category.items.length);

  if (!categories.length) return null;

  const fullMenu = restaurant.menu?.fullMenuUrl
    ? {
        href: restaurant.menu.fullMenuUrl,
        label: restaurant.menu.fullMenuLabel || "View full menu",
      }
    : undefined;

  return (
    <section
      className="restaurant-section"
      id="menu"
      aria-labelledby="menu-title"
    >
      <div className="restaurant-container">
        <p className="restaurant-eyebrow">From the kitchen</p>
        <h2 className="restaurant-heading" id="menu-title">
          Menu highlights
        </h2>
        <p className="restaurant-lede">
          Representative sample selections. Availability and pricing should be
          confirmed with the restaurant before publication.
        </p>
        <div className="menu-layout">
          <MenuPreview categories={categories} fullMenu={fullMenu} />
        </div>
      </div>
    </section>
  );
}

function Story({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  const story = restaurant.story;
  if (!story?.heading || !story.text?.length) return null;

  return (
    <section
      className="restaurant-section restaurant-section--surface"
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
            {story.heading}
          </h2>
          {story.text.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <RestaurantImage
          className="story-image"
          src={story.image}
          alt={story.imageAlt || `${restaurant.name} story concept`}
          sizes="(max-width: 700px) 100vw, 48vw"
        />
      </div>
    </section>
  );
}

function Highlights({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  if (!restaurant.highlights?.length) return null;

  return (
    <section
      className="restaurant-section"
      id="highlights"
      aria-labelledby="highlights-title"
    >
      <div className="restaurant-container">
        <p className="restaurant-eyebrow">The experience</p>
        <h2
          className="restaurant-heading restaurant-heading--small"
          id="highlights-title"
        >
          Made for the way you gather
        </h2>
        <div className="highlight-grid">
          {restaurant.highlights.map((highlight) => {
            const Icon =
              ICONS[highlight.icon as keyof typeof ICONS] || ICONS.star;
            return (
              <article className="restaurant-highlight" key={highlight.title}>
                <Icon aria-hidden="true" />
                <h3>{highlight.title}</h3>
                <p>{highlight.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Gallery({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  const images = restaurant.gallery?.filter((item) => item.alt);
  if (!images?.length) return null;

  return (
    <section
      className="restaurant-section restaurant-section--surface"
      id="gallery"
      aria-labelledby="gallery-title"
    >
      <div className="restaurant-container">
        <div className="restaurant-section-header">
          <div>
            <p className="restaurant-eyebrow">A sense of place</p>
            <h2 className="restaurant-heading" id="gallery-title">
              Around the table
            </h2>
          </div>
          <p className="restaurant-lede">
            Concept imagery shown for layout direction. Final photography
            requires owner approval.
          </p>
        </div>
        <div className="gallery-grid">
          {images.map((item, index) => (
            <figure className="gallery-item" key={`${item.alt}-${index}`}>
              <RestaurantImage
                src={item.src}
                alt={item.alt}
                sizes="(max-width: 700px) 100vw, 50vw"
              />
              {item.caption && <figcaption>{item.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  const testimonials = restaurant.testimonials?.filter(
    (testimonial) => testimonial.approved,
  );
  if (!testimonials?.length) return null;

  return (
    <section
      className="restaurant-section"
      id="testimonials"
      aria-labelledby="testimonials-title"
    >
      <div className="restaurant-container">
        <p className="restaurant-eyebrow">In their words</p>
        <h2 className="sr-only" id="testimonials-title">
          Approved guest comments
        </h2>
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
      </div>
    </section>
  );
}

function EventCallout({
  restaurant,
  kind,
}: {
  restaurant: RestaurantConfig;
  kind: "catering" | "privateEvents" | "reservations";
}) {
  const content = restaurant[kind];
  if (!content) return null;
  const fallbackAction = kind === "reservations" ? "reserve" : "catering";
  const action = getAction(restaurant, content.action || fallbackAction);
  const form = restaurant.form;
  const showForm =
    kind === "catering" &&
    (form?.mode === "demo" ||
      (form?.mode === "mailto" &&
        Boolean(form.recipientEmail || restaurant.contact.email)));

  return (
    <section
      className="restaurant-section restaurant-section--dark"
      id={kind}
      aria-labelledby={`${kind}-title`}
    >
      <div
        className={`restaurant-container event-layout${showForm ? "" : " event-layout--solo"}`}
      >
        <div>
          <p className="restaurant-eyebrow">
            {content.eyebrow || "Bring people together"}
          </p>
          <h2 className="restaurant-heading" id={`${kind}-title`}>
            {content.heading}
          </h2>
          <p className="restaurant-lede">{content.text}</p>
          {!showForm && <ActionLink action={action} />}
        </div>
        {showForm ? (
          <InquiryForm
            mode={form.mode as "demo" | "mailto"}
            recipient={form.recipientEmail || restaurant.contact.email}
            restaurantName={restaurant.shortName}
            subject={form.subject}
          />
        ) : null}
      </div>
    </section>
  );
}

function Location({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  const address = restaurant.contact.address;
  const days = restaurant.hours?.days || [];
  if (!address && !days.length) return null;

  const directions = getAction(restaurant, "directions");
  const call = getAction(restaurant, "call");
  const addressText = address
    ? [
        address.street,
        [address.city, address.state].filter(Boolean).join(", "),
        address.zip,
      ]
        .filter(Boolean)
        .join("\n")
    : "";
  const formattedDays = days.map((day) => ({
    day: day.day,
    hours: formatDay(day),
  }));

  return (
    <section
      className="restaurant-section"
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
            Hours &amp; location
          </h2>
          {restaurant.hours.showOpenToday && (
            <TodayHours days={formattedDays} />
          )}
          {days.length > 0 && (
            <dl className="hours-list">
              {formattedDays.map(({ day, hours }) => (
                <div className="hours-row" key={day}>
                  <dt>{day}</dt>
                  <dd>{hours}</dd>
                </div>
              ))}
            </dl>
          )}
          {restaurant.hours.notice && (
            <p className="hours-notice">{restaurant.hours.notice}</p>
          )}
        </div>
        {address && (
          <div className="location-card">
            <div className="location-card__pin" aria-hidden="true">
              <MapPin />
            </div>
            <p className="restaurant-eyebrow">
              {restaurant.location?.heading || "Find us"}
            </p>
            <h3 className="restaurant-heading restaurant-heading--small">
              {restaurant.shortName}
            </h3>
            {restaurant.location?.text && <p>{restaurant.location.text}</p>}
            <address>
              {addressText.split("\n").map((line) => (
                <span key={line}>
                  {line}
                  <br />
                </span>
              ))}
            </address>
            <div className="restaurant-hero__actions">
              <ActionLink action={directions} />
              <ActionLink action={call} variant="light" />
            </div>
            {(restaurant.contact.parkingNote ||
              restaurant.contact.serviceArea) && (
              <div className="location-meta">
                {restaurant.contact.parkingNote && (
                  <div>
                    <span>Parking</span>
                    <p>{restaurant.contact.parkingNote}</p>
                  </div>
                )}
                {restaurant.contact.serviceArea && (
                  <div>
                    <span>Service area</span>
                    <p>{restaurant.contact.serviceArea}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function Faqs({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  if (!restaurant.faqs?.length) return null;

  return (
    <section
      className="restaurant-section restaurant-section--surface"
      id="faqs"
      aria-labelledby="faq-title"
    >
      <div className="restaurant-container">
        <div className="restaurant-section-header">
          <div>
            <p className="restaurant-eyebrow">Good to know</p>
            <h2 className="restaurant-heading" id="faq-title">
              Frequently asked
            </h2>
          </div>
        </div>
        <div className="faq-list">
          {restaurant.faqs.map((item) => (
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

function FinalCta({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  const actions = [
    getAction(restaurant, restaurant.finalCta?.primary),
    getAction(restaurant, restaurant.finalCta?.secondary),
  ].filter(Boolean) as PublicAction[];
  if (!restaurant.finalCta || !actions.length) return null;

  return (
    <section className="final-cta" aria-labelledby="final-cta-title">
      <div className="final-cta__inner">
        <p className="restaurant-eyebrow">Come share a table</p>
        <h2 id="final-cta-title">{restaurant.finalCta.heading}</h2>
        <p>{restaurant.finalCta.text}</p>
        <div className="final-cta__actions">
          {actions.slice(0, 2).map((action, index) => (
            <ActionLink
              action={action}
              key={action.href}
              variant={index ? "light" : "accent"}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  const address = restaurant.contact.address;
  const socials = (restaurant.actions.social || []).filter(
    (social) => !social.hidden && social.url,
  );

  return (
    <footer className="restaurant-footer">
      <div className="restaurant-container">
        <div className="restaurant-footer__top">
          <div className="restaurant-footer__brand">{restaurant.name}</div>
          <div className="restaurant-footer__column">
            <strong>Visit</strong>
            {address && (
              <span>
                {address.street}
                <br />
                {address.city}, {address.state} {address.zip}
              </span>
            )}
            {getAction(restaurant, "directions") && (
              <a
                href={getAction(restaurant, "directions")!.href}
                {...externalProps(getAction(restaurant, "directions")!.href)}
              >
                Get directions
              </a>
            )}
          </div>
          <div className="restaurant-footer__column">
            <strong>Contact</strong>
            {restaurant.contact.displayPhone &&
              getAction(restaurant, "call") && (
                <a href={getAction(restaurant, "call")!.href}>
                  {restaurant.contact.displayPhone}
                </a>
              )}
            {restaurant.contact.email && (
              <a href={`mailto:${restaurant.contact.email}`}>
                {restaurant.contact.email}
              </a>
            )}
            {socials.map((social) => (
              <a
                href={social.url}
                key={`${social.platform}-${social.url}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {social.label}
              </a>
            ))}
            {restaurant.bilingual && (
              <span className="restaurant-footer__language">
                <Languages aria-hidden="true" />
                English &amp; Vietnamese
              </span>
            )}
          </div>
        </div>
        <div className="restaurant-footer__bottom">
          <p>
            <strong>Unofficial concept.</strong> {restaurant.disclosure}
            {restaurant.sample && " Fictional sample content."}
            {restaurant.footer.note && ` ${restaurant.footer.note}`}
          </p>
          <span>Concept preview — {restaurant.shortName}</span>
        </div>
      </div>
    </footer>
  );
}

export function RestaurantSite({
  restaurant,
}: {
  restaurant: RestaurantConfig;
}) {
  const rawSections: Record<SectionKey, ReactNode> = {
    featured: <Featured restaurant={restaurant} />,
    menu: <Menu restaurant={restaurant} />,
    story: <Story restaurant={restaurant} />,
    highlights: <Highlights restaurant={restaurant} />,
    gallery: <Gallery restaurant={restaurant} />,
    testimonials: <Testimonials restaurant={restaurant} />,
    catering: <EventCallout restaurant={restaurant} kind="catering" />,
    privateEvents: (
      <EventCallout restaurant={restaurant} kind="privateEvents" />
    ),
    reservations: (
      <EventCallout restaurant={restaurant} kind="reservations" />
    ),
    location: <Location restaurant={restaurant} />,
    faqs: <Faqs restaurant={restaurant} />,
    finalCta: <FinalCta restaurant={restaurant} />,
  };
  const available: Record<SectionKey, boolean> = {
    featured: Boolean(
      restaurant.menu?.categories.some((category) =>
        category.items.some(
          (item) => item.featured && item.available !== false,
        ),
      ),
    ),
    menu: Boolean(
      restaurant.menu?.categories.some((category) =>
        category.items.some((item) => item.available !== false),
      ),
    ),
    story: Boolean(restaurant.story?.heading && restaurant.story.text.length),
    highlights: Boolean(restaurant.highlights?.length),
    gallery: Boolean(restaurant.gallery?.some((item) => item.alt)),
    testimonials: Boolean(
      restaurant.testimonials?.some((testimonial) => testimonial.approved),
    ),
    catering: Boolean(restaurant.catering),
    privateEvents: Boolean(restaurant.privateEvents),
    reservations: Boolean(restaurant.reservations),
    location: Boolean(
      restaurant.contact.address || restaurant.hours.days.length,
    ),
    faqs: Boolean(restaurant.faqs?.length),
    finalCta: Boolean(
      restaurant.finalCta &&
        getAction(restaurant, restaurant.finalCta.primary),
    ),
  };
  const order = restaurant.order?.length
    ? restaurant.order
    : DEFAULT_ORDER;
  const sections = order
    .filter(
      (key): key is SectionKey =>
        key in rawSections &&
        available[key as SectionKey] &&
        restaurant.visibility?.[key] !== false,
    )
    .map((key) => ({ key, content: rawSections[key] }))
    .filter(({ content }) => content);
  const nav = sections
    .filter(({ key }) => NAV_LABELS[key])
    .map(({ key }) => ({ label: NAV_LABELS[key]!, href: `#${key}` }));
  const headerAction =
    getAction(restaurant, "order") || getAction(restaurant, "reserve");
  const mobileActions = [
    getAction(restaurant, "call"),
    getAction(restaurant, "directions"),
    getAction(restaurant, "order"),
    getAction(restaurant, "reserve"),
  ].filter(Boolean) as PublicAction[];

  return (
    <div
      className="restaurant-site"
      style={
        getThemeStyle(
          restaurant.theme,
          restaurant.themeOverrides,
        ) as CSSProperties
      }
    >
      <aside className="restaurant-disclosure" aria-label="Concept disclosure">
        <strong>Unofficial concept:</strong> {restaurant.disclosure}
        {restaurant.sample && " Fictional sample content."}
      </aside>
      {restaurant.hero.announcement && (
        <div className="restaurant-announcement">
          {restaurant.hero.announcement}
        </div>
      )}
      <RestaurantHeader
        name={restaurant.shortName}
        logo={restaurant.logo}
        nav={nav}
        primaryAction={headerAction}
      />
      <main>
        <Hero restaurant={restaurant} />
        {sections.map(({ key, content }) => (
          <div key={key}>{content}</div>
        ))}
      </main>
      <Footer restaurant={restaurant} />
      {mobileActions.length > 0 && (
        <MobileActionBar actions={mobileActions} />
      )}
    </div>
  );
}
