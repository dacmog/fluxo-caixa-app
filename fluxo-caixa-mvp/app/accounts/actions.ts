"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  bankName: z.string().optional(),
  walletId: z.string().min(1)
});

export async function createAccount(formData: FormData) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string;

  const parsed = schema.safeParse({
    name: String(formData.get("name") ?? ""),
    bankName: String(formData.get("bankName") ?? "") || undefined,
    walletId: String(formData.get("walletId") ?? "")
  });

  if (!parsed.success) {
    throw new Error("Dados inválidos");
  }

  await prisma.account.create({
    data: {
      userId,
      walletId: parsed.data.walletId,
      name: parsed.data.name,
      bankName: parsed.data.bankName ?? null
    }
  });
}
