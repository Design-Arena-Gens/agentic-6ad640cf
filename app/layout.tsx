import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Homem-Aranha | Mortal com Chute em Chamas',
  description:
    'Uma animação exclusiva do Homem-Aranha executando um mortal para trás com um chute pegando fogo.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
