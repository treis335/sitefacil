"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

// Botão fixo no telemóvel, que aparece depois de o visitante descer um pouco na página.
export default function BarraCta({ texto }: { texto: string }) {
  const [ver, setVer] = useState(false);
  useEffect(() => {
    const f = () => setVer(window.scrollY > 700);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <div className={`f-sticky${ver ? " on" : ""}`}>
      <Link href="/modelos" className="btn btn-grande">{texto}</Link>
    </div>
  );
}
