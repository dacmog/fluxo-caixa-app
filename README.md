# Fluxo de Caixa (MVP) — Web (pt-BR) com Login

Este projeto é um **MVP funcional** para o seu app de fluxo de caixa, com foco em:

- **Extrato projetado por conta** (com saldo rodando), com status **Previsto / Pago / Atrasado / Reprogramado**
- **Login** (NextAuth com credenciais)
- Base pronta para evoluir para:
  - Importação de extrato (CSV/OFX) + conciliação
  - Cartões (fatura aberta/fechada + parcelas)
  - Dashboard (Saldo Livre / “Pode gastar até …” / alertas)

> Banco padrão do MVP: **SQLite** (para rodar local sem dor). Depois dá pra migrar pra Postgres.

---

## 1) Pré-requisitos
- Node.js 18+ (recomendado 20+)
- npm, pnpm ou yarn

---

## 2) Setup rápido

1. Copie o arquivo de exemplo de variáveis de ambiente:

```bash
cp .env.example .env
```

2. Gere o cliente Prisma e rode a migração inicial:

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
```

3. Suba o servidor:

```bash
npm run dev
```

4. Acesse:
- http://localhost:3000

---

## 3) Como usar (MVP)

1. Crie uma conta em **/register**
2. Entre em **/login**
3. Cadastre uma conta em **/accounts**
4. Abra o **Extrato projetado** da conta e adicione lançamentos previstos.

### Como o “extrato futuro” foi modelado
- A tela **Extrato projetado** mostra as linhas pela **data planejada**.
- Se uma linha estiver no passado e ainda não conciliada, aparece como **Atrasado**.
- O saldo rodando começa do último **AccountBalanceSnapshot** (saldo importado/registrado) — no MVP, você ainda não tem a tela de importação.

---

## 4) Próximos passos sugeridos (eu posso te entregar em cima disso)

1) **Importação de extrato** (CSV/OFX) + conciliação automática (valor + janela de datas + descrição)
2) Tela para cadastrar **saldo importado** (AccountBalanceSnapshot)
3) Cartões: fatura aberta/fechada, parcelas e pagamento gerando linha no extrato da conta
4) Dashboard: saldo livre (econômico), indicador “pode gastar até …”, alertas de limite

---

## 5) Estrutura
- `app/` rotas (Next App Router)
- `prisma/schema.prisma` modelos do banco
- `lib/` prisma + auth + password
- `components/` UI simples

---

## Observações
- O login usa **Credentials Provider** (email + senha) com senha hash (bcryptjs).
- Para produção, você deve:
  - usar Postgres
  - configurar `NEXTAUTH_URL` e `NEXTAUTH_SECRET`
  - colocar o app atrás de HTTPS
