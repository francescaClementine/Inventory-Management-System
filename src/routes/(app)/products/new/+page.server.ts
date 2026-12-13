import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireAdmin } from '#lib/server/auth';
import {
	generateAutoSku,
	getCategories,
	mapProductDbError,
	uploadProductImage,
	validateProductFormData
} from '#lib/server/products';

export const load: PageServerLoad = async (event) => {
	const { supabase } = await requireAdmin(event);
	const categories = await getCategories(supabase);
	return { categories };
};

export const actions: Actions = {
	default: async (event) => {
		const { supabase } = await requireAdmin(event);
		const formData = await event.request.formData();
		const parsed = validateProductFormData(formData);

		if (!parsed.values || parsed.fieldErrors) {
			return fail(400, {
				error: 'Please check the highlighted fields.',
				fieldErrors: parsed.fieldErrors,
				values: parsed.raw
			});
		}

		const autoSku = generateAutoSku(parsed.values.name);

		let imageUrl: string | null = null;
		if (parsed.imageFile) {
			const uploaded = await uploadProductImage(supabase, parsed.imageFile, autoSku);
			if (uploaded.error) {
				return fail(400, {
					error: uploaded.error,
					fieldErrors: { image: uploaded.error },
					values: parsed.raw
				});
			}
			imageUrl = uploaded.url ?? null;
		}

		// current_stock is never accepted from the item form; DB defaults it to 0
		const { error: insertError } = await supabase.from('products').insert({
			name: parsed.values.name,
			sku: autoSku,
			category_id: parsed.values.category_id,
			unit: parsed.values.unit,
			cost_price: parsed.values.cost_price,
			low_stock_threshold: parsed.values.low_stock_threshold,
			supplier: parsed.values.supplier,
			image_url: imageUrl
		});

		if (insertError) {
			const mapped = mapProductDbError(insertError);
			return fail(400, {
				error: mapped.formError,
				fieldErrors: mapped.fieldErrors,
				values: parsed.raw
			});
		}

		redirect(303, '/products');
	}
};
