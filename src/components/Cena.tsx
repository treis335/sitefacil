// Ilustrações vetoriais por tipo de negócio (desenhadas em código: sem direitos de autor, leves e nítidas).
// Usam a cor do site via currentColor / var(--cor).
import { CENAS_EXTRA } from "./CenaExtra";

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
  cabeleireiro: (
    <g>
      <ellipse cx="190" cy="150" rx="94" ry="114" fill="#fff" opacity=".97" />
      <ellipse cx="190" cy="150" rx="76" ry="96" fill="var(--cor)" opacity=".22" />
      <path d="M150 130c18-22 52-22 70 0" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".9" />
      <rect x="176" y="258" width="28" height="64" rx="12" fill="#fff" />
      <g transform="translate(318 200) rotate(-28)" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round"><circle cx="0" cy="74" r="18" /><circle cx="34" cy="74" r="18" /><path d="M2 54L34-66M32 54L0-66" /></g>
      <g transform="translate(40 262)"><rect width="104" height="28" rx="7" fill="#fff" opacity=".95" /><g stroke="var(--cor)" strokeWidth="4" opacity=".6"><path d="M14 8v14M28 8v14M42 8v14M56 8v14M70 8v14M84 8v14" /></g></g>
      <g fill="#fff"><path d="M345 70l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" /><path d="M60 92l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" opacity=".8" /></g>
    </g>
  ),
  canalizador: (
    <g>
      <rect x="40" y="118" width="226" height="42" rx="12" fill="#fff" opacity=".97" />
      <rect x="230" y="118" width="42" height="120" rx="12" fill="#fff" opacity=".97" />
      <rect x="216" y="232" width="70" height="26" rx="9" fill="#fff" />
      <rect x="140" y="92" width="14" height="30" fill="var(--esc)" /><rect x="114" y="80" width="66" height="16" rx="8" fill="var(--esc)" />
      <rect x="64" y="110" width="14" height="58" rx="5" fill="var(--cor)" opacity=".4" /><rect x="190" y="110" width="14" height="58" rx="5" fill="var(--cor)" opacity=".4" />
      <g fill="#fff"><path d="M251 276c-12 18-12 28 0 28s12-10 0-28z" /><path d="M251 312c-7 11-7 17 0 17s7-6 0-17z" opacity=".7" /></g>
      <path d="M60 300c30-16 60 16 90 0s60 16 90 0" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".5" />
      <g fill="#fff" opacity=".75"><circle cx="340" cy="150" r="10" /><circle cx="366" cy="190" r="6" /><circle cx="50" cy="60" r="8" /></g>
    </g>
  ),
  eletricista: (
    <g>
      <g stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".75"><path d="M210 12v28M110 44l18 22M310 44l-18 22M52 120l28 8M368 120l-28 8" /></g>
      <circle cx="210" cy="148" r="96" fill="#fff" opacity=".97" />
      <path d="M228 78l-56 88h40l-14 70 62-98h-42z" fill="var(--cor)" />
      <rect x="170" y="238" width="80" height="18" rx="9" fill="#fff" /><rect x="180" y="262" width="60" height="18" rx="9" fill="#fff" opacity=".85" /><rect x="194" y="286" width="32" height="16" rx="8" fill="#fff" opacity=".7" />
      <path d="M60 310c40-30 60 20 100-10" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".6" />
    </g>
  ),
  restaurante: (
    <g>
      <circle cx="210" cy="190" r="118" fill="#fff" opacity=".97" />
      <circle cx="210" cy="190" r="88" fill="var(--cor)" opacity=".16" />
      <circle cx="210" cy="190" r="62" fill="#fff" stroke="var(--cor)" strokeWidth="6" />
      <path d="M190 160c14 10 30 8 40 26-18 4-34 12-48 8z" fill="var(--cor)" opacity=".5" />
      <g fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".9"><path d="M188 58c-14 16 14 24 0 42M212 50c-14 16 14 24 0 42M236 58c-14 16 14 24 0 42" /></g>
      <g stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none"><path d="M40 110v62M56 110v62M72 110v62M40 172c0 20 32 20 32 0M56 192v128" /><path d="M370 110c-26 22-26 82-8 102v108" strokeWidth="11" /></g>
    </g>
  ),
  jardinagem: (
    <g>
      <circle cx="350" cy="80" r="34" fill="#fff" opacity=".92" />
      <g stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".7"><path d="M350 28v12M350 120v12M298 80h12M390 80h12M313 43l8 8M379 109l8 8M387 43l-8 8M321 109l-8 8" /></g>
      <path d="M142 262h136l-16 62h-104z" fill="#fff" opacity=".97" /><rect x="132" y="248" width="156" height="20" rx="8" fill="var(--esc)" />
      <path d="M210 250V120" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="164" cy="176" rx="52" ry="24" transform="rotate(-32 164 176)" fill="#fff" opacity=".97" />
      <ellipse cx="258" cy="150" rx="52" ry="24" transform="rotate(32 258 150)" fill="#fff" opacity=".97" />
      <path d="M210 120c-34-18-36-62 0-84 36 22 34 66 0 84z" fill="#fff" />
      <path d="M210 112V52" stroke="var(--cor)" strokeWidth="5" opacity=".35" strokeLinecap="round" />
      <path d="M40 324c20-30 24-30 44 0M70 324c10-20 18-20 26 0M320 324c14-26 22-26 36 0" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".7" />
    </g>
  ),
  limpezas: (
    <g>
      <path d="M118 170h184l-18 150H136z" fill="#fff" opacity=".97" />
      <rect x="128" y="226" width="164" height="30" fill="var(--cor)" opacity=".25" />
      <path d="M118 170c-6-30 24-46 40-36 16-26 56-26 66-4 24-14 60 4 56 40z" fill="#fff" opacity=".98" />
      <path d="M130 170c10-70 50-96 80-96s70 26 80 96" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".55" />
      <g fill="none" stroke="#fff" strokeWidth="5" opacity=".9"><circle cx="330" cy="96" r="22" /><circle cx="364" cy="150" r="12" /><circle cx="80" cy="120" r="16" /><circle cx="52" cy="190" r="8" /></g>
      <g fill="#fff"><path d="M290 40l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" /><path d="M120 50l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" opacity=".8" /></g>
    </g>
  ),
};

export default function Cena({ tipo, className }: { tipo: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 420 340" role="img" aria-label={`Ilustração: ${tipo}`} preserveAspectRatio="xMidYMid meet">
      <circle cx="210" cy="170" r="150" fill="#fff" opacity=".08" />
      {C[tipo as keyof typeof C] ?? CENAS_EXTRA[tipo] ?? C.construcao}
    </svg>
  );
}
