import { ActionLink } from "@/components/business/action-link";
import type { BusinessSectionProps } from "@/components/business/section-types";
import type {
  ActionResolver,
  PublicAction,
} from "@/components/business/public-types";
import {
  CategoryTabs,
  type CatalogCategoryView,
  type CatalogItemView,
} from "@/components/sections/category-tabs";
import {
  heading,
  sectionClass,
  SectionHeader,
} from "@/components/sections/shared-sections";
import { DemoImage } from "@/components/ui/demo-image";
import type { BusinessConfig } from "@/lib/business-schema";
import { getServiceDetailGroups } from "@/lib/sections";

type ServiceItemLike = {
  name: string;
  shortDescription?: string;
  description?: string;
  startingPrice?: string;
  priceRange?: string;
  duration?: string;
  quoteRequired?: boolean;
  appointmentRequired?: boolean;
  featured?: boolean;
  available: boolean;
  action?: string;
  disclaimer?: string;
};

function serviceItem(
  item: ServiceItemLike,
  resolveAction: ActionResolver,
): CatalogItemView {
  return {
    name: item.name,
    description: item.description || item.shortDescription,
    price: item.startingPrice
      ? `From ${item.startingPrice}`
      : item.priceRange,
    meta: [
      item.duration,
      item.quoteRequired ? "Quote required" : undefined,
      item.appointmentRequired ? "Appointment required" : undefined,
      item.disclaimer,
    ].filter((value): value is string => Boolean(value)),
    action: resolveAction(item.action),
  };
}

function serviceCategories(
  business: BusinessConfig,
  resolveAction: ActionResolver,
): CatalogCategoryView[] {
  if ("services" in business && business.services) {
    return business.services.categories
      .map((category) => ({
        id: category.id,
        name: category.name,
        description: category.description,
        items: category.services
          .filter((item) => item.available)
          .map((item) => serviceItem(item, resolveAction)),
      }))
      .filter((category) => category.items.length);
  }
  if ("professional" in business && business.professional) {
    return [
      {
        id: "professional-services",
        name: "Services",
        description: business.professional.profile,
        items: business.professional.services
          .filter((item) => item.available)
          .map((item) => serviceItem(item, resolveAction)),
      },
    ];
  }
  if ("fitness" in business && business.fitness) {
    return [
      {
        id: "programs",
        name: "Programs",
        items: business.fitness.programs
          .filter((item) => item.available)
          .map((item) => serviceItem(item, resolveAction)),
      },
    ];
  }
  if (
    "custom" in business &&
    business.custom.services
  ) {
    return business.custom.services.categories
      .map((category) => ({
        id: category.id,
        name: category.name,
        description: category.description,
        items: category.services
          .filter((item) => item.available)
          .map((item) => serviceItem(item, resolveAction)),
      }))
      .filter((category) => category.items.length);
  }
  return [];
}

function availableServiceItems(business: BusinessConfig): ServiceItemLike[] {
  if ("services" in business && business.services)
    return business.services.categories
      .flatMap((category) => category.services)
      .filter((item) => item.available);
  if ("professional" in business && business.professional)
    return business.professional.services.filter((item) => item.available);
  if ("fitness" in business && business.fitness)
    return business.fitness.programs.filter((item) => item.available);
  if ("custom" in business && business.custom.services)
    return business.custom.services.categories
      .flatMap((category) => category.services)
      .filter((item) => item.available);
  return [];
}

function featuredItems(
  business: BusinessConfig,
  resolveAction: ActionResolver,
): CatalogItemView[] {
  if ("restaurant" in business && business.restaurant) {
    return business.restaurant.menu.categories
      .flatMap((category) => category.items)
      .filter((item) => item.available && item.featured)
      .map((item) => ({
        name: item.name,
        description: item.description,
        price: item.price,
        image: item.image,
        imageAlt: item.imageAlt,
        labels: [
          ...(item.dietary || []),
          ...(item.spicy ? ["Spicy"] : []),
        ],
      }));
  }
  if ("retail" in business && business.retail) {
    return (business.retail.products || [])
      .filter((item) => item.featured)
      .map((item) => ({
        name: item.name,
        description: item.description,
        price: item.price,
        image: item.image,
        imageAlt: item.imageAlt,
        labels: [
          ...(item.sample ? ["Sample product"] : []),
          item.available === "call"
            ? "Call for availability"
            : item.available === "unknown"
              ? "Availability unconfirmed"
              : "Available",
        ],
      }));
  }
  const available = availableServiceItems(business);
  const featured = available.filter((item) => item.featured);
  return (featured.length ? featured : available.slice(0, 3)).map((item) =>
    serviceItem(item, resolveAction),
  );
}

