import type { PageServerLoad } from './$types';
import { requireAuth } from '#lib/server/auth';
import { getAllProductOptions, type StockMovementRow } from '#lib/server/stock';

const PAGE_SIZE = 20;

export const load: PageServerLoad = async (event) => {
	const { supabase } = await requireAuth(event);

	const product = event.url.searchParams.get('product')?.trim() ?? '';
	const type = event.url.searchParams.get('type')?.trim() ?? '';
	const fromDate = event.url.searchParams.get('from')?.trim() ?? '';
	const toDate = event.url.searchParams.get('to')?.trim() ?? '';
	const rawPage = Number.parseInt(event.url.searchParams.get('page') ?? '1', 10);
	const currentPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

	const rangeFrom = (currentPage - 1) * PAGE_SIZE;
	const rangeTo = rangeFrom + PAGE_SIZE - 1;

	let query = supabase
		.from('stock_movements')
		.select(
			'id, product_id, type, quantity, reason, use_before, note, supplier, created_by, created_at, product:products(id, name, unit, category:categories(name)), actor:profiles(*)',
			{ count: 'exact' }
		)
		.order('created_at', { ascending: false })
		.range(rangeFrom, rangeTo);

	if (product) {
		query = query.eq('product_id', product);
	}

	if (type === 'in' || type === 'out') {
		query = query.eq('type', type);
	}

	if (/^\d{4}-\d{2}-\d{2}$/.test(fromDate)) {
		query = query.gte('created_at', `${fromDate}T00:00:00.000Z`);
	}

	if (/^\d{4}-\d{2}-\d{2}$/.test(toDate)) {
		query = query.lte('created_at', `${toDate}T23:59:59.999Z`);
	}

	const [{ data: movements, count, error }, products] = await Promise.all([
		query,
		getAllProductOptions(supabase)
	]);

	if (error) {
		throw new Error(`Failed to load stock movements: ${error.message}`);
	}

	const totalCount = count ?? 0;
	const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

	return {
		movements: (movements ?? []) as unknown as StockMovementRow[],
		products,
		totalCount,
		page: currentPage,
		totalPages,
		filters: {
			product,
			type,
			from: fromDate,
			to: toDate
		}
	};
};
