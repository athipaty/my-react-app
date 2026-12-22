import { useState } from "react";

export default function ImageWithLoader({
  src,
  alt = "",
  onClick,
  wrapperClass = "",
  imgClass = "",
  loading = "lazy",  // changed from "eager"
  rounded = "rounded",
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const error = failed || !src; // no src never fires load/error, so it would spin forever

  return (
    <div
      className={`relative overflow-hidden ${rounded} ${wrapperClass}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      aria-label={onClick ? `Open ${alt}` : undefined}
    >
      {/* Skeleton */}
      {!loaded && !error && (
        <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 animate-pulse" />
      )}

      {/* Spinner */}
      {!loaded && !error && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-6 w-6 border-2 border-gray-300 dark:border-gray-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Error fallback */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700">
          <span className="text-xl opacity-60" role="img" aria-label="No photo">🍽️</span>
        </div>
      )}

      {/* Image */}
      {!error && (
        <img
          src={src}
          alt={alt}
          decoding="async"
          loading={loading}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`
            ${imgClass}
            ${rounded}
            transition-opacity duration-150
            ${loaded ? "opacity-100" : "opacity-0"}
          `}
        />
      )}
    </div>
  );
}
