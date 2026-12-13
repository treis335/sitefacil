"use client";

export default function HeroPhoto({ src, mobileSrc }: { src: string; mobileSrc?: string }) {
  return (
    <picture className="st-hero-picture">
      {mobileSrc && <source media="(max-width: 719px)" srcSet={mobileSrc} />}
      <img
      className="st-hero-image"
      src={src}
      alt=""
      width={1600}
      height={1000}
      loading="eager"
      fetchPriority="high"
      decoding="async"
      onError={(event) => {
        event.currentTarget.style.display = "none";
        const hero = event.currentTarget.closest<HTMLElement>(".st-hero");
        hero?.classList.add("st-foto-falhou");
        hero?.style.setProperty("--hero-foto", "none");
        hero?.style.setProperty("--hero-foto-m", "none");
      }}
      />
    </picture>
  );
}
