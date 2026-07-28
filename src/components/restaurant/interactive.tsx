"use client";

import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShoppingBag,
  X,
} from "lucide-react";
import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { RestaurantImage } from "@/components/ui/restaurant-image";

export type PublicAction = {
  label: string;
  href: string;
};

export type MenuCategoryView = {
  id: string;
  name: string;
  description?: string;
  items: {
    name: string;
    description?: string;
    price?: string;
    image?: string;
    imageAlt?: string;
    dietary?: string[];
    spicy?: boolean;
  }[];
};

function externalProps(href: string) {
  return /^https?:\/\//.test(href)
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}

function safeId(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-");
}

function ActionIcon({ href }: { href: string }) {
  if (href.startsWith("tel:")) return <Phone aria-hidden="true" />;
  if (href.startsWith("mailto:")) return <Mail aria-hidden="true" />;
  if (/maps|direction/i.test(href)) return <MapPin aria-hidden="true" />;
  return <ArrowRight aria-hidden="true" />;
}

export function RestaurantHeader({
  name,
  logo,
  nav,
  primaryAction,
}: {
  name: string;
  logo?: string;
  nav: { label: string; href: string }[];
  primaryAction?: PublicAction;
}) {
  const [open, setOpen] = useState(false);
  const [failedLogo, setFailedLogo] = useState<string>();
  const drawerId = useId();
  const drawer = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  function openDrawer() {
    drawer.current?.showModal();
    setOpen(true);
  }

  function closeDrawer() {
    drawer.current?.close();
  }

  return (
    <header className="restaurant-header">
      <a className="restaurant-brand" href="#top" aria-label={`${name} home`}>
        {logo?.startsWith("/") && failedLogo !== logo ? (
          <Image
            src={logo}
            alt=""
            width={40}
            height={40}
            onError={() => setFailedLogo(logo)}
          />
        ) : (
          <span className="restaurant-brand__mark" aria-hidden="true">
            {name.slice(0, 1)}
          </span>
        )}
        <span>{name}</span>
      </a>

      <nav className="restaurant-nav" aria-label="Main navigation">
        {nav.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="restaurant-header__actions">
        {primaryAction && (
          <a
            className="restaurant-button restaurant-button--accent restaurant-header__cta"
            href={primaryAction.href}
            {...externalProps(primaryAction.href)}
          >
            {primaryAction.label}
            <ArrowRight aria-hidden="true" size={16} />
          </a>
        )}
        <button
          ref={menuButton}
          className="restaurant-menu-button"
          type="button"
          aria-expanded={open}
          aria-controls={drawerId}
          aria-label="Open navigation"
          onClick={openDrawer}
        >
          <Menu aria-hidden="true" />
        </button>
      </div>

      <dialog
        ref={drawer}
        className="restaurant-drawer-dialog"
        id={drawerId}
        onCancel={(event) => {
          event.preventDefault();
          closeDrawer();
        }}
        onClose={() => {
          setOpen(false);
          menuButton.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeDrawer();
          }
        }}
      >
          <aside
            className="restaurant-drawer"
            aria-label="Mobile navigation"
          >
            <div className="restaurant-drawer__top">
              <span>{name}</span>
              <button
                autoFocus
                type="button"
                aria-label="Close navigation"
                onClick={closeDrawer}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Mobile navigation links">
              {nav.map((item, index) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeDrawer}
                >
                  <span>0{index + 1}</span>
                  {item.label}
                </a>
              ))}
            </nav>
            {primaryAction && (
              <a
                className="restaurant-button restaurant-button--accent"
                href={primaryAction.href}
                onClick={closeDrawer}
                {...externalProps(primaryAction.href)}
              >
                {primaryAction.label}
                <ArrowRight aria-hidden="true" />
              </a>
            )}
          </aside>
      </dialog>
    </header>
  );
}

