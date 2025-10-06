import NextAuth from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user?: {
      id?: string;
      email?: string | null;
      role?: 'client' | 'doula' | 'admin';
      name?: string | null;
    };
  }

  interface User {
    role: 'client' | 'doula' | 'admin';
  }
}
