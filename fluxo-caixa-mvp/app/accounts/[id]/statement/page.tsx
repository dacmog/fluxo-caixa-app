import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopNav } from "@/components/TopNav";
import Link from "next/link";
import { addStatementLine } from "./actions";

function fmtBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function fmtDate(d: Date) {
  return d.toLocaleDateString("pt-BR");
}

export default async function AccountStatementPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string;
  const accountId = params.id;

  const account = await prisma.account.findFirst({
    where: { id: accountId, userId },
    include: { wallet: true }
  });
  if (!account) {
    return (
      <div className="container">
        <TopNav email={session?.user?.email} />
        <p>Conta não encontrada.</p>
        <Link href="/accounts">Voltar</Link>
      </div>
    );
  }

  const snapshot = await prisma.accountBalanceSnapshot.findFirst({
    where: { accountId },
    orderBy: { asOfDate: "desc" }
  });

  const lines = await prisma.statementLine.findMany({
    where: { accountId, userId },
    orderBy: [{ plannedDate: "asc" }, { createdAt: "asc" }]
  });

  const startBalance = snapshot ? Number(snapshot.balance) : 0;
  const startDate = snapshot ? snapshot.asOfDate : new Date();

  let running = startBalance;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

 const rows = lines.map((l: any) => {
    running += Number(l.amount);
    const planned = new Date(l.plannedDate);
    planned.setHours(0, 0, 0, 0);
    const isOverdue = l.status === "PLANNED" && planned < today;

    return {
      id: l.id,
      plannedDate: l.plannedDate,
      description: l.description,
      amount: Number(l.amount),
      status: isOverdue ? "OVERDUE" : l.status,
      runningBalance: running
    };
  });

  return (
    <div className="container">
      <TopNav email={session?.user?.email} />

      <div className="row-between" style={{ marginBottom: 10 }}>
        <div>
          <h1 style={{ marginBottom: 4 }}>Extrato projetado — {account.name}</h1>
          <div className="small">
            Carteira: {account.wallet.name} · Saldo inicial: {fmtBRL(startBalance)} (a partir de {fmtDate(new Date(startDate))})
          </div>
        </div>
        <Link className="btn" href="/accounts">Voltar</Link>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Adicionar previsto</h2>
        <form action={addStatementLine} style={{ display: "grid", gap: 12, gridTemplateColumns: "2fr 1fr 1fr auto", marginBottom: 16 }}>
          <input type="hidden" name="accountId" value={accountId} />
          <input className="input" name="description" placeholder="Descrição (ex.: Condomínio)" required />
          <input className="input" name="plannedDate" type="date" required />
          <input className="input" name="amount" type="number" step="0.01" placeholder="Valor (+/-)" required />
          <button className="btn btn-primary" type="submit">Adicionar</button>
        </form>

        <table className="table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Descrição</th>
              <th>Valor</th>
              <th>Status</th>
              <th>Saldo</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{fmtDate(new Date(r.plannedDate))}</td>
                <td>{r.description}</td>
                <td>{fmtBRL(r.amount)}</td>
                <td>
                  {r.status === "RECONCILED" ? <span className="badge badge-green">Pago</span> : null}
                  {r.status === "PLANNED" ? <span className="badge badge-yellow">Previsto</span> : null}
                  {r.status === "OVERDUE" ? <span className="badge badge-red">Atrasado</span> : null}
                  {r.status === "RESCHEDULED" ? <span className="badge">Reprogramado</span> : null}
                </td>
                <td>{fmtBRL(r.runningBalance)}</td>
              </tr>
            ))}

            {!rows.length ? (
              <tr>
                <td colSpan={5} className="small">Nenhum lançamento ainda. (Próximo passo: criar lançamentos previstos e/ou importar extrato.)</td>
              </tr>
            ) : null}
          </tbody>
        </table>

        <p className="small" style={{ marginBottom: 0 }}>
          Observação: esta tela é o “extrato futuro” (por <strong>data planejada</strong>). Quando você importar o extrato real e conciliar, estas linhas passam para “Pago”.
        </p>
      </div>
    </div>
  );
}
