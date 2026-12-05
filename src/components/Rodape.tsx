import { MARCA } from "@/lib/config";

export default function Rodape() {
  return (
    <footer className="rodape">
      <div className="wrap">
        <strong>{MARCA}</strong>
        <p>Sites profissionais para negócios locais, prontos em minutos.</p>
        <small>© {new Date().getFullYear()} {MARCA}. Todos os direitos reservados.</small>
      </div>
    </footer>
  );
}
