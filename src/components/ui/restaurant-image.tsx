"use client";

import Image from "next/image";
import { UtensilsCrossed } from "lucide-react";
import { useState } from "react";

type RestaurantImageProps = {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
};

export function RestaurantImage({
  src,
  alt,
  className = "",
  priority = false,
  sizes = "100vw",
}: RestaurantImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const localSrc = src?.startsWith("/") ? src : undefined;

  return (
    <div className={`restaurant-image ${className}`.trim()}>
      {localSrc && localSrc !== failedSrc ? (
        <Image
          src={localSrc}
          alt={alt}
          fill
          preload={priority}
          sizes={sizes}
          onError={() => setFailedSrc(localSrc)}
        />
      ) : (
        <div
          className="restaurant-image__fallback"
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : true}
        >
          <UtensilsCrossed aria-hidden="true" />
          <span>Sample imagery</span>
        </div>
      )}
    </div>
  );
}
