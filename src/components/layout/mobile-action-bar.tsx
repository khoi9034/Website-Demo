import {
  ActionIcon,
} from "@/components/business/action-link";
import {
  actionLinkProps,
  type PublicAction,
} from "@/components/business/public-types";

export function MobileActionBar({
  actions,
}: {
  actions: readonly PublicAction[];
}) {
  const visible = actions.filter((action) => action.mobile).slice(0, 3);
  if (!visible.length) return null;

  return (
    <nav className="mobile-actions" aria-label="Quick actions">
      {visible.map((action) => (
        <a
          key={action.id}
          href={action.href}
          aria-label={action.ariaLabel}
          data-treatment={action.treatment}
          {...actionLinkProps(action)}
        >
          <ActionIcon kind={action.kind} icon={action.icon} />
          <span>{action.label}</span>
          {action.external && (
            <span className="sr-only">(opens in a new tab)</span>
          )}
        </a>
      ))}
    </nav>
  );
}
