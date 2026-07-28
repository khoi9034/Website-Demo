"use client";

import { ExternalLink } from "lucide-react";
import { useId, useState } from "react";
import {
  ActionIcon,
  ActionLink,
} from "@/components/business/action-link";
import {
  actionLinkProps,
  type PublicAction,
} from "@/components/business/public-types";
import { DemoImage } from "@/components/ui/demo-image";

export type CatalogItemView = Readonly<{
  name: string;
  description?: string;
  price?: string;
  image?: string;
  imageAlt?: string;
  labels?: readonly string[];
  meta?: readonly string[];
  action?: PublicAction;
}>;

export type CatalogCategoryView = Readonly<{
  id: string;
  name: string;
  description?: string;
  items: readonly CatalogItemView[];
}>;

function safeId(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-");
}

export function CategoryTabs({
  categories,
  label,
  itemLabel = "Item details",
  footerAction,
}: {
  categories: readonly CatalogCategoryView[];
  label: string;
  itemLabel?: string;
  footerAction?: PublicAction;
}) {
  const [activeId, setActiveId] = useState(categories[0]?.id);
  const tabSetId = useId();
  const active =
    categories.find((category) => category.id === activeId) || categories[0];

  if (!active) return null;

  return (
    <>
      <div className="menu-tabs" role="tablist" aria-label={label}>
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
              aria-controls={`${tabSetId}-panel-${categoryId}`}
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
        {categories.map((category) => {
          const selected = category.id === active.id;
          const categoryId = safeId(category.id);
          return (
            <div
              className="menu-panel"
              role="tabpanel"
              id={`${tabSetId}-panel-${categoryId}`}
              aria-labelledby={`${tabSetId}-tab-${categoryId}`}
              hidden={!selected}
              key={category.id}
            >
              {category.description && (
                <p className="menu-panel__description">
                  {category.description}
                </p>
              )}
              <div className="menu-list">
                {category.items.map((item, index) => (
                  <article className="menu-item" key={`${item.name}-${index}`}>
                    {item.image && (
                      <DemoImage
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
                      {Boolean(item.labels?.length || item.meta?.length) && (
                        <div
                          className="menu-item__labels"
                          aria-label={itemLabel}
                        >
                          {[...(item.labels || []), ...(item.meta || [])].map(
                            (detail) => (
                              <span key={detail}>{detail}</span>
                            ),
                          )}
                        </div>
                      )}
                      {item.action && (
                        <ActionLink
                          action={item.action}
                          className="menu-item__action"
                        />
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}

        {footerAction && (
          <a
            className="restaurant-text-link"
            href={footerAction.href}
            aria-label={footerAction.ariaLabel}
            {...actionLinkProps(footerAction)}
          >
            {footerAction.label}
            <ActionIcon kind={footerAction.kind} icon={footerAction.icon} />
            {footerAction.external && (
              <>
                {footerAction.icon !== "external-link" && (
                  <ExternalLink
                    className="action-external-icon"
                    aria-hidden="true"
                    size={16}
                  />
                )}
                <span className="sr-only">(opens in a new tab)</span>
              </>
            )}
          </a>
        )}
      </div>
    </>
  );
}
