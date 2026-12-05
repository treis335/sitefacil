import Link from "next/link";
import { MARCA } from "@/lib/config";

export default function Topo() {
  return (
    <header className="topo">
      <div className="wrap topo-in">
        <Link href="/" className="logo"><span className="logo-marca" aria-hidden />{MARCA}</Link>
        <Link href="/#modelos" className="btn btn-sm">Ver modelos</Link>
      </div>
    </header>
  );
}