export function MenuPreview({
  categories,
  fullMenu,
}: {
  categories: MenuCategoryView[];
  fullMenu?: PublicAction;
}) {
  const [activeId, setActiveId] = useState(categories[0]?.id);
  const tabSetId = useId();
  const active =
    categories.find((category) => category.id === activeId) || categories[0];

  if (!active) return null;

  return (
    <>
      <div className="menu-tabs" role="tablist" aria-label="Menu categories">
        {categories.map((category) => {
          const selected = category.id === active.id;
          const categoryId = safeId(category.id);
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              id={`${tabSetId}-tab-${categoryId}`}
              aria-selected={selected}
              aria-controls={
                selected ? `${tabSetId}-panel-${categoryId}` : undefined
              }
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(category.id)}
              onKeyDown={(event) => {
                const tabs = Array.from(
                  event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                    '[role="tab"]',
                  ) || [],
                );
                const index = tabs.indexOf(event.currentTarget);
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? tabs.length - 1
                      : ["ArrowRight", "ArrowDown"].includes(event.key)
                        ? (index + 1) % tabs.length
                        : ["ArrowLeft", "ArrowUp"].includes(event.key)
                          ? (index - 1 + tabs.length) % tabs.length
                          : -1;
                if (next < 0) return;
                event.preventDefault();
                tabs[next]?.focus();
                tabs[next]?.click();
              }}
            >
              {category.name}
            </button>
          );
        })}
      </div>

      <div className="menu-content">
        <div
          className="menu-panel"
          role="tabpanel"
          id={`${tabSetId}-panel-${safeId(active.id)}`}
          aria-labelledby={`${tabSetId}-tab-${safeId(active.id)}`}
        >
          {active.description && (
            <p className="menu-panel__description">{active.description}</p>
          )}
          <div className="menu-list">
            {active.items.map((item) => (
              <article className="menu-item" key={item.name}>
                {item.image && (
                  <RestaurantImage
                    className="menu-item__image"
                    src={item.image}
                    alt={item.imageAlt || item.name}
                    sizes="112px"
                  />
                )}
                <div className="menu-item__body">
                  <div className="menu-item__heading">
                    <h3>{item.name}</h3>
                    {item.price && <span>{item.price}</span>}
                  </div>
                  {item.description && <p>{item.description}</p>}
                  {(item.dietary?.length || item.spicy) && (
                    <div className="menu-item__labels" aria-label="Dish details">
                      {item.dietary?.map((label) => (
                        <span key={label}>{label}</span>
                      ))}
                      {item.spicy && <span>Spicy</span>}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>

        {fullMenu && (
          <a
            className="restaurant-text-link"
            href={fullMenu.href}
            {...externalProps(fullMenu.href)}
          >
            {fullMenu.label}
            <ExternalLink aria-hidden="true" size={16} />
          </a>
        )}
      </div>
    </>
  );
}

export function InquiryForm({
  mode,
  recipient,
  restaurantName,
  subject,
}: {
  mode: "demo" | "mailto";
  recipient?: string;
  restaurantName: string;
  subject?: string;
}) {
  const [submitted, setSubmitted] = useState(false);
  const success = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (submitted) success.current?.focus();
  }, [submitted]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    if (mode === "mailto") {
      if (!recipient) return;
      const emailSubject = encodeURIComponent(
        subject || `Catering inquiry from ${String(data.get("name"))}`,
      );
      const body = encodeURIComponent(
        [
          `Name: ${data.get("name")}`,
          `Email: ${data.get("email")}`,
          `Phone: ${data.get("phone") || "Not provided"}`,
          "",
          String(data.get("message")),
        ].join("\n"),
      );
      window.location.href = `mailto:${recipient}?subject=${emailSubject}&body=${body}`;
      return;
    }

    setSubmitted(true);
    form.reset();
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
          <h3>Demo inquiry prepared</h3>
          <p>
            This preview did not send a message. A published site can connect
            this form to the restaurant’s approved contact method.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form className="inquiry-form" onSubmit={submit}>
      {mode === "demo" && (
        <p className="inquiry-form__notice">
          Demonstration only — submitting will not deliver a message.
        </p>
      )}
      {mode === "mailto" && !recipient && (
        <p className="inquiry-form__notice">
          Email inquiries are unavailable until a recipient is configured.
        </p>
      )}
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
        Tell us about your event
        <textarea name="message" rows={4} minLength={10} required />
      </label>
      <button
        className="restaurant-button restaurant-button--accent"
        type="submit"
        disabled={mode === "mailto" && !recipient}
      >
        {mode === "mailto" ? `Email ${restaurantName}` : "Preview inquiry"}
        <ArrowRight aria-hidden="true" />
      </button>
    </form>
  );
}

export function MobileActionBar({
  actions,
}: {
  actions: PublicAction[];
}) {
  const icons: Record<string, ReactNode> = {
    call: <Phone aria-hidden="true" />,
    directions: <MapPin aria-hidden="true" />,
    reserve: <CalendarDays aria-hidden="true" />,
    order: <ShoppingBag aria-hidden="true" />,
  };

  return (
    <nav className="mobile-actions" aria-label="Quick actions">
      {actions.slice(0, 3).map((action) => {
        const key =
          Object.keys(icons).find((name) =>
            `${action.label} ${action.href}`.toLowerCase().includes(name),
          ) || "";
        return (
          <a
            key={`${action.label}-${action.href}`}
            href={action.href}
            {...externalProps(action.href)}
          >
            {icons[key] || <ActionIcon href={action.href} />}
            <span>{action.label}</span>
          </a>
        );
      })}
    </nav>
  );
}

export function TodayHours({
  days,
}: {
  days: { day: string; hours: string }[];
}) {
  const today = useSyncExternalStore<string | undefined>(
    () => () => {},
    () => new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(),
    () => undefined,
  );

  const schedule = days.find(
    ({ day }) => day.toLowerCase() === today?.toLowerCase(),
  );
  if (!schedule) return null;

  return (
    <p className="today-hours" aria-live="polite">
      <Clock aria-hidden="true" />
      <span>Today</span>
      <strong>{schedule.hours}</strong>
    </p>
  );
}
