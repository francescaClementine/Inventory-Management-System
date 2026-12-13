import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { ProductUnit } from '#lib/schemas/product';
import { requireAuth } from '#lib/server/auth';
import { getCategories } from '#lib/server/products';
import { getActiveProducts } from '#lib/server/stock';

export interface ClosingAdjustmentItem {
	id: string;
	name: string;
	unit: ProductUnit;
	previousStock: number;
	countedStock: number;
	diff: number;
	kind: 'missing' | 'extra';
}

export const load: PageServerLoad = async (event) => {
	const { supabase } = await requireAuth(event);
	const [products, categories] = await Promise.all([
		getActiveProducts(supabase),
		getCategories(supabase)
	]);

	return {
		products,
		categories
	};
};

export const actions: Actions = {
	default: async (event) => {
		const { supabase } = await requireAuth(event);
		const formData = await event.request.formData();

		const submittedCounts = new Map<string, number>();
		const rawValues: Record<string, string> = {};

		for (const [key, value] of formData.entries()) {
			if (!key.startsWith('count_')) continue;
			const productId = key.slice('count_'.length);
			const str = String(value ?? '').trim();
			if (!str) continue;
			rawValues[productId] = str;

			const num = Number(str);
			if (!Number.isFinite(num) || num < 0) {
				return fail(400, {
					error: 'Count must be 0 or greater.',
					values: rawValues
				});
			}
			submittedCounts.set(productId, Math.round(num * 1000) / 1000);
		}

		if (submittedCounts.size === 0) {
			return {
				success: true,
				adjustments: [] as ClosingAdjustmentItem[],
				failed: [] as Array<{ name: string; error: string }>
			};
		}

		const { data: liveRows, error: fetchError } = await supabase
			.from('products')
			.select('id, name, unit, current_stock')
			.in('id', Array.from(submittedCounts.keys()))
			.eq('is_archived', false);

		if (fetchError) {
			return fail(500, {
				error: `Could not load current stock: ${fetchError.message}`,
				values: rawValues
			});
		}

		const adjustments: ClosingAdjustmentItem[] = [];
		const failed: Array<{ name: string; error: string }> = [];

		for (const row of liveRows ?? []) {
			const counted = submittedCounts.get(row.id);
			if (counted === undefined) continue;

			const previousStock = Number(row.current_stock);
			const diff = Math.round((counted - previousStock) * 1000) / 1000;
			if (diff === 0) continue;

			const { error: rpcError } = await supabase.rpc('record_stock_movement', {
				p_product_id: row.id,
				p_type: diff > 0 ? 'in' : 'out',
				p_quantity: Math.abs(diff),
				p_reason: 'adjustment',
				p_note: 'closing count',
				p_supplier: null,
				p_use_before: null
			});

			if (rpcError) {
				failed.push({ name: row.name, error: rpcError.message });
			} else {
				adjustments.push({
					id: row.id,
					name: row.name,
					unit: row.unit as ProductUnit,
					previousStock,
					countedStock: counted,
					diff,
					kind: diff < 0 ? 'missing' : 'extra'
				});
			}
		}

		if (failed.length > 0 && adjustments.length === 0) {
			return fail(400, {
				error: failed[0]?.error || 'Could not save closing count.',
				values: rawValues,
				failed
			});
		}

		return {
			success: true,
			adjustments,
			failed
		};
	}
};
