import { metadata } from '@/config/content/layout';
import './globals.css';
import DialogBackdrop from '@/components/DialogBackdrop';
import LeadDialog from '@/components/LeadDialog';
import { Header, Footer } from '@/components/Shell';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="ym-disable-keys">
        <DialogBackdrop />
        <LeadDialog />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}

export { metadata };
