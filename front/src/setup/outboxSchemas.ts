import { z } from "zod";

import type { OutboxOp } from "@/onboarding/onboardingRepository";

const iso = z.string().datetime({ offset: true }).or(z.string().min(10));

const setupStepPayload = z
  .object({
    step: z.number().int(),
    values: z.record(z.unknown()),
    client_updated_at: iso,
  })
  .strict();

const setupCompletePayload = z
  .object({
    training_weekdays: z.array(z.number().int()).optional(),
    client_completed_at: iso,
    plan_client_id: z.string().uuid().optional(),
  })
  .strict();

const inventoryPutPayload = z
  .object({
    client_id: z.string().uuid(),
    base_revision: z.number().int().nonnegative(),
    place: z.enum(["gym", "home"]),
    package: z.literal("full_gym").optional(),
    items: z.record(z.unknown()).optional(),
  })
  .strict();

const recurringPutPayload = z
  .object({
    client_updated_at: iso,
    activities: z.array(
      z
        .object({
          client_id: z.string().uuid(),
          kind: z.enum(["running", "team_sport", "crossfit", "physical_job"]),
          weekdays: z.array(z.number().int()),
          minutes: z.number().int(),
          effort: z.enum(["easy", "moderate", "hard"]),
        })
        .strict(),
    ),
  })
  .strict();

const healthScreeningPayload = z
  .object({
    client_id: z.string().uuid(),
    answered_in: z.enum(["training", "food"]).optional(),
  })
  .strict();

const schemas: Partial<Record<OutboxOp, z.ZodType>> = {
  setup_step: setupStepPayload,
  setup_step_food: setupStepPayload,
  setup_step_sleep: setupStepPayload,
  setup_complete_training: setupCompletePayload,
  inventory_put: inventoryPutPayload,
  recurring_put: recurringPutPayload,
  health_screening: healthScreeningPayload,
};

const FORBIDDEN_KEYS = ["answers", "birth_date", "area", "birth_year"] as const;

export const assertOutboxPayload = (op: OutboxOp, payload: unknown): void => {
  const schema = schemas[op];
  if (!schema) {
    return;
  }
  schema.parse(payload);
  const blob = JSON.stringify(payload);
  for (const key of FORBIDDEN_KEYS) {
    if (blob.includes(`"${key}"`)) {
      throw new Error(`forbidden_outbox_key:${key}`);
    }
  }
};