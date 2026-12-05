// Ilustrações vetoriais por tipo de negócio (desenhadas em código: sem direitos de autor, leves e nítidas).
// Usam a cor do site via currentColor / var(--cor).
const C = {
  lavandaria: (
    <g>
      <rect x="70" y="60" width="260" height="250" rx="26" fill="#fff" opacity=".96" />
      <rect x="70" y="60" width="260" height="56" rx="26" fill="var(--esc)" opacity=".14" />
      <circle cx="108" cy="88" r="9" fill="var(--cor)" /><circle cx="136" cy="88" r="9" fill="var(--cor)" opacity=".5" />
      <rect x="236" y="79" width="68" height="18" rx="9" fill="var(--cor)" opacity=".25" />
      <circle cx="200" cy="205" r="76" fill="var(--esc)" opacity=".18" />
      <circle cx="200" cy="205" r="62" fill="#e8f7fb" stroke="var(--cor)" strokeWidth="8" />
      <path d="M148 205c14-18 26 18 40 0s26 18 40 0 18 12 24 4" fill="none" stroke="var(--cor)" strokeWidth="7" strokeLinecap="round" opacity=".8" />
      <circle cx="176" cy="188" r="7" fill="#fff" opacity=".9" /><circle cx="224" cy="226" r="5" fill="#fff" opacity=".9" />
      <g fill="#fff" opacity=".85"><circle cx="360" cy="110" r="14" /><circle cx="388" cy="150" r="8" /><circle cx="345" cy="170" r="6" /><circle cx="40" cy="190" r="12" /><circle cx="28" cy="230" r="6" /></g>
      <path d="M310 330c0-34 26-48 26-76h50c0 28 26 42 26 76z" transform="translate(-60 -10) scale(.9)" fill="#fff" opacity=".9" />
    </g>
  ),
  construcao: (
    <g>
      <rect x="40" y="318" width="340" height="14" rx="7" fill="#000" opacity=".18" />
      <path d="M92 318V170l108-84 108 84v148z" fill="#fff" opacity=".96" />
      <path d="M78 176l122-96 122 96" fill="none" stroke="var(--esc)" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="170" y="226" width="60" height="92" rx="6" fill="var(--cor)" />
      <circle cx="218" cy="274" r="4" fill="#fff" />
      <rect x="112" y="196" width="40" height="40" rx="4" fill="var(--cor)" opacity=".25" /><rect x="248" y="196" width="40" height="40" rx="4" fill="var(--cor)" opacity=".25" />
      <path d="M340 318V120M340 120h54M340 140l54-20" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".9" />
      <path d="M394 120v36" stroke="#fff" strokeWidth="4" opacity=".9" /><rect x="384" y="156" width="20" height="14" rx="3" fill="#fff" />
      <g fill="#fff" opacity=".85"><rect x="36" y="290" width="34" height="14" rx="3" /><rect x="44" y="274" width="34" height="14" rx="3" /></g>
    </g>
  ),
  mecanico: (
    <g>
      <rect x="30" y="318" width="360" height="12" rx="6" fill="#000" opacity=".18" />
      <path d="M52 286c0-22 12-34 34-38l36-48c8-10 18-14 30-14h92c14 0 24 4 34 14l38 44c22 4 38 16 38 42v8H52z" fill="#fff" opacity=".97" />
      <path d="M142 204l22-28h82l30 28z" fill="var(--cor)" opacity=".28" />
      <rect x="300" y="262" width="32" height="14" rx="7" fill="var(--cor)" /><rect x="64" y="262" width="22" height="14" rx="7" fill="#fbbf24" />
      <circle cx="132" cy="296" r="34" fill="#1f2937" /><circle cx="132" cy="296" r="15" fill="#e5e7eb" /><circle cx="132" cy="296" r="5" fill="#1f2937" />
      <circle cx="290" cy="296" r="34" fill="#1f2937" /><circle cx="290" cy="296" r="15" fill="#e5e7eb" /><circle cx="290" cy="296" r="5" fill="#1f2937" />
      <g transform="translate(330 70)" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" opacity=".9"><path d="M20 10a26 26 0 0 0-34 33L-52 92l14 14 49-49A26 26 0 0 0 44 22l-16 16-14-4-4-14z" /></g>
      <g fill="#fff" opacity=".8"><circle cx="60" cy="90" r="9" /><circle cx="92" cy="60" r="5" /></g>
    </g>
  ),
  pintor: (
    <g>
      <rect x="60" y="70" width="210" height="250" rx="12" fill="#fff" opacity=".96" />
      <rect x="60" y="70" width="210" height="140" fill="var(--cor)" opacity=".28" />
      <path d="M60 210h210" stroke="var(--esc)" strokeWidth="5" opacity=".35" />
      <rect x="84" y="226" width="60" height="64" rx="6" fill="var(--cor)" opacity=".18" /><rect x="178" y="226" width="64" height="64" rx="6" fill="var(--cor)" opacity=".18" />
      <rect x="290" y="130" width="92" height="30" rx="8" fill="var(--esc)" transform="rotate(-18 336 145)" />
      <rect x="300" y="160" width="76" height="14" rx="4" fill="#fff" transform="rotate(-18 336 145)" opacity=".9" />
      <path d="M336 168l-10 54" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".9" />
      <rect x="318" y="220" width="22" height="86" rx="8" fill="#fff" />
      <path d="M270 100h14v84h-14z" fill="var(--cor)" opacity=".5" />
      <g opacity=".95"><circle cx="352" cy="262" r="12" fill="#fff" /><circle cx="384" cy="292" r="9" fill="#fff" opacity=".8" /><circle cx="48" cy="300" r="10" fill="#fff" opacity=".7" /></g>
    </g>
  ),
};

export default function Cena({ tipo, className }: { tipo: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 420 340" role="img" aria-label={`Ilustração: ${tipo}`} preserveAspectRatio="xMidYMid meet">
      <circle cx="210" cy="170" r="150" fill="#fff" opacity=".08" />
      {C[tipo as keyof typeof C] ?? C.construcao}
    </svg>
  );
}
