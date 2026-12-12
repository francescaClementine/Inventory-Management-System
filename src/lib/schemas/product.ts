import { z } from 'zod';

export const PRODUCT_UNITS = ['pcs', 'kg', 'm'] as const;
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
	name: z.string().trim().min(1, 'Name is required').max(200, 'Name is too long'),
	sku: z.string().trim().min(1, 'SKU is required').max(100, 'SKU is too long'),
	category_id: z.string().uuid('Please select a category'),
	unit: z.enum(PRODUCT_UNITS, { error: 'Unit must be pcs, kg, or m' }),
	cost_price: nonNegativeNumber('Cost price'),
	selling_price: nonNegativeNumber('Selling price'),
	low_stock_threshold: nonNegativeNumber('Low-stock threshold'),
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
