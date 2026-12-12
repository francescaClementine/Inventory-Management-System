import { z } from 'zod';

export const STOCK_IN_REASONS = ['purchase', 'return', 'adjustment'] as const;
export const STOCK_OUT_REASONS = ['sale', 'damage', 'return'] as const;

const positiveQuantity = z.preprocess(
	(val) => (val === '' || val === null || val === undefined ? Number.NaN : val),
	z.coerce
		.number({ error: 'Quantity must be a valid number' })
		.finite('Quantity must be a valid number')
		.gt(0, 'Quantity must be greater than 0')
);

const optionalTrimmed = z
	.string()
	.trim()
	.max(500, 'Text is too long')
	.optional()
	.transform((val) => (val && val.length > 0 ? val : null));

export const stockInSchema = z.object({
	product_id: z.string().uuid('Please select a product'),
	quantity: positiveQuantity,
	reason: z.enum(STOCK_IN_REASONS).default('purchase'),
	supplier: optionalTrimmed,
	note: optionalTrimmed
});

export const stockOutSchema = z.object({
	product_id: z.string().uuid('Please select a product'),
	quantity: positiveQuantity,
	reason: z.enum(STOCK_OUT_REASONS, { error: 'Please select a reason' }),
	note: optionalTrimmed
});
