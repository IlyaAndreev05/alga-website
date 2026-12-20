import './globals.css';
import DialogBackdrop from '@/components/DialogBackdrop';
import { Header, Footer } from '@/components/Shell';
import { siteURL, indexable } from '@/config/site';
import { siteMetadata } from '@/config/analyticsLegal';
export const metadata = {
  metadataBase: new URL(siteURL),
  ...siteMetadata,
  referrer: 'no-referrer' as const,
  robots: { index: indexable, follow: indexable },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="ym-disable-keys">
        <DialogBackdrop />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
