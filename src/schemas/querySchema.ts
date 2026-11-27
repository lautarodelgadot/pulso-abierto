import { z } from 'zod';

export const SORT_ORDER_VALUES = ['name', 'price-desc', 'price-asc'] as const;

export const querySchema = z.object({
  search: z
    .string()
    .refine(
      (value) => value.trim().length === 0 || value.trim().length >= 2,
      'Escribí al menos 2 caracteres o dejá el campo vacío para ver todas.',
    ),
  sortOrder: z.enum(SORT_ORDER_VALUES),
});
