import { Fragment, type CSSProperties } from "react";
import {
  getExternalLinkProps,
  getVisibleActions,
  resolveAction,
  type ResolvedAction,
} from "@/lib/actions";
import type { BusinessConfig } from "@/lib/business-schema";
import type { SectionId } from "@/lib/business-schema";
import {
  getSectionLabel,
  resolveSectionIds,
} from "@/lib/sections";
import { getThemeStyle } from "@/lib/themes";
import { getIndustryPreset } from "@/presets/industries";
import type { PublicAction } from "@/components/business/public-types";
import { renderBusinessSection } from "@/components/business/section-registry";
import { BusinessHeader } from "@/components/layout/business-header";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import {
  BusinessFooter,
  Hero,
  QuickActions,
} from "@/components/sections/shared-sections";

function toPublicAction(
  action?: ResolvedAction,
): PublicAction | undefined {
  if (!action) return;
  return {
    id: action.id,
    kind: action.kind,
    label: action.label,
    href: action.href,
    icon: action.icon,
    ariaLabel: action.ariaLabel,
    treatment: action.treatment,
    desktop: action.desktop,
    mobile: action.mobile,
    external: getExternalLinkProps(action).target === "_blank",
  };
}

export function getBusinessMobileActions(business: BusinessConfig) {
  const preset = getIndustryPreset(business.industryPreset);
  const preferred = getVisibleActions(business, "mobile", [
    ...new Set(
      [business.hero.primaryAction, ...preset.mobileActions].filter(
        (id): id is string => Boolean(id),
      ),
    ),
  ]);
  const remaining = getVisibleActions(business, "mobile").filter(
    (action) =>
      !preferred.some((preferredAction) => preferredAction.id === action.id),
  );
  return [
    ...preferred,
    ...remaining.filter((action) => action.kind === "directions"),
    ...remaining.filter(
      (action) =>
        action.kind !== "directions" &&
        ["#menu", "#services", "#products", "#projects"].includes(
          action.href,
        ),
    ),
    ...remaining.filter(
      (action) =>
        action.kind !== "directions" &&
        !["#menu", "#services", "#products", "#projects"].includes(
          action.href,
        ),
    ),
  ]
    .map(toPublicAction)
    .filter((action): action is PublicAction => Boolean(action))
    .slice(0, 3);
}

export function BusinessSite({ business }: { business: BusinessConfig }) {
  const preset = getIndustryPreset(business.industryPreset);
  const presetNavigation = preset.navigation as Partial<
    Record<SectionId, string>
  >;
  const sectionIds = resolveSectionIds(business);
  const resolvePublicAction = (id?: string) =>
    toPublicAction(resolveAction(business, id));
  const actions = Object.keys(business.actions)
    .map((id) => resolvePublicAction(id))
    .filter((action): action is PublicAction => Boolean(action));
  const mobileActions = getBusinessMobileActions(business);
  const navigation = sectionIds
    .filter(
      (section) =>
        business.sections?.navigation?.[section] ||
        presetNavigation[section],
    )
    .slice(0, 6)
    .map((section) => ({
      label: getSectionLabel(business, section),
      href: `#${section}` as const,
    }));
  const heroPrimary = resolvePublicAction(business.hero.primaryAction);
  const headerAction =
    (heroPrimary && (heroPrimary.desktop || heroPrimary.mobile)
      ? heroPrimary
      : undefined) ||
    actions.find(
      (action) => action.desktop && action.treatment === "primary",
    ) ||
    actions.find((action) => action.desktop);
  const sectionProps = {
    business,
    resolveAction: resolvePublicAction,
    actions,
  } as const;

  return (
    <div
      id="top"
      className="restaurant-site business-site"
      data-layout={business.layoutPreset}
      data-theme={business.theme}
      data-preset={business.industryPreset}
      data-business-type={business.businessType}
      data-prospect={business.fictional ? undefined : "true"}
      data-accent-treatment={business.brand.accentTreatment}
      data-typography-preset={business.brand.typographyPreset}
      data-image-treatment={business.brand.imageTreatment}
      style={
        getThemeStyle(
          business.theme,
          business.brand.themeOverrides,
          business.brand.palette,
        ) as CSSProperties
      }
    >
      <aside className="restaurant-disclosure" aria-label="Concept disclosure">
        <strong>Concept Demo:</strong> {business.disclosure}
        {business.fictional && " Fictional sample content."}
      </aside>
      {business.hero.announcement && (
        <div className="restaurant-announcement">
          {business.hero.announcement}
        </div>
      )}
      <BusinessHeader
        name={business.shortName}
        logo={business.brand.logo}
        wordmark={business.brand.wordmark}
        navigation={navigation}
        primaryAction={headerAction}
      />
      <main>
        <Hero business={business} resolveAction={resolvePublicAction} />
        <QuickActions
          business={business}
          actions={actions}
          sectionIds={sectionIds}
        />
        {sectionIds.length === 0 && (
          <section
            className="restaurant-section restaurant-section--surface"
            aria-labelledby="demo-empty-title"
          >
            <div className="restaurant-container">
              <p className="restaurant-eyebrow">Concept foundation</p>
              <h2 className="restaurant-heading" id="demo-empty-title">
                {preset.emptyState.heading}
              </h2>
              <p className="restaurant-lede">{preset.emptyState.text}</p>
            </div>
          </section>
        )}
        {sectionIds.map((section) => (
          <Fragment key={section}>
            {renderBusinessSection(section, sectionProps)}
          </Fragment>
        ))}
      </main>
      <BusinessFooter business={business} actions={actions} />
      <MobileActionBar actions={mobileActions} />
    </div>
  );
}
