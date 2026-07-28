export type PublicAction = Readonly<{
  id: string;
  kind: string;
  label: string;
  href: string;
  icon?: string;
  ariaLabel?: string;
  treatment: "primary" | "secondary" | "text";
  desktop: boolean;
  mobile: boolean;
  external: boolean;
}>;

export type NavigationItem = Readonly<{
  label: string;
  href: `#${string}`;
}>;

export type ActionResolver = (id?: string) => PublicAction | undefined;

export function actionLinkProps(
  action: Pick<PublicAction, "external" | "href" | "kind">,
) {
  return {
    ...(action.external
      ? { target: "_blank" as const, rel: "noopener noreferrer" }
      : {}),
    ...(action.kind === "download-menu" && action.href.startsWith("/")
      ? { download: true as const }
      : {}),
  };
}
