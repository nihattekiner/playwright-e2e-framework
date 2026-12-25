/**
 * WHAT THIS FILE IS
 * Reads the project settings (environment variables) from the `.env` file or
 * from the CI pipeline, checks that they are valid, and gives the rest of the
 * code one typed `env` object. If a setting is wrong, the run stops at once
 * with a readable error.
 */
import 'dotenv/config';
import { z } from 'zod';

/** "true" or "1" switches a setting on; anything else, or nothing, leaves it off. */
const flag = z
  .string()
  .optional()
  .transform((value) => value === 'true' || value === '1');

/**
 * Single source of truth for runtime configuration.
 * Values come from process.env (.env locally, workflow env in CI) and are
 * validated once at startup so a typo fails fast with a readable message
 * instead of surfacing as a confusing navigation error inside a test.
 */
const EnvSchema = z.object({
  BASE_URL: z.url().default('https://automationexercise.com'),
  API_PATH: z.string().startsWith('/').default('/api'),
  /** Delay in ms between browser actions, for watching a headed run. 0 in normal runs. */
  SLOW_MO: z.coerce.number().int().min(0).default(0),
  /** Load the real product pictures in UI tests instead of a placeholder (see network.fixture.ts). */
  PRODUCT_IMAGES: flag,
  CI: flag,
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsed.error)}`);
}

export const env = {
  ...parsed.data,
  /** Absolute API root, e.g. https://automationexercise.com/api */
  apiUrl: new URL(parsed.data.API_PATH, parsed.data.BASE_URL).toString().replace(/\/$/, ''),
} as const;
