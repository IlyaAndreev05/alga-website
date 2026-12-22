import './globals.css';
import DialogBackdrop from '@/components/DialogBackdrop';
import { Header, Footer } from '@/components/Shell';
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  title: 'АЛГА — фулфилмент в Казани',
  description: 'Приёмка, упаковка и отгрузка товаров на Wildberries и Ozon из Казани.',
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="ym-hide-content ym-disable-keys">
        <DialogBackdrop />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
