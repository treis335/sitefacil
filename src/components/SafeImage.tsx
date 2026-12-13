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

export default function SafeImage({ src, alt, ...props }: SafeImageProps) {
  return (
    <img
      {...props}
      src={src}
      alt={alt}
      onError={(event) => {
        event.currentTarget.style.display = "none";
      }}
    />
  );
}
