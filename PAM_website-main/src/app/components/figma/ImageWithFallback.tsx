import { useState, type ImgHTMLAttributes } from "react";

export function ImageWithFallback({
  src,
  alt,
  className,
  onError,
  ...rest
}: ImgHTMLAttributes<HTMLImageElement>) {
  const [failedSrc, setFailedSrc] = useState<string>();

  if (src && failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={`${alt || "Project photo"} — unavailable`}
        className={`flex items-center justify-center bg-gray-100 p-6 text-center text-gray-600 ${className ?? ""}`}
      >
        <p>Photo unavailable.</p>
      </div>
    );
  }

  return (
    <img
      {...rest}
      src={src}
      alt={alt}
      className={className}
      onError={(event) => {
        setFailedSrc(src);
        onError?.(event);
      }}
    />
  );
}
