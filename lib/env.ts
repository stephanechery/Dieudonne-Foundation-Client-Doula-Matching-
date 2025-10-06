import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  NEXTAUTH_URL: z.string().url().optional().default('http://localhost:3000'),
  NEXTAUTH_SECRET: z.string().min(1),
  EMAIL_SERVER_HOST: z.string().min(1).default('localhost'),
  EMAIL_SERVER_PORT: z.coerce.number().default(1025),
  EMAIL_SERVER_PASSWORD: z.string().default(''),
  EMAIL_FROM: z.string().email()
});

type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid environment variables: ${parsed.error.message}`);
  }
  return parsed.data;
}

export const env = loadEnv();
