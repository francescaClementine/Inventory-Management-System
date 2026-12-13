import { z } from 'zod';

export const PRODUCT_UNITS = [
	'kg',
	'g',
	'litre',
	'ml',
	'pcs',
	'dozen',
	'packet',
	'bunch'
] as const;
export type ProductUnit = (typeof PRODUCT_UNITS)[number];

const nonNegativeNumber = (label: string) =>
	z.preprocess(
		(val) => (val === '' || val === null || val === undefined ? 0 : val),
		z.coerce
			.number({ error: `${label} must be a valid number` })
			.finite(`${label} must be a valid number`)
			.min(0, `${label} must be 0 or greater`)
	);

export const productSchema = z.object({
	name: z.string().trim().min(1, 'Item name is required').max(200, 'Item name is too long'),
	category_id: z.string().uuid('Please select a category'),
	unit: z.enum(PRODUCT_UNITS, { error: 'Please select a valid unit' }),
	cost_price: nonNegativeNumber('Price paid per unit'),
	low_stock_threshold: nonNegativeNumber('Low-stock alert level'),
	supplier: z
		.string()
		.trim()
		.max(200, 'Supplier name is too long')
		.optional()
		.transform((val) => (val && val.length > 0 ? val : null))
});

export const categorySchema = z.object({
	name: z.string().trim().min(1, 'Category name is required').max(100, 'Category name is too long')
});

export type ProductFormValues = z.infer<typeof productSchema>;
