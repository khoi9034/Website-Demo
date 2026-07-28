import type {
  ActionConfig,
  ActionKind,
  BusinessConfig,
  SectionId,
} from "./business-schema";
import { resolveSectionIds } from "./sections";
import { isExternalHref, isSafeActionHref } from "./urls";

export { buildMailtoHref } from "./urls";

export type ResolvedAction = {
  id: string;
  kind: ActionKind;
  label: string;
  href: string;
  icon?: string;
  treatment: "primary" | "secondary" | "text";
  desktop: boolean;
  mobile: boolean;
  external: "auto" | "same-tab" | "new-tab";
  ariaLabel: string;
};

export function resolveAction(
  business: BusinessConfig,
  id?: string,
): ResolvedAction | undefined {
  if (!id) return;
  const action: ActionConfig | undefined = business.actions[id];
  if (!action) return;
  const href =
    typeof action.target === "string"
      ? `#${action.target}`
      : typeof action.href === "string"
        ? action.href
        : undefined;
  if (!href || !isSafeActionHref(href)) return;
  const target = href.startsWith("#")
    ? (href.slice(1) as SectionId)
    : undefined;
  if (target && !resolveSectionIds(business).includes(target)) {
    return;
  }

  return {
    id,
    kind: action.kind,
    label: action.label,
    href,
    icon: action.icon,
    treatment: action.treatment,
    desktop: action.desktop,
    mobile: action.mobile,
    external: action.external,
    ariaLabel: action.ariaLabel ?? action.label,
  };
}

export function getVisibleActions(
  business: BusinessConfig,
  surface: "desktop" | "mobile",
  ids: readonly string[] = Object.keys(business.actions),
): ResolvedAction[] {
  return ids
    .map((id) => resolveAction(business, id))
    .filter(
      (action): action is ResolvedAction =>
        Boolean(action?.[surface === "desktop" ? "desktop" : "mobile"]),
    );
}

export function getExternalLinkProps(
  action: Pick<ResolvedAction, "href" | "external">,
): { target?: "_blank"; rel?: "noopener noreferrer" } {
  const newTab =
    action.external === "new-tab" ||
    (action.external === "auto" && isExternalHref(action.href));
  return newTab
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}
