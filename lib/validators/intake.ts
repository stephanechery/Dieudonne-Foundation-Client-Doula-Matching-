import { z } from 'zod';

export const intakeSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(10).max(20),
  preferredLanguage: z.enum(['English', 'Haitian Creole', 'Spanish']).default('English'),
  zip: z.string().min(5).max(5),
  stage: z.enum(['prenatal', 'labor', 'postpartum']),
  dueDate: z.string().optional(),
  riskFlags: z.array(z.string()).default([]),
  supportNeeds: z.array(z.string()).default([]),
  consentShare: z.boolean(),
  notes: z.string().max(2000).optional()
});

export type IntakeFormValues = z.infer<typeof intakeSchema>;
