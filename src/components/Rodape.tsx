import Link from "next/link";
import { MARCA, EMPRESA, IDENTIFICACAO_PENDENTE } from "@/lib/config";
import BotaoCookies from "./BotaoCookies";
import { NICHOS } from "@/lib/nichos";

export default function Rodape() {
  return (
    <footer className="rodape">
      <div className="wrap rodape-grid">
        <div>
          <strong className="rodape-marca">{MARCA}</strong>
          <p>Sites profissionais para negócios locais, prontos em minutos.</p>
        </div>
        <nav aria-label="Produto">
          <h4>Produto</h4>
          <Link href="/modelos">Modelos</Link>
          <Link href="/#como">Como funciona</Link>
          <Link href="/parceiros">Programa de parceiros</Link>
          <Link href="/api">API e integrações</Link>
          <Link href="/ajuda">Centro de ajuda</Link>
        </nav>
        <nav aria-label="Setores">
          <h4>Sites para</h4>
          {NICHOS.slice(0, 6).map((n) => (<Link key={n.slug} href={`/sites-para/${n.slug}`} className="cap">{n.plural.replace(/^empresas de /, "")}</Link>))}
        </nav>
        <nav aria-label="Legal">
          <h4>Legal</h4>
          <Link href="/termos">Termos e Condições</Link>
          <Link href="/privacidade">Política de Privacidade</Link>
          <Link href="/cookies">Política de Cookies</Link>
          <BotaoCookies />
          <a href="https://www.livroreclamacoes.pt" target="_blank" rel="noreferrer">Livro de Reclamações</a>
        </nav>
        <div>
          <h4>Contacto</h4>
          {IDENTIFICACAO_PENDENTE ? (
            <p className="rodape-peq">Identificação legal e contacto de suporte em preparação. Esta informação será publicada antes da abertura comercial.</p>
          ) : (
            <>
              <p>{EMPRESA.email}</p>
              <p className="rodape-peq">{EMPRESA.nome}<br />NIF {EMPRESA.nif}<br />{EMPRESA.morada}</p>
            </>
          )}
        </div>
      </div>
      <div className="wrap rodape-fim"><small>© {new Date().getFullYear()} {MARCA}. Todos os direitos reservados.</small></div>
    </footer>
  );
}
