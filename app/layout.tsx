import "./globals.css";
import SessionProvider from "@/components/SessionProvider";

export const metadata = {
  title: "Fluxo de Caixa",
  description: "MVP de fluxo de caixa com extrato projetado"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
