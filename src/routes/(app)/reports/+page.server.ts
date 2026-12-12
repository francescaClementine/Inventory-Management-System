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
	const categories = await getCategories(supabase);

	if (filters.tab === 'low-stock') {
		const lowStockRows = await getLowStockReport(supabase);
		return {
			filters,
			categories,
			isAdmin,
			lowStockRows,
			currentStock: null,
			movementsReport: null,
			topMoving: []
		};
	}

	if (filters.tab === 'movements') {
		const [movementsReport, topMoving] = await Promise.all([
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

	const currentStock = await getCurrentStockReport(supabase, isAdmin, filters.category);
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
