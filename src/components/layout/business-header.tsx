"use client";

import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { ActionIcon } from "@/components/business/action-link";
import {
  actionLinkProps,
  type NavigationItem,
  type PublicAction,
} from "@/components/business/public-types";

export function BusinessHeader({
  name,
  logo,
  wordmark,
  navigation,
  primaryAction,
}: {
  name: string;
  logo?: string;
  wordmark: "text" | "logo" | "both";
  navigation: readonly NavigationItem[];
  primaryAction?: PublicAction;
}) {
  const [open, setOpen] = useState(false);
  const [failedLogo, setFailedLogo] = useState<string>();
  const drawerId = useId();
  const drawer = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const localLogo =
    logo?.startsWith("/") && !logo.startsWith("//") ? logo : undefined;
  const showLogo = Boolean(
    wordmark !== "text" && localLogo && failedLogo !== localLogo,
  );
  const showText = wordmark !== "logo" || !showLogo;

  function openDrawer() {
    drawer.current?.showModal();
    setOpen(true);
  }

  function closeDrawer() {
    drawer.current?.close();
  }

  const primaryActionProps = primaryAction
    ? actionLinkProps(primaryAction)
    : {};

  return (
    <header className="restaurant-header business-header">
      <a className="restaurant-brand" href="#top" aria-label={`${name} home`}>
        {showLogo && localLogo ? (
          <Image
            src={localLogo}
            alt=""
            width={40}
            height={40}
            onError={() => setFailedLogo(localLogo)}
          />
        ) : (
          <span className="restaurant-brand__mark" aria-hidden="true">
            {name.trim().slice(0, 1)}
          </span>
        )}
        {showText && <span>{name}</span>}
      </a>

      <nav className="restaurant-nav" aria-label="Main navigation">
        {navigation.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="restaurant-header__actions">
        {primaryAction?.desktop && (
          <a
            className="restaurant-button restaurant-button--accent restaurant-header__cta"
            href={primaryAction.href}
            aria-label={primaryAction.ariaLabel}
            {...primaryActionProps}
          >
            {primaryAction.label}
            <ActionIcon kind={primaryAction.kind} icon={primaryAction.icon} />
            {primaryAction.external && (
              <span className="sr-only">(opens in a new tab)</span>
            )}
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
        aria-label={`${name} navigation`}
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
        <aside className="restaurant-drawer">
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
            {navigation.map((item, index) => (
              <a key={item.href} href={item.href} onClick={closeDrawer}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {item.label}
              </a>
            ))}
          </nav>
          {primaryAction?.mobile && (
            <a
              className="restaurant-button restaurant-button--accent"
              href={primaryAction.href}
              aria-label={primaryAction.ariaLabel}
              onClick={closeDrawer}
              {...primaryActionProps}
            >
              {primaryAction.label}
              <ActionIcon kind={primaryAction.kind} icon={primaryAction.icon} />
              {primaryAction.external && (
                <span className="sr-only">(opens in a new tab)</span>
              )}
            </a>
          )}
        </aside>
      </dialog>
    </header>
  );
}
