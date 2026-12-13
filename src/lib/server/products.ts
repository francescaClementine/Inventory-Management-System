import type { SupabaseClient } from '@supabase/supabase-js';
import { productSchema, type ProductFormValues, type ProductUnit } from '#lib/schemas/product';

export interface CategoryItem {
	id: string;
	name: string;
	created_at: string;
}

export interface ProductRecord {
	id: string;
	name: string;
	sku: string | null;
	category_id: string;
	unit: ProductUnit;
	cost_price: number;
	selling_price: number;
	current_stock: number;
	low_stock_threshold: number;
	supplier: string | null;
	image_url: string | null;
	is_archived: boolean;
	created_at: string;
	updated_at: string;
	category?: { id: string; name: string } | null;
}

export type FieldErrors = Record<string, string>;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const BUCKET_NAME = 'product-images';

export async function getCategories(supabase: SupabaseClient): Promise<CategoryItem[]> {
	const { data, error } = await supabase
		.from('categories')
		.select('id, name, created_at')
		.order('name', { ascending: true });

	if (error) {
		throw new Error(`Failed to load categories: ${error.message}`);
	}
	return data ?? [];
}

export function generateAutoSku(name: string): string {
	const clean = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
	const prefix = (clean || 'ITEM').slice(0, 4);
	const suffix = crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase();
	return `${prefix}-${suffix}`;
}

export function extractRawProductFields(formData: FormData) {
	return {
		name: String(formData.get('name') ?? ''),
		category_id: String(formData.get('category_id') ?? ''),
		unit: String(formData.get('unit') ?? ''),
		cost_price: String(formData.get('cost_price') ?? ''),
		low_stock_threshold: String(formData.get('low_stock_threshold') ?? ''),
		supplier: String(formData.get('supplier') ?? '')
	};
}

export function validateProductFormData(formData: FormData): {
	values?: ProductFormValues;
	imageFile?: File | null;
	removeImage: boolean;
	fieldErrors?: FieldErrors;
	raw: ReturnType<typeof extractRawProductFields>;
} {
	const raw = extractRawProductFields(formData);
	const parsed = productSchema.safeParse(raw);
	const fieldErrors: FieldErrors = {};

	if (!parsed.success) {
		for (const issue of parsed.error.issues) {
			const key = String(issue.path[0] ?? 'form');
			if (!fieldErrors[key]) {
				fieldErrors[key] = issue.message;
			}
		}
	}

	const maybeFile = formData.get('image');
	let imageFile: File | null = null;
	if (maybeFile instanceof File && maybeFile.size > 0) {
		if (!maybeFile.type.startsWith('image/')) {
			fieldErrors.image = 'File must be a photo/image';
		} else if (maybeFile.size > MAX_IMAGE_BYTES) {
			fieldErrors.image = 'Photo must be 5 MB or smaller';
		} else {
			imageFile = maybeFile;
		}
	}

	const removeImage = formData.get('remove_image') === 'on';

	if (Object.keys(fieldErrors).length > 0 || !parsed.success) {
		return { fieldErrors, removeImage, raw };
	}

	return {
		values: parsed.data,
		imageFile,
		removeImage,
		raw
	};
}

export async function uploadProductImage(
	supabase: SupabaseClient,
	file: File,
	labelOrSku: string
): Promise<{ url?: string; error?: string }> {
	const safeSlug = labelOrSku.toLowerCase().replace(/[^a-z0-9-_]/g, '-') || 'item';
	const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
	const filePath = `${safeSlug}-${Date.now()}.${ext}`;

	const { error: uploadError } = await supabase.storage
		.from(BUCKET_NAME)
		.upload(filePath, file, {
			contentType: file.type,
			upsert: true
		});

	if (uploadError) {
		return { error: `Photo upload failed: ${uploadError.message}` };
	}

	const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
	return { url: data.publicUrl };
}

export function mapProductDbError(err: { code?: string; message?: string }): {
	fieldErrors?: FieldErrors;
	formError?: string;
} {
	if (err.code === '23505') {
		return { formError: 'Could not save item due to a duplicate conflict. Please try again.' };
	}
	return { formError: err.message ?? 'Could not save item.' };
}