export function FeaturedSection({
  business,
  resolveAction,
}: BusinessSectionProps) {
  const items = featuredItems(business, resolveAction).slice(0, 6);
  if (!items.length) return null;
  return (
    <section
      className={sectionClass(business, "featured", true)}
      id="featured"
      aria-labelledby="featured-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="Featured"
          title={heading(business, "featured", "A few highlights")}
          text={`A concise preview of what makes ${business.shortName} worth exploring.`}
          id="featured-title"
        />
        <div className="featured-grid">
          {items.map((item, index) => (
            <article className="featured-dish business-card" key={`${item.name}-${index}`}>
              {item.image && (
                <DemoImage
                  className="featured-dish__image"
                  src={item.image}
                  alt={item.imageAlt || `Sample presentation of ${item.name}`}
                  sizes="(max-width: 700px) 100vw, (max-width: 960px) 50vw, 33vw"
                />
              )}
              <div className="featured-dish__body">
                <div className="featured-dish__top">
                  <h3>{item.name}</h3>
                  {item.price && <span>{item.price}</span>}
                </div>
                {item.description && <p>{item.description}</p>}
                {item.labels?.length && (
                  <div className="business-card__meta">
                    {item.labels.map((itemLabel) => (
                      <span key={itemLabel}>{itemLabel}</span>
                    ))}
                  </div>
                )}
                <ActionLink action={item.action} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ServicesSection({
  business,
  resolveAction,
}: BusinessSectionProps) {
  const categories = serviceCategories(business, resolveAction);
  if (!categories.length) return null;
  const intro =
    "services" in business && business.services
      ? business.services.intro
      : undefined;
  const configuredHeading =
    "services" in business && business.services
      ? business.services.heading
      : undefined;
  return (
    <section
      className={sectionClass(business, "services")}
      id="services"
      aria-labelledby="services-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow={
            business.industryPreset === "fitness-instruction"
              ? "Ways to train"
              : "How we can help"
          }
          title={heading(
            business,
            "services",
            configuredHeading ||
              (business.industryPreset === "fitness-instruction"
                ? "Programs"
                : "Services"),
          )}
          text={intro}
          id="services-title"
        />
        <div className="menu-layout">
          <CategoryTabs
            categories={categories}
            label={
              business.industryPreset === "fitness-instruction"
                ? "Program categories"
                : "Service categories"
            }
            itemLabel="Service details"
          />
        </div>
      </div>
    </section>
  );
}

export function getMenuActions(
  menu: { externalMenuUrl?: string; menuPdf?: string },
  actions: readonly PublicAction[],
): PublicAction[] {
  const externalMenuAction =
    actions.find((action) => action.kind === "view-menu") ||
    (menu.externalMenuUrl
      ? {
          id: "configured-menu-link",
          kind: "view-menu",
          label: "View full menu",
          href: menu.externalMenuUrl,
          ariaLabel: "View full menu",
          icon: "external-link",
          treatment: "text" as const,
          desktop: true,
          mobile: true,
          external: true,
        }
      : undefined);
  const menuPdfAction =
    actions.find((action) => action.kind === "download-menu") ||
    (menu.menuPdf
      ? {
          id: "configured-menu-pdf",
          kind: "download-menu",
          label: "Download menu PDF",
          href: menu.menuPdf,
          ariaLabel: "Download menu PDF",
          icon: "download",
          treatment: "text" as const,
          desktop: true,
          mobile: true,
          external: false,
        }
      : undefined);
  return [externalMenuAction, menuPdfAction].filter(
    (action): action is PublicAction => Boolean(action),
  );
}

export function MenuSection({
  business,
  actions,
}: BusinessSectionProps) {
  if (!("restaurant" in business) || !business.restaurant) return null;
  const categories = business.restaurant.menu.categories
    .map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      items: category.items
        .filter((item) => item.available)
        .map((item) => ({
          name: item.name,
          description: item.description,
          price: item.price,
          image: item.image,
          imageAlt: item.imageAlt,
          labels: item.dietary,
          meta: item.spicy ? ["Spicy"] : undefined,
        })),
    }))
    .filter((category) => category.items.length);
  if (!categories.length) return null;
  const menuActions = getMenuActions(business.restaurant.menu, actions);
  return (
    <section
      className={sectionClass(business, "menu")}
      id="menu"
      aria-labelledby="menu-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="From the kitchen"
          title={heading(business, "menu", "Menu highlights")}
          text="Representative sample selections. Availability and pricing require owner confirmation."
          id="menu-title"
        />
        <div className="menu-layout">
          <CategoryTabs
            categories={categories}
            label="Menu categories"
            itemLabel="Dish details"
          />
        </div>
        {menuActions.length > 0 && (
          <div className="section-actions">
            {menuActions.map((action) => (
              <ActionLink action={action} key={action.id} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function ProductsSection({
  business,
  resolveAction,
}: BusinessSectionProps) {
  if (!("retail" in business) || !business.retail) return null;
  const inquiry = resolveAction(
    Object.entries(business.actions).find(
      ([, action]) => action.kind === "product-inquiry",
    )?.[0],
  );
  const categories = business.retail.categories
    .map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      items: (business.retail?.products || [])
        .filter((product) => product.categoryId === category.id)
        .map((product) => ({
          name: product.name,
          description: product.description,
          price: product.price,
          image: product.image,
          imageAlt: product.imageAlt,
          labels: product.sample ? ["Sample product"] : undefined,
          meta: [
            product.available === "call"
              ? "Call for availability"
              : product.available === "unknown"
                ? "Availability unconfirmed"
                : "Available",
          ],
          action: inquiry,
        })),
    }))
    .filter((category) => category.items.length || category.description);
  if (!categories.length) return null;
  const storeAction = resolveAction(
    Object.entries(business.actions).find(
      ([, action]) => action.kind === "external-store",
    )?.[0],
  );
  return (
    <section
      className={sectionClass(business, "products", true)}
      id="products"
      aria-labelledby="products-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="In store"
          title={heading(business, "products", "Featured styles and categories")}
          text={business.retail.inventoryDisclaimer}
          id="products-title"
        />
        <div className="menu-layout">
          <CategoryTabs
            categories={categories}
            label="Product categories"
            itemLabel="Product details"
            footerAction={storeAction}
          />
        </div>
        {business.retail.featuredBrands?.length && (
          <div className="badge-list" aria-label="Featured brands">
            {business.retail.featuredBrands.map((brand) => (
              <span key={brand}>{brand}</span>
            ))}
          </div>
        )}
        {business.retail.promotion && (
          <p className="hours-notice">{business.retail.promotion}</p>
        )}
      </div>
    </section>
  );
}

export function ServiceDetailsSection({
  business,
}: BusinessSectionProps) {
  const groups = getServiceDetailGroups(business);
  if (!groups.length) return null;
  return (
    <section
      className={sectionClass(business, "service-details", true)}
      id="service-details"
      aria-labelledby="service-details-title"
    >
      <div className="restaurant-container">
        <SectionHeader
          eyebrow="Helpful details"
          title={heading(business, "service-details", "Before you get started")}
          id="service-details-title"
        />
        <div className="business-card-grid">
          {groups.map((group) => (
            <article className="business-card" key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.items.map((item, index) => (
                  <li key={`${group.title}-${index}`}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function firstActionOfKind(
  actions: readonly PublicAction[],
  kind: string,
) {
  return actions.find((action) => action.kind === kind);
}
