import { Aperture, LogOut } from 'lucide-react';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Button } from './ui/button';

export function AppHeader() {
  const auth = useAuth();

  return (
    <header className="sticky top-0 z-10 w-full border-b bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center px-4">
        <div className="flex items-center gap-2">
          <Aperture className="h-7 w-7 text-primary" />
          <h1 className="font-headline text-3xl font-bold text-foreground">
            EmotiCap
          </h1>
        </div>
        <div className="ml-auto">
          <Button variant="ghost" size="icon" onClick={() => signOut(auth)}>
            <LogOut />
            <span className="sr-only">Sign Out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
