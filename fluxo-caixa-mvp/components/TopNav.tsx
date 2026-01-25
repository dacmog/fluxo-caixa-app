"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";

export function TopNav({ email }: { email?: string | null }) {
  return (
    <div className="row-between" style={{ marginBottom: 16 }}>
      <div className="row" style={{ gap: 16 }}>
        <strong>Fluxo de Caixa</strong>
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/accounts">Contas</Link>
        <Link href="/cards">Cartões</Link>
      </div>
      <div className="row" style={{ gap: 10 }}>
        <span className="small">{email ?? ""}</span>
        <button className="btn" onClick={() => signOut({ callbackUrl: "/login" })}>
          Sair
        </button>
      </div>
    </div>
  );
}
