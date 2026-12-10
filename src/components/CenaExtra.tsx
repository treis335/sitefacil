// Ilustrações dos modelos novos (desenhadas em código: sem direitos de autor e leves).
import type { ReactElement } from "react";

export const CENAS_EXTRA: Record<string, ReactElement> = {
  barbearia: (
    <g>
      <rect x="40" y="318" width="340" height="14" rx="7" fill="#000" opacity=".18" />
      <defs><clipPath id="bpc"><rect x="170" y="62" width="80" height="228" rx="40" /></clipPath></defs>
      <rect x="170" y="62" width="80" height="228" rx="40" fill="#fff" opacity=".97" />
      <g clipPath="url(#bpc)"><path d="M150 110l120-40v40l-120 40zM150 180l120-40v40l-120 40zM150 250l120-40v40l-120 40zM150 320l120-40v40l-120 40z" fill="var(--cor)" opacity=".85" /></g>
      <rect x="158" y="42" width="104" height="26" rx="13" fill="var(--esc)" /><rect x="158" y="284" width="104" height="26" rx="13" fill="var(--esc)" />
      <g transform="rotate(-24 100 230)"><rect x="52" y="220" width="112" height="22" rx="9" fill="#fff" /><rect x="140" y="212" width="58" height="12" rx="5" fill="#fff" opacity=".6" /></g>
      <g transform="rotate(16 320 230)"><rect x="268" y="216" width="112" height="28" rx="7" fill="#fff" /><g fill="var(--cor)" opacity=".5"><rect x="278" y="232" width="6" height="16" rx="3" /><rect x="294" y="232" width="6" height="16" rx="3" /><rect x="310" y="232" width="6" height="16" rx="3" /><rect x="326" y="232" width="6" height="16" rx="3" /><rect x="342" y="232" width="6" height="16" rx="3" /><rect x="358" y="232" width="6" height="16" rx="3" /></g></g>
      <g fill="#fff"><path d="M340 70l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" /><path d="M80 90l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" opacity=".8" /></g>
    </g>
  ),
  estetica: (
    <g>
      <ellipse cx="210" cy="318" rx="130" ry="12" fill="#000" opacity=".16" />
      <ellipse cx="210" cy="296" rx="92" ry="22" fill="#fff" opacity=".95" />
      <ellipse cx="210" cy="272" rx="68" ry="19" fill="#fff" opacity=".85" />
      <ellipse cx="210" cy="252" rx="46" ry="14" fill="var(--cor)" opacity=".65" />
      <path d="M210 246C176 206 176 150 210 98c34 52 34 108 0 148z" fill="#fff" />
      <path d="M208 248C164 238 122 202 112 146c42 4 82 38 98 102z" fill="#fff" opacity=".92" />
      <path d="M212 248c44-10 86-46 96-102-42 4-82 38-98 102z" fill="#fff" opacity=".92" />
      <path d="M206 250c-40 4-84-10-112-52 40-12 86 4 112 52z" fill="#fff" opacity=".78" />
      <path d="M214 250c40 4 84-10 112-52-40-12-86 4-112 52z" fill="#fff" opacity=".78" />
      <path d="M210 232c-12-26-12-56 0-84" fill="none" stroke="var(--cor)" strokeWidth="5" strokeLinecap="round" opacity=".35" />
      <g fill="#fff"><circle cx="84" cy="96" r="10" opacity=".8" /><circle cx="344" cy="120" r="14" opacity=".7" /><path d="M330 60l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" /></g>
    </g>
  ),
  personal: (
    <g>
      <rect x="40" y="318" width="340" height="14" rx="7" fill="#000" opacity=".18" />
      <g transform="rotate(-16 210 180)">
        <rect x="118" y="170" width="184" height="22" rx="11" fill="#fff" />
        <rect x="94" y="116" width="34" height="130" rx="11" fill="#fff" /><rect x="64" y="138" width="32" height="86" rx="10" fill="#fff" opacity=".8" />
        <rect x="292" y="116" width="34" height="130" rx="11" fill="#fff" /><rect x="324" y="138" width="32" height="86" rx="10" fill="#fff" opacity=".8" />
        <rect x="102" y="136" width="9" height="90" rx="4" fill="var(--cor)" opacity=".55" /><rect x="309" y="136" width="9" height="90" rx="4" fill="var(--cor)" opacity=".55" />
      </g>
      <path d="M36 300h90l18-38 26 70 22-52 16 20h176" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity=".92" />
      <g fill="#fff"><circle cx="340" cy="70" r="12" opacity=".7" /><path d="M80 70l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" /></g>
    </g>
  ),
  imobiliaria: (
    <g>
      <rect x="40" y="318" width="340" height="14" rx="7" fill="#000" opacity=".18" />
      <path d="M100 318V172l112-90 112 90v146z" fill="#fff" opacity=".97" />
      <path d="M86 178l126-100 126 100" fill="none" stroke="var(--esc)" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="182" y="232" width="60" height="86" rx="6" fill="var(--cor)" /><circle cx="230" cy="278" r="4" fill="#fff" />
      <rect x="116" y="196" width="44" height="44" rx="5" fill="var(--cor)" opacity=".25" /><rect x="264" y="196" width="44" height="44" rx="5" fill="var(--cor)" opacity=".25" />
      <path d="M362 318V150" stroke="#fff" strokeWidth="8" strokeLinecap="round" /><rect x="326" y="104" width="84" height="54" rx="9" fill="#fff" />
      <rect x="338" y="118" width="60" height="8" rx="4" fill="var(--cor)" /><rect x="338" y="134" width="38" height="8" rx="4" fill="var(--cor)" opacity=".5" />
      <g transform="translate(24 120) rotate(-22)"><circle cx="30" cy="30" r="22" fill="none" stroke="#fff" strokeWidth="10" /><path d="M50 36h62M92 36v22M108 36v16" stroke="#fff" strokeWidth="10" strokeLinecap="round" /></g>
    </g>
  ),
  fotografia: (
    <g>
      <rect x="40" y="322" width="340" height="12" rx="6" fill="#000" opacity=".18" />
      <rect x="66" y="124" width="288" height="190" rx="30" fill="#fff" opacity=".97" />
      <path d="M142 124l16-36h104l16 36z" fill="#fff" opacity=".9" />
      <rect x="84" y="142" width="64" height="16" rx="8" fill="var(--cor)" opacity=".4" /><circle cx="318" cy="150" r="9" fill="var(--cor)" opacity=".5" />
      <circle cx="210" cy="222" r="78" fill="var(--esc)" opacity=".22" /><circle cx="210" cy="222" r="60" fill="var(--cor)" /><circle cx="210" cy="222" r="38" fill="#0b1220" opacity=".55" /><circle cx="194" cy="206" r="11" fill="#fff" opacity=".9" />
      <g transform="rotate(12 360 80)"><rect x="326" y="26" width="72" height="88" rx="7" fill="#fff" opacity=".92" /><rect x="334" y="34" width="56" height="54" rx="4" fill="var(--cor)" opacity=".35" /></g>
      <g transform="rotate(-10 60 90)"><rect x="24" y="44" width="64" height="78" rx="7" fill="#fff" opacity=".85" /><rect x="31" y="51" width="50" height="48" rx="4" fill="var(--esc)" opacity=".3" /></g>
    </g>
  ),
  pastelaria: (
    <g>
      <ellipse cx="210" cy="322" rx="150" ry="11" fill="#000" opacity=".16" />
      <path d="M88 196h156v52a62 62 0 0 1-62 62h-32a62 62 0 0 1-62-62z" fill="#fff" opacity=".97" />
      <path d="M244 212h22a32 32 0 0 1 0 64h-28" fill="none" stroke="#fff" strokeWidth="15" strokeLinecap="round" opacity=".97" />
      <ellipse cx="166" cy="196" rx="78" ry="12" fill="var(--esc)" opacity=".75" />
      <path d="M122 164c-16-18 16-30 0-50M166 164c-16-18 16-30 0-50M210 164c-16-18 16-30 0-50" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".85" />
      <rect x="74" y="306" width="186" height="14" rx="7" fill="#fff" opacity=".85" />
      <path d="M284 280c6-46 36-70 72-70 22 0 38 10 44 26-12 4-20 16-24 30 8 6 12 16 8 24-24 4-40-6-48-20-14 14-34 22-58 10z" fill="#fff" opacity=".96" />
      <g fill="none" stroke="var(--cor)" strokeWidth="5" strokeLinecap="round" opacity=".5"><path d="M322 226c-8 16-8 34-2 48" /><path d="M346 222c-6 18-4 34 4 46" /><path d="M370 232c-2 14 2 26 8 34" /></g>
    </g>
  ),
};
