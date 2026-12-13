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
        const hero = event.currentTarget.closest<HTMLElement>(".st-hero");
        hero?.classList.add("st-foto-falhou");
        hero?.style.setProperty("--hero-foto", "none");
        hero?.style.setProperty("--hero-foto-m", "none");
      }}
    />
  );
}
