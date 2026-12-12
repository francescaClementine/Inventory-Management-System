import type { SupabaseClient } from '@supabase/supabase-js';

export interface ActiveProductOption {
	id: string;
	name: string;
	sku: string;
	unit: 'pcs' | 'kg' | 'm';
	current_stock: number;
	low_stock_threshold: number;
	supplier: string | null;
}

export interface StockMovementRow {
	id: string;
	product_id: string;
	type: 'in' | 'out';
	quantity: number;
	reason: 'purchase' | 'sale' | 'damage' | 'return' | 'adjustment';
	note: string | null;
	supplier: string | null;
	created_by: string;
	created_at: string;
	product?: {
		id: string;
		name: string;
		sku: string;
		unit: 'pcs' | 'kg' | 'm';
	} | null;
	actor?: {
		id: string;
		role?: string | null;
		full_name?: string | null;
		name?: string | null;
		email?: string | null;
	} | null;
}

export async function getActiveProducts(supabase: SupabaseClient): Promise<ActiveProductOption[]> {
	const { data, error } = await supabase
		.from('products')
		.select('id, name, sku, unit, current_stock, low_stock_threshold, supplier')
		.eq('is_archived', false)
		.order('name', { ascending: true });

	if (error) {
		throw new Error(`Failed to load products: ${error.message}`);
	}

	return (data ?? []) as ActiveProductOption[];
}

export async function getAllProductOptions(
	supabase: SupabaseClient
): Promise<Array<{ id: string; name: string; sku: string; is_archived: boolean }>> {
	const { data, error } = await supabase
		.from('products')
		.select('id, name, sku, is_archived')
		.order('name', { ascending: true });

	if (error) {
		throw new Error(`Failed to load products: ${error.message}`);
	}

	return data ?? [];
}

export function formatActorName(movement: StockMovementRow): string {
	const a = movement.actor;
	if (!a) return movement.created_by.slice(0, 8);
	return a.full_name || a.name || a.email || (a.role ? `${a.role} (${a.id.slice(0, 6)})` : a.id.slice(0, 8));
}
