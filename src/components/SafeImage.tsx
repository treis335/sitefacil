"use client";

type SafeImageProps = {
  src: string;
  alt: string;
  className?: string;
  width: number;
  height: number;
  loading?: "eager" | "lazy";
  decoding?: "async" | "auto" | "sync";
};

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 800'%3E%3Cdefs%3E%3ClinearGradient id='g' x2='1' y2='1'%3E%3Cstop stop-color='%23e9e4da'/%3E%3Cstop offset='1' stop-color='%23d8d1c5'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1200' height='800' fill='url(%23g)'/%3E%3Ccircle cx='900' cy='180' r='115' fill='%23fff' fill-opacity='.28'/%3E%3Cpath d='M0 650 330 360l190 170 210-250 470 370v150H0Z' fill='%23b9b1a3' fill-opacity='.55'/%3E%3C/svg%3E";

export default function SafeImage({ src, alt, ...props }: SafeImageProps) {
  return (
    <img
      {...props}
      src={src}
      alt={alt}
      onError={(event) => {
        const image = event.currentTarget;
        if (image.dataset.fallback === "true") return;
        image.dataset.fallback = "true";
        image.src = FALLBACK_IMAGE;
      }}
    />
  );
}
