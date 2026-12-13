import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireAuth } from '#lib/server/auth';
import { stockInSchema } from '#lib/schemas/stock';
import { getActiveProducts } from '#lib/server/stock';

export const load: PageServerLoad = async (event) => {
	const { supabase } = await requireAuth(event);
	const products = await getActiveProducts(supabase);
	const preselectedId = event.url.searchParams.get('product') ?? '';

	return {
		products,
		preselectedId: products.some((p) => p.id === preselectedId) ? preselectedId : ''
	};
};

export const actions: Actions = {
	default: async (event) => {
		const { supabase } = await requireAuth(event);
		const formData = await event.request.formData();

		const raw = {
			product_id: String(formData.get('product_id') ?? ''),
			quantity: String(formData.get('quantity') ?? ''),
			reason: String(formData.get('reason') ?? 'purchase'),
			use_before: String(formData.get('use_before') ?? ''),
			supplier: String(formData.get('supplier') ?? ''),
			note: String(formData.get('note') ?? '')
		};

		const parsed = stockInSchema.safeParse(raw);
		if (!parsed.success) {
			const fieldErrors: Record<string, string> = {};
			for (const issue of parsed.error.issues) {
				const key = String(issue.path[0] ?? 'form');
				if (!fieldErrors[key]) fieldErrors[key] = issue.message;
			}
			return fail(400, {
				error: 'Please check the highlighted fields.',
				fieldErrors,
				values: raw
			});
		}

		const { data: result, error } = await supabase.rpc('record_stock_movement', {
			p_product_id: parsed.data.product_id,
			p_type: 'in',
			p_quantity: parsed.data.quantity,
			p_reason: parsed.data.reason,
			p_note: parsed.data.note,
			p_supplier: parsed.data.supplier,
			p_use_before: parsed.data.use_before
		});

		if (error) {
			return fail(400, {
				error: error.message || 'Could not record stock in.',
				values: raw
			});
		}

		return {
			success: true,
			movement: result as { current_stock?: number; quantity?: number; use_before?: string | null }
		};
	}
};
