import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopNav } from "@/components/TopNav";

export default async function CardsPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string;

  const cards = await prisma.creditCard.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });

  return (
    <div className="container">
      <TopNav email={session?.user?.email} />
      <h1>Cartões</h1>
      <p className="small">MVP: aqui entra fatura aberta/fechada, parcelas e limite pessoal. (Estrutura de dados já está preparada.)</p>

      <div className="card">
        {cards.length ? (
          <ul>
            {cards.map((c) => (
              <li key={c.id}>
                <strong>{c.name}</strong> — limite {Number(c.limit).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </li>
            ))}
          </ul>
        ) : (
          <p className="small">Nenhum cartão cadastrado ainda.</p>
        )}
      </div>
    </div>
  );
}
