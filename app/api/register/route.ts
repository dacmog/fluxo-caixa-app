import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

const schema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email(),
  password: z.string().min(6)
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email já cadastrado" }, { status: 409 });
  }

  const user = await prisma.user.create({
    data: {
      name: name ?? null,
      email,
      password: await hashPassword(password)
    },
    select: { id: true }
  });

  // cria uma carteira padrão pra começar
  await prisma.wallet.create({
    data: {
      userId: user.id,
      name: "Pessoal",
      includeInFreeBalance: true
    }
  });

  return NextResponse.json({ ok: true });
}
