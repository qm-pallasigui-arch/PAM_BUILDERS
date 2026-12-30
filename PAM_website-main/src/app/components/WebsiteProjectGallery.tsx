import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./ui/dialog";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import type { ProjectPhoto } from "../website/projectPresentation";

export function WebsiteProjectGallery({
  title,
  photos,
}: {
  title: string;
  photos: ProjectPhoto[];
}) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const index = Math.min(selected, photos.length - 1);
  const photo = photos[index];
  if (!photo) return null;
  const move = (delta: number) =>
    setSelected(Math.max(0, Math.min(photos.length - 1, index + delta)));

  return (
    <section aria-label={`${title} photos`} className="site-project-gallery">
      <figure>
        <button
          ref={opener}
          type="button"
          className="site-gallery-open"
          aria-label={`Enlarge photo ${index + 1} of ${title}`}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <ImageWithFallback
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading="eager"
            decoding="async"
            className="site-gallery-image"
          />
          <span className="site-gallery-enlarge">
            <Maximize2 size={16} aria-hidden="true" /> Enlarge photo
          </span>
        </button>
        <figcaption
          className="site-gallery-caption"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="site-photo-count">
            Photo {index + 1} of {photos.length}
          </span>
          <p>{photo.alt}</p>
        </figcaption>
      </figure>
      {photos.length > 1 && (
        <div
          className="site-gallery-thumbnails"
          role="group"
          aria-label="Choose a project photo"
        >
          {photos.map((item, photoIndex) => (
            <button
              key={item.src}
              type="button"
              aria-label={`Show photo ${photoIndex + 1}: ${item.alt}`}
              aria-pressed={index === photoIndex}
              onClick={() => setSelected(photoIndex)}
            >
              <ImageWithFallback
                src={item.src}
                alt=""
                width={item.width}
                height={item.height}
                loading="lazy"
                decoding="async"
              />
              <span>Photo {photoIndex + 1}</span>
            </button>
          ))}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="website-shell site-photo-viewer"
          showCloseButton={false}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            closeButton.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus({ preventScroll: true });
          }}
          onKeyDown={(event) => {
            if (
              event.altKey ||
              event.ctrlKey ||
              event.metaKey ||
              event.shiftKey
            )
              return;
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              move(event.key === "ArrowRight" ? 1 : -1);
            }
          }}
        >
          <div className="site-viewer-heading">
            <DialogTitle>{title}</DialogTitle>
            <DialogClose asChild>
              <button
                ref={closeButton}
                type="button"
                className="site-button site-button-secondary"
              >
                <X size={18} aria-hidden="true" /> Close
              </button>
            </DialogClose>
          </div>
          <DialogDescription className="sr-only">
            Project photo viewer. Use the left and right arrow keys to change
            photos. Press Escape to close.
          </DialogDescription>
          <div className="site-viewer-image">
            <ImageWithFallback
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              decoding="async"
            />
          </div>
          <div
            className="site-viewer-caption"
            aria-live="polite"
            aria-atomic="true"
          >
            <span className="site-photo-count">
              Photo {index + 1} of {photos.length}
            </span>
            <p>{photo.alt}</p>
          </div>
          <div className="site-viewer-controls">
            {photos.length > 1 && (
              <div
                className="site-viewer-navigation"
                role="group"
                aria-label="Photo navigation"
              >
                <button
                  type="button"
                  className="site-button site-button-secondary"
                  disabled={index === 0}
                  onClick={() => move(-1)}
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  className="site-button site-button-secondary"
                  disabled={index === photos.length - 1}
                  onClick={() => move(1)}
                >
                  <span>Next</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
            )}
            <a
              className="site-link"
              href={photo.src}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open original
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
