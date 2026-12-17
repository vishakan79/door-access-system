/** Sign-in form rules (same as LoginRequest.java). */
import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Enter your work email').email('Enter an email like name@company.com'),
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean(),
})
