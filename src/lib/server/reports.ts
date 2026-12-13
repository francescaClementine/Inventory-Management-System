import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProductUnit } from '#lib/schemas/product';
import { formatRoleLabel } from '#lib/server/stock';

export type ReportTab = 'current-stock' | 'low-stock' | 'movements' | 'wastage' | 'variance';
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
	category_name: string;
	unit: ProductUnit;
	current_stock: number;
	cost_price?: number;
	stock_value?: number;
}

export interface LowStockReportRow {
	id: string;
	name: string;
	category_name: string;
	unit: ProductUnit;
	current_stock: number;
	low_stock_threshold: number;
	deficit: number;
}

export interface MovementReportRow {
	id: string;
	created_at: string;
	product_name: string;
	category_name: string;
	unit: string;
	type: 'in' | 'out';
	quantity: number;
	reason: string;
	use_before: string | null;
	supplier: string | null;
	note: string | null;
	actor: string;
}

export interface TopMovingItem {
	product_id: string;
	name: string;
	category_name: string;
	unit: string;
	current_stock: number;
	total_out: number;
	movement_count: number;
}

export interface WastageByItemRow {
	product_id: string;
	name: string;
	category_name: string;
	unit: string;
	total_quantity: number;
	movement_count: number;
	cost_price?: number;
	total_value?: number;
}

export interface WastageByMonthRow {
	month: string;
	movement_count: number;
	unit_totals: Array<{ unit: string; quantity: number }>;
	total_value?: number;
}

export interface WastageReport {
	byItem: WastageByItemRow[];
	byMonth: WastageByMonthRow[];
	totalEntries: number;
	totalValue: number | null;
}

export interface VarianceByDayRow {
	day: string;
	entry_count: number;
	missing_units: Array<{ unit: string; quantity: number }>;
	extra_units: Array<{ unit: string; quantity: number }>;
	net_value?: number;
}

export interface VarianceByItemRow {
	product_id: string;
	name: string;
	category_name: string;
	unit: string;
	entry_count: number;
	missing_qty: number;
	extra_qty: number;
	net_qty: number;
	cost_price?: number;
	net_value?: number;
}

export interface VarianceReport {
	byDay: VarianceByDayRow[];
	byItem: VarianceByItemRow[];
	totalEntries: number;
	missingEntries: number;
	extraEntries: number;
	netValue: number | null;
}

export function formatUtcDate(date: Date): string {
	return date.toISOString().slice(0, 10);
}

export function defaultDateRange(tab: ReportTab = 'movements'): { from: string; to: string } {
	const now = new Date();
	const to = formatUtcDate(now);
	const lookbackDays = tab === 'wastage' ? 179 : 29;
	const fromDate = new Date(
		Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - lookbackDays)
	);
	return { from: formatUtcDate(fromDate), to };
}

