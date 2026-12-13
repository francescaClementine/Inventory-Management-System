import type { PageServerLoad } from './$types';
import { requireAuth } from '#lib/server/auth';
import { getCategories } from '#lib/server/products';
import {
	getCurrentStockReport,
	getLowStockReport,
	getMovementsReport,
	getTopMovingItems,
	getVarianceReport,
	getWastageReport,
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
			topMoving: [],
			wastageReport: null,
			varianceReport: null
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
			topMoving,
			wastageReport: null,
			varianceReport: null
		};
	}

	if (filters.tab === 'wastage') {
		const [categories, wastageReport] = await Promise.all([
			getCategories(supabase),
			getWastageReport(supabase, isAdmin, filters)
		]);
		return {
			filters,
			categories,
			isAdmin,
			lowStockRows: [],
			currentStock: null,
			movementsReport: null,
			topMoving: [],
			wastageReport,
			varianceReport: null
		};
	}

	if (filters.tab === 'variance') {
		const [categories, varianceReport] = await Promise.all([
			getCategories(supabase),
			getVarianceReport(supabase, isAdmin, filters)
		]);
		return {
			filters,
			categories,
			isAdmin,
			lowStockRows: [],
			currentStock: null,
			movementsReport: null,
			topMoving: [],
			wastageReport: null,
			varianceReport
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
		topMoving: [],
		wastageReport: null,
		varianceReport: null
	};
};
