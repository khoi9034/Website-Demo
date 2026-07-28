import {
  ArrowRight,
  CalendarDays,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShoppingBag,
} from "lucide-react";
import {
  actionLinkProps,
  type PublicAction,
} from "@/components/business/public-types";

const ACTION_ICONS = {
  "arrow-right": ArrowRight,
  calendar: CalendarDays,
  "calendar-days": CalendarDays,
  download: Download,
  "external-link": ExternalLink,
  mail: Mail,
  "map-pin": MapPin,
  "message-square": MessageSquare,
  phone: Phone,
  "shopping-bag": ShoppingBag,
} as const;

export function ActionIcon({ kind, icon }: { kind: string; icon?: string }) {
  const Override = icon
    ? ACTION_ICONS[icon as keyof typeof ACTION_ICONS]
    : undefined;
  if (Override) return <Override aria-hidden="true" />;
  if (kind === "call") return <Phone aria-hidden="true" />;
  if (kind === "text") return <MessageSquare aria-hidden="true" />;
  if (kind === "email") return <Mail aria-hidden="true" />;
  if (kind === "directions") return <MapPin aria-hidden="true" />;
  if (kind.includes("book") || kind === "reserve")
    return <CalendarDays aria-hidden="true" />;
  if (kind.includes("store") || kind.includes("product") || kind === "order")
    return <ShoppingBag aria-hidden="true" />;
  if (kind.includes("download")) return <Download aria-hidden="true" />;
  return <ArrowRight aria-hidden="true" />;
}

export function ActionLink({
  action,
  className = "",
}: {
  action?: PublicAction;
  className?: string;
}) {
  if (!action) return null;

  const variant =
    action.treatment === "primary"
      ? "accent"
      : action.treatment === "secondary"
        ? "secondary"
        : "text";
  const classes =
    variant === "text"
      ? `restaurant-text-link ${className}`
      : `restaurant-button restaurant-button--${variant} ${className}`;
  const visibility = [
    !action.desktop ? "action--desktop-hidden" : "",
    !action.mobile ? "action--mobile-hidden" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <a
      className={`${classes} ${visibility}`.trim()}
      href={action.href}
      aria-label={action.ariaLabel}
      {...actionLinkProps(action)}
    >
      {action.label}
      <ActionIcon kind={action.kind} icon={action.icon} />
      {action.external && (
        <>
          {action.icon !== "external-link" && (
            <ExternalLink className="action-external-icon" aria-hidden="true" />
          )}
          <span className="sr-only">(opens in a new tab)</span>
        </>
      )}
    </a>
  );
}
