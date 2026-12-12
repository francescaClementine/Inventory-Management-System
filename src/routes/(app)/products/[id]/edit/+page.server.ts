import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireAdmin } from '#lib/server/auth';
import {
	getCategories,
	mapProductDbError,
	uploadProductImage,
	validateProductFormData,
	type ProductRecord
} from '#lib/server/products';

export const load: PageServerLoad = async (event) => {
	const { supabase } = await requireAdmin(event);

	const [{ data: product, error: productError }, categories] = await Promise.all([
		supabase.from('products').select('*').eq('id', event.params.id).maybeSingle(),
		getCategories(supabase)
	]);

	if (productError) {
		throw new Error(`Failed to load product: ${productError.message}`);
	}

	if (!product) {
		error(404, 'Product not found');
	}

	return {
		product: product as ProductRecord,
		categories
	};
};

export const actions: Actions = {
	default: async (event) => {
		const { supabase } = await requireAdmin(event);
		const formData = await event.request.formData();
		const parsed = validateProductFormData(formData);

		if (!parsed.values || parsed.fieldErrors) {
			return fail(400, {
				error: 'Please fix the highlighted fields.',
				fieldErrors: parsed.fieldErrors,
				values: parsed.raw
			});
		}

		const updatePayload: Record<string, unknown> = {
			name: parsed.values.name,
			sku: parsed.values.sku,
			category_id: parsed.values.category_id,
			unit: parsed.values.unit,
			cost_price: parsed.values.cost_price,
			selling_price: parsed.values.selling_price,
			low_stock_threshold: parsed.values.low_stock_threshold,
			supplier: parsed.values.supplier
		};

		if (parsed.removeImage) {
			updatePayload.image_url = null;
		} else if (parsed.imageFile) {
			const uploaded = await uploadProductImage(supabase, parsed.imageFile, parsed.values.sku);
			if (uploaded.error) {
				return fail(400, {
					error: uploaded.error,
					fieldErrors: { image: uploaded.error },
					values: parsed.raw
				});
			}
			updatePayload.image_url = uploaded.url ?? null;
		}

		const { error: updateError } = await supabase
			.from('products')
			.update(updatePayload)
			.eq('id', event.params.id);

		if (updateError) {
			const mapped = mapProductDbError(updateError);
			return fail(400, {
				error: mapped.formError,
				fieldErrors: mapped.fieldErrors,
				values: parsed.raw
			});
		}

		redirect(303, '/products');
	}
};
