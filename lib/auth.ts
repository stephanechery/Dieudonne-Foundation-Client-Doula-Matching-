import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { NextAuthOptions, getServerSession } from 'next-auth';
import EmailProvider from 'next-auth/providers/email';
import { prisma } from './prisma';
import { env } from './env';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: 'database' },
  pages: {
    signIn: '/signin'
  },
  providers: [
    EmailProvider({
      sendVerificationRequest: async ({ identifier, url, provider }) => {
        const nodemailer = await import('nodemailer');
        const transport = nodemailer.createTransport({
          host: provider.server ?? env.EMAIL_SERVER_HOST,
          port: Number(provider.port ?? env.EMAIL_SERVER_PORT ?? 587),
          auth: {
            user: provider.from ?? env.EMAIL_FROM,
            pass: env.EMAIL_SERVER_PASSWORD
          }
        });
        await transport.sendMail({
          to: identifier,
          from: env.EMAIL_FROM,
          subject: 'Your secure sign-in link',
          text: `Sign in to the EQuiMama portal: ${url}`
        });
      }
    })
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.role = user.role;
        session.user.id = user.id;
      }
      return session;
    }
  }
};

export function requireRole(role: Array<'admin' | 'doula' | 'client'>) {
  return async () => {
    const session = await getServerSession(authOptions);
    if (!session?.user?.role || !role.includes(session.user.role as any)) {
      throw new Error('Unauthorized');
    }
    return session;
  };
}
