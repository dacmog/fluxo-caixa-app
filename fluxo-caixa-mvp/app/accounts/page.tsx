import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopNav } from "@/components/TopNav";
import Link from "next/link";
import { createAccount } from "./actions";

export default async function AccountsPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string;

  const wallets = await prisma.wallet.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
  const accounts = await prisma.account.findMany({ where: { userId }, include: { wallet: true }, orderBy: { createdAt: "asc" } });

  return (
    <div className="container">
      <TopNav email={session?.user?.email} />
      <h1>Contas</h1>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Nova conta</h2>
        <form action={createAccount} style={{ display: "grid", gap: 12, gridTemplateColumns: "2fr 2fr 1fr auto" }}>
          <input className="input" name="name" placeholder="Nome (ex.: Itaú)" required />
          <input className="input" name="bankName" placeholder="Banco (opcional)" />
          <select className="input" name="walletId" required defaultValue={wallets[0]?.id ?? ""}>
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
          <button className="btn btn-primary" type="submit">Criar</button>
        </form>
        <p className="small" style={{ marginBottom: 0, marginTop: 10 }}>
          Dica: depois você vai importar o saldo/extrato para começar o saldo rodando.
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Lista</h2>
        {accounts.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>Conta</th>
                <th>Carteira</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.name}</strong>
                    <div className="small">{a.bankName ?? ""}</div>
                  </td>
                  <td>{a.wallet.name}</td>
                  <td style={{ textAlign: "right" }}>
                    <Link className="btn" href={`/accounts/${a.id}/statement`}>Extrato projetado</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="small">Nenhuma conta ainda.</p>
        )}
      </div>
    </div>
  );
}
