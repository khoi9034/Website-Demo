"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useId, useState } from "react";
import { DemoImage } from "@/components/ui/demo-image";

export type GalleryImageView = Readonly<{
  src?: string;
  alt: string;
  caption?: string;
}>;

export function GalleryViewer({
  images,
  label = "Gallery",
}: {
  images: readonly GalleryImageView[];
  label?: string;
}) {
  const [index, setIndex] = useState(0);
  const current = images[index] || images[0];
  const captionId = useId();

  if (!current) return null;

  function move(step: number) {
    setIndex((value) => (value + step + images.length) % images.length);
  }

  return (
    <div className="gallery-viewer" role="group" aria-label={label}>
      <figure aria-describedby={current.caption ? captionId : undefined}>
        <DemoImage
          src={current.src}
          alt={current.alt}
          sizes="(max-width: 700px) 100vw, 70vw"
        />
        {current.caption && (
          <figcaption id={captionId}>{current.caption}</figcaption>
        )}
      </figure>
      {images.length > 1 && (
        <div className="gallery-viewer__controls">
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => move(-1)}
          >
            <ArrowLeft aria-hidden="true" />
          </button>
          <p aria-live="polite">
            <span className="sr-only">Showing image </span>
            {index + 1} / {images.length}
          </p>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => move(1)}
          >
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      )}
      {images.length > 1 && (
        <div className="gallery-viewer__thumbs" aria-label="Choose an image">
          {images.map((image, imageIndex) => (
            <button
              type="button"
              key={`${image.alt}-${imageIndex}`}
              aria-label={`Show image ${imageIndex + 1}: ${image.alt}`}
              aria-current={imageIndex === index ? "true" : undefined}
              onClick={() => setIndex(imageIndex)}
            >
              <DemoImage
                src={image.src}
                alt=""
                sizes="96px"
                sampleLabel={`Sample ${imageIndex + 1}`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function BeforeAfterViewer({
  before,
  after,
  label = "Before and after comparison",
}: {
  before: GalleryImageView;
  after: GalleryImageView;
  label?: string;
}) {
  const [position, setPosition] = useState(50);
  const controlId = useId();

  return (
    <figure className="before-after" aria-label={label}>
      <div className="before-after__stage">
        <DemoImage src={before.src} alt={before.alt} sizes="100vw" />
        <div
          className="before-after__after"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        >
          <DemoImage src={after.src} alt={after.alt} sizes="100vw" />
        </div>
        <span
          className="before-after__divider"
          style={{ left: `${position}%` }}
          aria-hidden="true"
        />
      </div>
      <label htmlFor={controlId}>
        Drag to compare before and after
        <input
          id={controlId}
          type="range"
          min="0"
          max="100"
          value={position}
          onInput={(event) => setPosition(Number(event.currentTarget.value))}
        />
      </label>
      {(before.caption || after.caption) && (
        <figcaption>
          {before.caption || "Before"} / {after.caption || "After"}
        </figcaption>
      )}
    </figure>
  );
}
