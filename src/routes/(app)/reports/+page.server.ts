import type { PageServerLoad } from './$types';
import { requireAuth } from '#lib/server/auth';
import { getCategories } from '#lib/server/products';
import {
	getCurrentStockReport,
	getLowStockReport,
	getMovementsReport,
	getTopMovingItems,
	parseReportFilters
} from '#lib/server/reports';

export const load: PageServerLoad = async (event) => {
	const { supabase, isAdmin } = await requireAuth(event);
	const filters = parseReportFilters(event.url.searchParams);

	if (filters.tab === 'low-stock') {
		const lowStockRows = await getLowStockReport(supabase);
		return {
			filters,
			categories: [],
			isAdmin,
			lowStockRows,
			currentStock: null,
			movementsReport: null,
			topMoving: []
		};
	}

	if (filters.tab === 'movements') {
		const [categories, movementsReport, topMoving] = await Promise.all([
			getCategories(supabase),
			getMovementsReport(supabase, filters),
			getTopMovingItems(supabase, filters)
		]);
		return {
			filters,
			categories,
			isAdmin,
			lowStockRows: [],
			currentStock: null,
			movementsReport,
			topMoving
		};
	}

	const [categories, currentStock] = await Promise.all([
		getCategories(supabase),
		getCurrentStockReport(supabase, isAdmin, filters.category)
	]);
	return {
		filters,
		categories,
		isAdmin,
		lowStockRows: [],
		currentStock,
		movementsReport: null,
		topMoving: []
	};
};
