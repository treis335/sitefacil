"use client";

export default function HeroPhoto({ src }: { src: string }) {
  return (
    <img
      className="st-hero-image"
      src={src}
      alt=""
      width={1600}
      height={1000}
      loading="eager"
      decoding="async"
      onError={(event) => {
        event.currentTarget.style.display = "none";
        event.currentTarget.closest(".st-hero")?.classList.add("st-foto-falhou");
      }}
    />
  );
}
