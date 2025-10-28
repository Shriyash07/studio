'use client';

import { useUser } from '@/firebase';
import { AppShell } from "@/components/app-shell";
import { AuthPage } from '@/components/auth-page';
import { FullscreenLoader } from '@/components/fullscreen-loader';

export default function Home() {
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    return <FullscreenLoader />;
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <main>
      <AppShell />
    </main>
  );
}
