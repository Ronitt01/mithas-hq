import React from 'react';
import '@/src/index.css';
import { Providers } from './Providers';

export const metadata = {
  title: 'MithasHQ | The Operating System for Sweet Shops',
  description: 'Multi-Tenant SaaS ERP & Demand Forecasting Platform for Sweets, Dairy, and Confectionery Builders',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-[#09090b] text-[#fafafa] antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
