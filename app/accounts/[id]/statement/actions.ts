"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  accountId: z.string().min(1),
  description: z.string().min(1),
  amount: z.coerce.number(),
  plannedDate: z.string().min(1)
});

export async function addStatementLine(formData: FormData) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string;

  const raw = {
    accountId: String(formData.get("accountId") ?? ""),
    description: String(formData.get("description") ?? ""),
    amount: formData.get("amount"),
    plannedDate: String(formData.get("plannedDate") ?? "")
  };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new Error("Dados inválidos");

  const account = await prisma.account.findFirst({
    where: { id: parsed.data.accountId, userId },
    select: { id: true, walletId: true }
  });
  if (!account) throw new Error("Conta inválida");

  await prisma.statementLine.create({
    data: {
      userId,
      walletId: account.walletId,
      accountId: account.id,
      description: parsed.data.description,
      amount: parsed.data.amount,
      plannedDate: new Date(parsed.data.plannedDate)
    }
  });
}
