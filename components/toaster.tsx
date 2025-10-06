'use client';

import { useEffect } from 'react';

export function Toaster() {
  useEffect(() => {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      void Notification.requestPermission();
    }
  }, []);

  return null;
}
