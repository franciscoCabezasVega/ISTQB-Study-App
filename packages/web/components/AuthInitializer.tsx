'use client';

import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/lib/store/authStore';
import { useUIStore } from '@/lib/store/uiStore';

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const initialize = useAuthStore((state) => state.initialize);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const userTheme = useAuthStore((state) => state.user?.theme);
  const setTheme = useUIStore((state) => state.setTheme);
  const wasAuthenticated = useRef(false);

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Sync theme from DB ↔ uiStore
  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated && userTheme) {
      setTheme(userTheme);
    } else if (!isAuthenticated && wasAuthenticated.current) {
      // Solo al cerrar sesión: no arrastrar la preferencia del usuario anterior.
      // Un visitante sin sesión conserva lo que eligió en este dispositivo.
      setTheme('system');
    }
    wasAuthenticated.current = isAuthenticated;
  }, [isLoading, isAuthenticated, userTheme, setTheme]);

  return <>{children}</>;
}
