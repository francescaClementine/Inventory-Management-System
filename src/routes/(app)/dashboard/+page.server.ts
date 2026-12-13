import type { PageServerLoad } from './$types';
import type { ProductUnit } from '#lib/schemas/product';
import { requireAuth } from '#lib/server/auth';
import type { DailyMovementPoint } from '#lib/components/MovementsChart.svelte';

export interface DashboardSummary {
	total_products: number;
	total_stock_value: number;
	low_stock_count: number;
	today_stock_out: number;
}

export interface LowStockItem {
	id: string;
	name: string;
	unit: ProductUnit;
	current_stock: number;
	low_stock_threshold: number;
	category_name: string | null;
}

export interface ExpiringBatchItem {
	batch_id: string;
	product_id: string;
	name: string;
	unit: ProductUnit;
	category_name: string | null;
	remaining_quantity: number;
	use_before: string;
	received_at: string;
	days_left: number;
}

export const load: PageServerLoad = async (event) => {
	const { supabase, isAdmin } = await requireAuth(event);

	const [summaryRes, lowStockRes, chartRes, expiringRes] = await Promise.all([
		supabase.from('dashboard_summary').select('*').single(),
		supabase.from('dashboard_low_stock').select('*'),
		supabase.from('dashboard_movements_7d').select('*'),
		supabase.from('dashboard_expiring_batches').select('*')
	]);

	if (summaryRes.error) {
		throw new Error(`Failed to load dashboard summary: ${summaryRes.error.message}`);
	}
	if (lowStockRes.error) {
		throw new Error(`Failed to load low-stock items: ${lowStockRes.error.message}`);
	}
	if (chartRes.error) {
		throw new Error(`Failed to load 7-day movement chart: ${chartRes.error.message}`);
	}
	if (expiringRes.error) {
		throw new Error(`Failed to load expiring batches: ${expiringRes.error.message}`);
	}

	return {
		summary: summaryRes.data as DashboardSummary,
		lowStock: (lowStockRes.data ?? []) as LowStockItem[],
		movements7d: (chartRes.data ?? []) as DailyMovementPoint[],
		expiringBatches: (expiringRes.data ?? []) as ExpiringBatchItem[],
		isAdmin
	};
};
