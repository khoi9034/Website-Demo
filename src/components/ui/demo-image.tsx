"use client";

import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { useState } from "react";

type DemoImageProps = {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  sampleLabel?: string;
};

export function DemoImage({
  src,
  alt,
  className = "",
  priority = false,
  sizes = "100vw",
  sampleLabel = "Sample imagery",
}: DemoImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const localSrc =
    src?.startsWith("/") && !src.startsWith("//") ? src : undefined;
  const isSample = alt.startsWith("Sample concept image:");

  return (
    <div
      className={`restaurant-image demo-image ${className}`.trim()}
      data-sample={isSample ? "true" : undefined}
    >
      {localSrc && localSrc !== failedSrc ? (
        <Image
          src={localSrc}
          alt={alt}
          fill
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          sizes={sizes}
          onError={() => setFailedSrc(localSrc)}
        />
      ) : (
        <div
          className="restaurant-image__fallback demo-image__fallback"
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : true}
        >
          <ImageIcon aria-hidden="true" />
          <span>{sampleLabel}</span>
        </div>
      )}
      {isSample && localSrc && localSrc !== failedSrc && (
        <span className="demo-image__sample-label">Sample concept imagery</span>
      )}
    </div>
  );
}
