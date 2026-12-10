const P: Record<string, React.ReactNode> = {
  telefone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  whatsapp: <><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z" /><path d="M9 8.5c0 3 3 6 6 6l1.3-1.3-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2L9 8.5z" /></>,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" /></>,
  facebook: <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V8z" />,
  tiktok: <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.5 2.5 2 4 4.5 4.2" />,
  pin: <><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  relogio: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  visto: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  casa: <path d="M4 11l8-7 8 7M6 10v9h12v-9M10 19v-5h4v5" />,
  globo: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" /></>,
  recibo: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  utilizador: <><circle cx="12" cy="8" r="4" /><path d="M4 20c1-4 4-6 8-6s7 2 8 6" /></>,
  sair: <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />,
  estrela: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  escudo: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  mais: <path d="M12 5v14M5 12h14" />,
  seta: <path d="M5 12h14M13 6l6 6-6 6" />,
  lapis: <path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3" />,
  mecanico: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6z" />,
  pintor: <><rect x="4" y="3" width="13" height="5" rx="1" /><path d="M17 5.5h3v5h-8v3M11 13.5h2V21h-2z" /></>,
  construcao: <path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6" />,
  lavandaria: <><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="14" r="4" /><path d="M8 6.5h.01M11 6.5h.01" /></>,
  cabeleireiro: <><circle cx="6" cy="7" r="3" /><circle cx="6" cy="17" r="3" /><path d="M8.5 8.5L20 19M8.5 15.5L20 5" /></>,
  canalizador: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />,
  eletricista: <path d="M13 2L5 14h6l-1 8 8-12h-6z" />,
  restaurante: <path d="M6 3v7a2 2 0 0 0 4 0V3M8 3v18M17 3c-2 2-3 5-3 8h3v10" />,
  jardinagem: <path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19c3-5 6-8 10-10" />,
  limpezas: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />,
};

Object.assign(P, {
  barbearia: <><rect x="8" y="3" width="8" height="18" rx="4" /><path d="M8 8l8 4M8 13l8 4" /></>,
  estetica: <path d="M12 3c2.6 3 2.6 6.6 0 10-2.6-3.4-2.6-7 0-10zM12 13c3-3 6.4-3.6 9-2-1.4 3-5 4.4-9 2zM12 13c-3-3-6.4-3.6-9-2 1.4 3 5 4.4 9 2zM12 13v8" />,
  personal: <path d="M6 8v8M3 10v4M18 8v8M21 10v4M6 12h12" />,
  imobiliaria: <><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9M16 7l3 3" /></>,
  fotografia: <><rect x="3" y="7" width="18" height="13" rx="2" /><circle cx="12" cy="13.5" r="3.5" /><path d="M8 7l1.5-3h5L16 7" /></>,
  pastelaria: <><path d="M5 10h12v4a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" /><path d="M17 11h1.5a2 2 0 0 1 0 4H17M9 3c0 2 2 2 2 4M13 3c0 2 2 2 2 4" /></>,
});

export default function Ico({ n, size = 22 }: { n: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {P[n] ?? P.visto}
    </svg>
  );
}
