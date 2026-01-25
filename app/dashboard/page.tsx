import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopNav } from "@/components/TopNav";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string;

  const accounts = await prisma.account.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" }
  });

  return (
    <div className="container">
      <TopNav email={session?.user?.email} />

      <h1>Dashboard</h1>
      <p className="small">
        MVP: aqui vão entrar o <strong>Saldo Livre</strong>, o indicador “pode gastar até…” e alertas.
      </p>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Atalhos</h2>
        <div style={{ display: "grid", gap: 8 }}>
          <Link className="btn" href="/accounts">Ver contas (extrato projetado)</Link>
          <Link className="btn" href="/cards">Ver cartões</Link>
        </div>
      </div>

      {accounts.length ? (
        <div style={{ marginTop: 16 }}>
          <h2>Suas contas</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {accounts.map((a) => (
              <div key={a.id} className="card row-between">
                <div>
                  <div><strong>{a.name}</strong></div>
                  <div className="small">{a.bankName ?? ""}</div>
                </div>
                <Link className="btn" href={`/accounts/${a.id}/statement`}>Extrato projetado</Link>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 16 }} className="card">
          <p>Você ainda não cadastrou contas. Vá em <Link href="/accounts">Contas</Link> para criar.</p>
        </div>
      )}
    </div>
  );
}
