import type { SupabaseClient } from '@supabase/supabase-js';

export type ReportTab = 'current-stock' | 'low-stock' | 'movements';
export type ExportReportType = ReportTab | 'top-moving';

export interface ReportFilters {
	tab: ReportTab;
	from: string;
	to: string;
	type: '' | 'in' | 'out';
	category: string;
}

export interface CurrentStockRow {
	id: string;
	name: string;
	sku: string;
	category_name: string;
	unit: 'pcs' | 'kg' | 'm';
	current_stock: number;
	cost_price?: number;
	stock_value?: number;
}

export interface LowStockReportRow {
	id: string;
	name: string;
	sku: string;
	category_name: string;
	unit: 'pcs' | 'kg' | 'm';
	current_stock: number;
	low_stock_threshold: number;
	deficit: number;
}

export interface MovementReportRow {
	id: string;
	created_at: string;
	product_name: string;
	sku: string;
	category_name: string;
	unit: string;
	type: 'in' | 'out';
	quantity: number;
	reason: string;
	supplier: string | null;
	note: string | null;
	actor: string;
}

export interface TopMovingItem {
	product_id: string;
	name: string;
	sku: string;
	category_name: string;
	unit: string;
	current_stock: number;
	total_out: number;
	movement_count: number;
}

export function formatUtcDate(date: Date): string {
	return date.toISOString().slice(0, 10);
}

export function defaultDateRange(): { from: string; to: string } {
	const now = new Date();
	const to = formatUtcDate(now);
	const fromDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29));
	return { from: formatUtcDate(fromDate), to };
}

export function parseReportFilters(searchParams: URLSearchParams): ReportFilters {
	const rawTab = searchParams.get('tab');
	const tab: ReportTab =
		rawTab === 'low-stock' || rawTab === 'movements' || rawTab === 'current-stock'
			? rawTab
			: 'current-stock';

	const defaults = defaultDateRange();
	const rawFrom = searchParams.get('from')?.trim() ?? '';
	const rawTo = searchParams.get('to')?.trim() ?? '';
	const from = /^\d{4}-\d{2}-\d{2}$/.test(rawFrom) ? rawFrom : defaults.from;
	const to = /^\d{4}-\d{2}-\d{2}$/.test(rawTo) ? rawTo : defaults.to;

	const rawType = searchParams.get('type')?.trim() ?? '';
	const type: '' | 'in' | 'out' = rawType === 'in' || rawType === 'out' ? rawType : '';
	const category = searchParams.get('category')?.trim() ?? '';

	return {
		tab,
		from: from <= to ? from : to,
		to: to >= from ? to : from,
		type,
		category
	};
}

export async function getCurrentStockReport(
	supabase: SupabaseClient,
	isAdmin: boolean,
	categoryFilter = ''
): Promise<{ rows: CurrentStockRow[]; totalStockValue: number | null }> {
	const selectCols = isAdmin
		? 'id, name, sku, unit, current_stock, cost_price, category:categories(name)'
		: 'id, name, sku, unit, current_stock, category:categories(name)';

	let query = supabase
		.from('products')
		.select(selectCols)
		.eq('is_archived', false)
		.order('name', { ascending: true });

	if (categoryFilter) {
		query = query.eq('category_id', categoryFilter);
	}

	const { data, error } = await query;
	if (error) {
		throw new Error(`Failed to load current stock report: ${error.message}`);
	}

	let totalStockValue = 0;
	const rows: CurrentStockRow[] = (data ?? []).map((item) => {
		const row = item as unknown as {
			id: string;
			name: string;
			sku: string;
			unit: 'pcs' | 'kg' | 'm';
			current_stock: number;
			cost_price?: number;
			category?: { name: string } | null;
		};
		const stock = Number(row.current_stock);
		const base: CurrentStockRow = {
			id: row.id,
			name: row.name,
			sku: row.sku,
			category_name: row.category?.name ?? 'Uncategorized',
			unit: row.unit,
			current_stock: stock
		};

		if (isAdmin) {
			const cost = Number(row.cost_price ?? 0);
			const value = Math.round(stock * cost * 100) / 100;
			totalStockValue += value;
			base.cost_price = cost;
			base.stock_value = value;
		}

		return base;
	});

	return {
		rows,
		totalStockValue: isAdmin ? Math.round(totalStockValue * 100) / 100 : null
	};
}

export async function getLowStockReport(supabase: SupabaseClient): Promise<LowStockReportRow[]> {
	const { data, error } = await supabase.from('dashboard_low_stock').select('*');
	if (error) {
		throw new Error(`Failed to load low-stock report: ${error.message}`);
	}

	return (data ?? []).map((item) => {
		const row = item as {
			id: string;
			name: string;
			sku: string;
			unit: 'pcs' | 'kg' | 'm';
			current_stock: number;
			low_stock_threshold: number;
			category_name: string | null;
		};
		const stock = Number(row.current_stock);
		const threshold = Number(row.low_stock_threshold);
		return {
			id: row.id,
			name: row.name,
			sku: row.sku,
			category_name: row.category_name ?? 'Uncategorized',
			unit: row.unit,
			current_stock: stock,
			low_stock_threshold: threshold,
			deficit: Math.max(0, Math.round((threshold - stock) * 1000) / 1000)
		};
	});
}

