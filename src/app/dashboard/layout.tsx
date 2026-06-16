import React from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import DashboardShellClient from '@/src/components/DashboardShellClient';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect('/login');
  }

  const u = session.user as any;

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col md:flex-row text-zinc-100 font-sans">
      <DashboardShellClient
        user={{
          name: u.name,
          email: u.email,
          role: u.role,
          tenantId: u.tenantId,
          tenantName: u.tenantName,
        }}
      >
        {children}
      </DashboardShellClient>
    </div>
  );
}