export function parseReportFilters(searchParams: URLSearchParams, reportOverride?: string | null): ReportFilters {
	const rawTab = reportOverride ?? searchParams.get('tab');
	const tab: ReportTab =
		rawTab === 'low-stock' ||
		rawTab === 'movements' ||
		rawTab === 'wastage' ||
		rawTab === 'variance' ||
		rawTab === 'current-stock'
			? rawTab
			: 'current-stock';

	const defaults = defaultDateRange(tab);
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
		? 'id, name, unit, current_stock, cost_price, category:categories(name)'
		: 'id, name, unit, current_stock, category:categories(name)';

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
			unit: ProductUnit;
			current_stock: number;
			cost_price?: number;
			category?: { name: string } | null;
		};
		const stock = Number(row.current_stock);
		const base: CurrentStockRow = {
			id: row.id,
			name: row.name,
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
			unit: ProductUnit;
			current_stock: number;
			low_stock_threshold: number;
			category_name: string | null;
		};
		const stock = Number(row.current_stock);
		const threshold = Number(row.low_stock_threshold);
		return {
			id: row.id,
			name: row.name,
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
			'id, created_at, type, quantity, reason, use_before, supplier, note, created_by, product:products!inner(id, name, unit, category_id, current_stock, category:categories(name)), actor:profiles(*)'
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
		use_before: string | null;
		supplier: string | null;
		note: string | null;
		created_by: string;
		product?: {
			name: string;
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
		m.actor?.full_name ||
		m.actor?.name ||
		m.actor?.email ||
		formatRoleLabel(m.actor?.role) ||
		m.created_by.slice(0, 8);

	return {
		id: m.id,
		created_at: m.created_at,
		product_name: m.product?.name ?? 'Unknown',
		category_name: m.product?.category?.name ?? 'Uncategorized',
		unit: m.product?.unit ?? '',
		type: m.type,
		quantity: Number(m.quantity),
		reason: m.reason,
		use_before: m.use_before ?? null,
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
			'product_id, quantity, product:products!inner(id, name, unit, current_stock, category_id, category:categories(name))'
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

export async function getWastageReport(
	supabase: SupabaseClient,
	isAdmin: boolean,
	filters: Pick<ReportFilters, 'from' | 'to' | 'category'>
): Promise<WastageReport> {
	const productSelect = isAdmin
		? 'id, name, unit, cost_price, category_id, category:categories(name)'
		: 'id, name, unit, category_id, category:categories(name)';

	let query = supabase
		.from('stock_movements')
		.select(`product_id, quantity, created_at, product:products!inner(${productSelect})`)
		.eq('reason', 'wasted')
		.gte('created_at', `${filters.from}T00:00:00.000Z`)
		.lte('created_at', `${filters.to}T23:59:59.999Z`)
		.order('created_at', { ascending: false });

	if (filters.category) {
		query = query.eq('product.category_id', filters.category);
	}

	const { data, error } = await query;
	if (error) {
		throw new Error(`Failed to load wastage report: ${error.message}`);
	}

	const itemMap = new Map<string, WastageByItemRow>();
	const monthMap = new Map<
		string,
		{ movement_count: number; units: Map<string, number>; total_value: number }
	>();
	let grandValue = 0;

	for (const raw of data ?? []) {
		const row = raw as unknown as {
			product_id: string;
			quantity: number;
			created_at: string;
			product?: {
				id: string;
				name: string;
				unit: string;
				cost_price?: number;
				category?: { name: string } | null;
			} | null;
		};
		if (!row.product) continue;

		const qty = Number(row.quantity);
		const unitCost = isAdmin ? Number(row.product.cost_price ?? 0) : 0;
		const val = isAdmin ? Math.round(qty * unitCost * 100) / 100 : 0;
		grandValue += val;

		const existingItem = itemMap.get(row.product_id);
		if (existingItem) {
			existingItem.total_quantity = Math.round((existingItem.total_quantity + qty) * 1000) / 1000;
			existingItem.movement_count += 1;
			if (isAdmin) {
				existingItem.total_value = Math.round(((existingItem.total_value ?? 0) + val) * 100) / 100;
			}
		} else {
			itemMap.set(row.product_id, {
				product_id: row.product_id,
				name: row.product.name,
				category_name: row.product.category?.name ?? 'Uncategorized',
				unit: row.product.unit,
				total_quantity: qty,
				movement_count: 1,
				...(isAdmin ? { cost_price: unitCost, total_value: val } : {})
			});
		}

		const istDate = new Date(new Date(row.created_at).getTime() + 330 * 60 * 1000);
		const monthKey = istDate.toISOString().slice(0, 7);
		const mEntry = monthMap.get(monthKey) ?? {
			movement_count: 0,
			units: new Map<string, number>(),
			total_value: 0
		};
		mEntry.movement_count += 1;
		mEntry.units.set(
			row.product.unit,
			Math.round(((mEntry.units.get(row.product.unit) ?? 0) + qty) * 1000) / 1000
		);
		mEntry.total_value = Math.round((mEntry.total_value + val) * 100) / 100;
		monthMap.set(monthKey, mEntry);
	}

	const byItem = Array.from(itemMap.values()).sort((a, b) =>
		isAdmin
			? (b.total_value ?? 0) - (a.total_value ?? 0) || b.total_quantity - a.total_quantity
			: b.total_quantity - a.total_quantity || a.name.localeCompare(b.name)
	);

	const byMonth: WastageByMonthRow[] = Array.from(monthMap.entries())
		.sort(([a], [b]) => b.localeCompare(a))
		.map(([month, info]) => ({
			month,
			movement_count: info.movement_count,
			unit_totals: Array.from(info.units.entries())
				.sort(([ua], [ub]) => ua.localeCompare(ub))
				.map(([unit, quantity]) => ({ unit, quantity })),
			...(isAdmin ? { total_value: info.total_value } : {})
		}));

	return {
		byItem,
		byMonth,
		totalEntries: (data ?? []).length,
		totalValue: isAdmin ? Math.round(grandValue * 100) / 100 : null
	};
}

export async function getVarianceReport(
	supabase: SupabaseClient,
	isAdmin: boolean,
	filters: Pick<ReportFilters, 'from' | 'to' | 'category'>
): Promise<VarianceReport> {
	const productSelect = isAdmin
		? 'id, name, unit, cost_price, category_id, category:categories(name)'
		: 'id, name, unit, category_id, category:categories(name)';

	let query = supabase
		.from('stock_movements')
		.select(`product_id, type, quantity, created_at, product:products!inner(${productSelect})`)
		.eq('reason', 'adjustment')
		.ilike('note', '%closing count%')
		.gte('created_at', `${filters.from}T00:00:00.000Z`)
		.lte('created_at', `${filters.to}T23:59:59.999Z`)
		.order('created_at', { ascending: false });

	if (filters.category) {
		query = query.eq('product.category_id', filters.category);
	}

	const { data, error } = await query;
	if (error) {
		throw new Error(`Failed to load stock variance report: ${error.message}`);
	}

	const itemMap = new Map<string, VarianceByItemRow>();
	const dayMap = new Map<
		string,
		{
			entry_count: number;
			missingUnits: Map<string, number>;
			extraUnits: Map<string, number>;
			net_value: number;
		}
	>();

	let missingEntries = 0;
	let extraEntries = 0;
	let grandNetValue = 0;

	for (const raw of data ?? []) {
		const row = raw as unknown as {
			product_id: string;
			type: 'in' | 'out';
			quantity: number;
			created_at: string;
			product?: {
				id: string;
				name: string;
				unit: string;
				cost_price?: number;
				category?: { name: string } | null;
			} | null;
		};
		if (!row.product) continue;

		const qty = Number(row.quantity);
		const signedQty = row.type === 'in' ? qty : -qty;
		if (row.type === 'out') missingEntries += 1;
		else extraEntries += 1;

		const unitCost = isAdmin ? Number(row.product.cost_price ?? 0) : 0;
		const signedVal = isAdmin ? Math.round(signedQty * unitCost * 100) / 100 : 0;
		grandNetValue += signedVal;

		const existingItem = itemMap.get(row.product_id);
		if (existingItem) {
			existingItem.entry_count += 1;
			if (row.type === 'out') {
				existingItem.missing_qty = Math.round((existingItem.missing_qty + qty) * 1000) / 1000;
			} else {
				existingItem.extra_qty = Math.round((existingItem.extra_qty + qty) * 1000) / 1000;
			}
			existingItem.net_qty = Math.round((existingItem.net_qty + signedQty) * 1000) / 1000;
			if (isAdmin) {
				existingItem.net_value = Math.round(((existingItem.net_value ?? 0) + signedVal) * 100) / 100;
			}
		} else {
			itemMap.set(row.product_id, {
				product_id: row.product_id,
				name: row.product.name,
				category_name: row.product.category?.name ?? 'Uncategorized',
				unit: row.product.unit,
				entry_count: 1,
				missing_qty: row.type === 'out' ? qty : 0,
				extra_qty: row.type === 'in' ? qty : 0,
				net_qty: signedQty,
				...(isAdmin ? { cost_price: unitCost, net_value: signedVal } : {})
			});
		}

		const istDate = new Date(new Date(row.created_at).getTime() + 330 * 60 * 1000);
		const dayKey = istDate.toISOString().slice(0, 10);
		const dEntry = dayMap.get(dayKey) ?? {
			entry_count: 0,
			missingUnits: new Map<string, number>(),
			extraUnits: new Map<string, number>(),
			net_value: 0
		};
		dEntry.entry_count += 1;
		const targetUnitMap = row.type === 'out' ? dEntry.missingUnits : dEntry.extraUnits;
		targetUnitMap.set(
			row.product.unit,
			Math.round(((targetUnitMap.get(row.product.unit) ?? 0) + qty) * 1000) / 1000
		);
		dEntry.net_value = Math.round((dEntry.net_value + signedVal) * 100) / 100;
		dayMap.set(dayKey, dEntry);
	}

	const byItem = Array.from(itemMap.values()).sort((a, b) =>
		isAdmin
			? (a.net_value ?? 0) - (b.net_value ?? 0) || b.missing_qty - a.missing_qty
			: a.net_qty - b.net_qty || a.name.localeCompare(b.name)
	);

	const toUnitList = (m: Map<string, number>) =>
		Array.from(m.entries())
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([unit, quantity]) => ({ unit, quantity }));

	const byDay: VarianceByDayRow[] = Array.from(dayMap.entries())
		.sort(([a], [b]) => b.localeCompare(a))
		.map(([day, info]) => ({
			day,
			entry_count: info.entry_count,
			missing_units: toUnitList(info.missingUnits),
			extra_units: toUnitList(info.extraUnits),
			...(isAdmin ? { net_value: info.net_value } : {})
		}));

	return {
		byDay,
		byItem,
		totalEntries: (data ?? []).length,
		missingEntries,
		extraEntries,
		netValue: isAdmin ? Math.round(grandNetValue * 100) / 100 : null
	};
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