function buildMovementsQuery(
	supabase: SupabaseClient,
	filters: Pick<ReportFilters, 'from' | 'to' | 'type' | 'category'>
) {
	let query = supabase
		.from('stock_movements')
		.select(
			'id, created_at, type, quantity, reason, supplier, note, created_by, product:products!inner(id, name, sku, unit, category_id, current_stock, category:categories(name)), actor:profiles(*)'
		)
		.gte('created_at', `${filters.from}T00:00:00.000Z`)
		.lte('created_at', `${filters.to}T23:59:59.999Z`)
		.order('created_at', { ascending: false });

	if (filters.type) {
		query = query.eq('type', filters.type);
	}
	if (filters.category) {
		query = query.eq('product.category_id', filters.category);
	}

	return query;
}

function mapMovementRow(raw: unknown): MovementReportRow {
	const m = raw as {
		id: string;
		created_at: string;
		type: 'in' | 'out';
		quantity: number;
		reason: string;
		supplier: string | null;
		note: string | null;
		created_by: string;
		product?: {
			name: string;
			sku: string;
			unit: string;
			category?: { name: string } | null;
		} | null;
		actor?: {
			full_name?: string | null;
			name?: string | null;
			email?: string | null;
			role?: string | null;
		} | null;
	};

	const actor =
		m.actor?.full_name || m.actor?.name || m.actor?.email || m.actor?.role || m.created_by.slice(0, 8);

	return {
		id: m.id,
		created_at: m.created_at,
		product_name: m.product?.name ?? 'Unknown',
		sku: m.product?.sku ?? '',
		category_name: m.product?.category?.name ?? 'Uncategorized',
		unit: m.product?.unit ?? '',
		type: m.type,
		quantity: Number(m.quantity),
		reason: m.reason,
		supplier: m.supplier,
		note: m.note,
		actor
	};
}

export async function getMovementsReport(
	supabase: SupabaseClient,
	filters: Pick<ReportFilters, 'from' | 'to' | 'type' | 'category'>
): Promise<{
	rows: MovementReportRow[];
	totalIn: number;
	totalOut: number;
}> {
	const { data, error } = await buildMovementsQuery(supabase, filters);
	if (error) {
		throw new Error(`Failed to load movement report: ${error.message}`);
	}

	let totalIn = 0;
	let totalOut = 0;
	const rows = (data ?? []).map((item) => {
		const mapped = mapMovementRow(item);
		if (mapped.type === 'in') totalIn += mapped.quantity;
		else totalOut += mapped.quantity;
		return mapped;
	});

	return {
		rows,
		totalIn: Math.round(totalIn * 1000) / 1000,
		totalOut: Math.round(totalOut * 1000) / 1000
	};
}

export async function getTopMovingItems(
	supabase: SupabaseClient,
	filters: Pick<ReportFilters, 'from' | 'to' | 'category'>
): Promise<TopMovingItem[]> {
	let query = supabase
		.from('stock_movements')
		.select(
			'product_id, quantity, product:products!inner(id, name, sku, unit, current_stock, category_id, category:categories(name))'
		)
		.eq('type', 'out')
		.gte('created_at', `${filters.from}T00:00:00.000Z`)
		.lte('created_at', `${filters.to}T23:59:59.999Z`);

	if (filters.category) {
		query = query.eq('product.category_id', filters.category);
	}

	const { data, error } = await query;
	if (error) {
		throw new Error(`Failed to load top moving items: ${error.message}`);
	}

	const map = new Map<string, TopMovingItem>();
	for (const raw of data ?? []) {
		const m = raw as unknown as {
			product_id: string;
			quantity: number;
			product?: {
				id: string;
				name: string;
				sku: string;
				unit: string;
				current_stock: number;
				category?: { name: string } | null;
			} | null;
		};
		if (!m.product) continue;
		const existing = map.get(m.product_id);
		const qty = Number(m.quantity);
		if (existing) {
			existing.total_out = Math.round((existing.total_out + qty) * 1000) / 1000;
			existing.movement_count += 1;
		} else {
			map.set(m.product_id, {
				product_id: m.product_id,
				name: m.product.name,
				sku: m.product.sku,
				category_name: m.product.category?.name ?? 'Uncategorized',
				unit: m.product.unit,
				current_stock: Number(m.product.current_stock),
				total_out: qty,
				movement_count: 1
			});
		}
	}

	return Array.from(map.values())
		.sort((a, b) => b.total_out - a.total_out || a.name.localeCompare(b.name))
		.slice(0, 10);
}

export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
	if (value === null || value === undefined) return '';
	if (typeof value === 'number' || typeof value === 'boolean') {
		return String(value);
	}
	let str = String(value);
	if (/^[=+\-@\t\r]/.test(str)) {
		str = `'${str}`;
	}
	if (/[",\r\n]/.test(str)) {
		return `"${str.replace(/"/g, '""')}"`;
	}
	return str;
}

export function formatCsvRow(cells: Array<string | number | boolean | null | undefined>): string {
	return `${cells.map(escapeCsvCell).join(',')}\r\n`;
}

export async function* streamMovementsBatches(
	supabase: SupabaseClient,
	filters: Pick<ReportFilters, 'from' | 'to' | 'type' | 'category'>,
	batchSize = 500
): AsyncGenerator<MovementReportRow[]> {
	let offset = 0;
	while (true) {
		const { data, error } = await buildMovementsQuery(supabase, filters).range(
			offset,
			offset + batchSize - 1
		);
		if (error) {
			throw new Error(`Failed to export movement report: ${error.message}`);
		}
		const batch = (data ?? []).map(mapMovementRow);
		if (batch.length === 0) break;
		yield batch;
		if (batch.length < batchSize) break;
		offset += batchSize;
	}
}
