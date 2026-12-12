import type { PageServerLoad } from './$types';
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
	sku: string;
	unit: 'pcs' | 'kg' | 'm';
	current_stock: number;
	low_stock_threshold: number;
	category_name: string | null;
}

export const load: PageServerLoad = async (event) => {
	const { supabase, isAdmin } = await requireAuth(event);

	const [summaryRes, lowStockRes, chartRes] = await Promise.all([
		supabase.from('dashboard_summary').select('*').single(),
		supabase.from('dashboard_low_stock').select('*'),
		supabase.from('dashboard_movements_7d').select('*')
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

	return {
		summary: summaryRes.data as DashboardSummary,
		lowStock: (lowStockRes.data ?? []) as LowStockItem[],
		movements7d: (chartRes.data ?? []) as DailyMovementPoint[],
		isAdmin
	};
};
