import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProductUnit } from '#lib/schemas/product';
import type { MovementReason } from '#lib/schemas/stock';

export interface ActiveProductOption {
	id: string;
	name: string;
	category_id: string;
	unit: ProductUnit;
	current_stock: number;
	low_stock_threshold: number;
	supplier: string | null;
	category?: { name: string } | null;
}

export interface StockBatchOption {
	id: string;
	product_id: string;
	initial_quantity: number;
	remaining_quantity: number;
	use_before: string | null;
	supplier: string | null;
	received_at: string;
}

export interface StockMovementRow {
	id: string;
	product_id: string;
	type: 'in' | 'out';
	quantity: number;
	reason: MovementReason;
	use_before: string | null;
	note: string | null;
	supplier: string | null;
	created_by: string;
	created_at: string;
	product?: {
		id: string;
		name: string;
		unit: ProductUnit;
		category?: { name: string } | null;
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
		.select('id, name, category_id, unit, current_stock, low_stock_threshold, supplier, category:categories(name)')
		.eq('is_archived', false)
		.order('name', { ascending: true });

	if (error) {
		throw new Error(`Failed to load items: ${error.message}`);
	}

	return (data ?? []) as unknown as ActiveProductOption[];
}

export async function getOpenStockBatches(supabase: SupabaseClient): Promise<StockBatchOption[]> {
	const { data, error } = await supabase
		.from('stock_batches')
		.select('id, product_id, initial_quantity, remaining_quantity, use_before, supplier, received_at')
		.gt('remaining_quantity', 0)
		.order('use_before', { ascending: true, nullsFirst: false })
		.order('received_at', { ascending: true })
		.order('created_at', { ascending: true });

	if (error) {
		throw new Error(`Failed to load open stock batches: ${error.message}`);
	}

	return (data ?? []) as StockBatchOption[];
}

export async function getAllProductOptions(
	supabase: SupabaseClient
): Promise<Array<{ id: string; name: string; is_archived: boolean }>> {
	const { data, error } = await supabase
		.from('products')
		.select('id, name, is_archived')
		.order('name', { ascending: true });

	if (error) {
		throw new Error(`Failed to load items: ${error.message}`);
	}

	return data ?? [];
}

export function formatRoleLabel(role?: string | null): string {
	if (role === 'admin') return 'Owner';
	if (role === 'staff') return 'Staff';
	return role ?? '';
}

export function formatActorName(movement: StockMovementRow): string {
	const a = movement.actor;
	if (!a) return movement.created_by.slice(0, 8);
	const roleLabel = formatRoleLabel(a.role);
	return a.full_name || a.name || a.email || (roleLabel ? `${roleLabel} (${a.id.slice(0, 6)})` : a.id.slice(0, 8));
}
