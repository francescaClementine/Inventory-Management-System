import { z } from 'zod';

export const ALL_MOVEMENT_REASONS = [
	'purchase',
	'used_in_kitchen',
	'wasted',
	'returned_to_supplier',
	'staff_food',
	'adjustment'
] as const;
export type MovementReason = (typeof ALL_MOVEMENT_REASONS)[number];

export const STOCK_IN_REASONS = ['purchase', 'adjustment'] as const;
export const STOCK_OUT_REASONS = [
	'used_in_kitchen',
	'wasted',
	'staff_food',
	'returned_to_supplier',
	'adjustment'
] as const;

export const MOVEMENT_REASON_LABELS: Record<MovementReason, string> = {
	purchase: 'Purchase',
	used_in_kitchen: 'Used in kitchen',
	wasted: 'Wasted',
	returned_to_supplier: 'Returned to supplier',
	staff_food: 'Staff food',
	adjustment: 'Count fix'
};

export function formatMovementReason(reason: string): string {
	if (reason in MOVEMENT_REASON_LABELS) {
		return MOVEMENT_REASON_LABELS[reason as MovementReason];
	}
	return reason.replace(/_/g, ' ');
}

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

const optionalUseBefore = z
	.string()
	.trim()
	.optional()
	.transform((val) => (val && val.length > 0 ? val : null))
	.refine((val) => val === null || /^\d{4}-\d{2}-\d{2}$/.test(val), {
		message: 'Please pick a valid Use before date'
	});

export const stockInSchema = z.object({
	product_id: z.string().uuid('Please select an item'),
	quantity: positiveQuantity,
	reason: z.enum(STOCK_IN_REASONS).default('purchase'),
	use_before: optionalUseBefore,
	supplier: optionalTrimmed,
	note: optionalTrimmed
});

export const stockOutSchema = z.object({
	product_id: z.string().uuid('Please select an item'),
	quantity: positiveQuantity,
	reason: z.enum(STOCK_OUT_REASONS, { error: 'Please select a reason' }),
	note: optionalTrimmed
});
