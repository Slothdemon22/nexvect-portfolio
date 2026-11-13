import { z } from 'zod';
import { enquiryTypes, interests } from '@/content/site';

const interestIds = interests.map((i) => i.id) as [string, ...string[]];
const enquiryIds = enquiryTypes.map((e) => e.id) as [string, ...string[]];

export const contactSchema = z.object({
  enquiry: z.enum(enquiryIds),
  name: z.string().trim().min(2, 'Enter your name').max(120),
  email: z.string().trim().email('Enter a valid work email').max(254),
  company: z.string().trim().min(2, 'Enter your company').max(160),
  jobTitle: z.string().trim().max(120).optional(),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[0-9+()\-.\s]*$/, 'Use digits, spaces and + ( ) - only')
    .optional(),
  interests: z.array(z.enum(interestIds)).max(interestIds.length),
  message: z.string().trim().min(10, 'Tell us a little more, at least 10 characters').max(4000),
  /** Honeypot. Real visitors never see or fill this. */
  website: z.string().max(0).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
