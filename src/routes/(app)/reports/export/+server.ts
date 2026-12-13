import type { RequestHandler } from './$types';
import { requireAuth } from '#lib/server/auth';
import { formatMovementReason } from '#lib/schemas/stock';
import {
	formatCsvRow,
	formatUtcDate,
	getCurrentStockReport,
	getLowStockReport,
	getTopMovingItems,
	getVarianceReport,
	getWastageReport,
	parseReportFilters,
	streamMovementsBatches,
	type ExportReportType
} from '#lib/server/reports';

export const GET: RequestHandler = async (event) => {
	const { supabase, isAdmin } = await requireAuth(event);
	const rawReport = event.url.searchParams.get('report');
	const report: ExportReportType =
		rawReport === 'low-stock' ||
		rawReport === 'movements' ||
		rawReport === 'top-moving' ||
		rawReport === 'wastage' ||
		rawReport === 'variance' ||
		rawReport === 'current-stock'
			? rawReport
			: 'current-stock';

	const filters = parseReportFilters(event.url.searchParams, report === 'top-moving' ? 'movements' : report);
	const today = formatUtcDate(new Date());
	const filename = `${report}-report-${today}.csv`;

	const encoder = new TextEncoder();

	const stream = new ReadableStream<Uint8Array>({
		async start(controller) {
			try {
				if (report === 'current-stock') {
					const { rows, totalStockValue } = await getCurrentStockReport(
						supabase,
						isAdmin,
						filters.category
					);
					const headers = isAdmin
						? ['Item', 'Category', 'Stock', 'Unit', 'Price Per Unit', 'Stock Value']
						: ['Item', 'Category', 'Stock', 'Unit'];
					controller.enqueue(encoder.encode(formatCsvRow(headers)));

					for (const r of rows) {
						const line = isAdmin
							? [r.name, r.category_name, r.current_stock, r.unit, r.cost_price, r.stock_value]
							: [r.name, r.category_name, r.current_stock, r.unit];
						controller.enqueue(encoder.encode(formatCsvRow(line)));
					}

					const totalRow = isAdmin
						? ['TOTAL', `${rows.length} items`, '', '', '', totalStockValue]
						: ['TOTAL', `${rows.length} items`, '', ''];
					controller.enqueue(encoder.encode(formatCsvRow(totalRow)));
				} else if (report === 'low-stock') {
					const rows = await getLowStockReport(supabase);
					controller.enqueue(
						encoder.encode(
							formatCsvRow([
								'Item',
								'Category',
								'Current Stock',
								'Unit',
								'Alert At',
								'Short By'
							])
						)
					);
					for (const r of rows) {
						controller.enqueue(
							encoder.encode(
								formatCsvRow([
									r.name,
									r.category_name,
									r.current_stock,
									r.unit,
									r.low_stock_threshold,
									r.deficit
								])
							)
						);
					}
				} else if (report === 'top-moving') {
					const items = await getTopMovingItems(supabase, filters);
					controller.enqueue(
						encoder.encode(
							formatCsvRow([
								'Rank',
								'Item',
								'Category',
								'Total Used',
								'Unit',
								'Current Stock',
								'Entries'
							])
						)
					);
					items.forEach((item, idx) => {
						controller.enqueue(
							encoder.encode(
								formatCsvRow([
									idx + 1,
									item.name,
									item.category_name,
									item.total_out,
									item.unit,
									item.current_stock,
									item.movement_count
								])
							)
						);
					});
				} else if (report === 'wastage') {
					const wastage = await getWastageReport(supabase, isAdmin, filters);
					controller.enqueue(encoder.encode(formatCsvRow(['MONTHLY WASTAGE SUMMARY'])));
					const monthHeaders = isAdmin
						? ['Month', 'Entries', 'Quantities Wasted', 'Value Wasted (INR)']
						: ['Month', 'Entries', 'Quantities Wasted'];
					controller.enqueue(encoder.encode(formatCsvRow(monthHeaders)));
					for (const m of wastage.byMonth) {
						const qtySummary = m.unit_totals.map((u) => `${u.quantity} ${u.unit}`).join('; ');
						const row = isAdmin
							? [m.month, m.movement_count, qtySummary, m.total_value]
							: [m.month, m.movement_count, qtySummary];
						controller.enqueue(encoder.encode(formatCsvRow(row)));
					}

					controller.enqueue(encoder.encode(formatCsvRow([])));
					controller.enqueue(encoder.encode(formatCsvRow(['WASTAGE BY ITEM'])));
					const itemHeaders = isAdmin
						? ['Item', 'Category', 'Quantity Wasted', 'Unit', 'Entries', 'Price Per Unit', 'Value Wasted (INR)']
						: ['Item', 'Category', 'Quantity Wasted', 'Unit', 'Entries'];
					controller.enqueue(encoder.encode(formatCsvRow(itemHeaders)));
					for (const item of wastage.byItem) {
						const row = isAdmin
							? [
									item.name,
									item.category_name,
									item.total_quantity,
									item.unit,
									item.movement_count,
									item.cost_price,
									item.total_value
								]
							: [item.name, item.category_name, item.total_quantity, item.unit, item.movement_count];
						controller.enqueue(encoder.encode(formatCsvRow(row)));
					}
					if (isAdmin) {
						controller.enqueue(
							encoder.encode(
								formatCsvRow(['TOTAL', '', '', '', wastage.totalEntries, '', wastage.totalValue])
							)
						);
					}
				} else if (report === 'variance') {
					const variance = await getVarianceReport(supabase, isAdmin, filters);
					controller.enqueue(encoder.encode(formatCsvRow(['STOCK VARIANCE BY DAY'])));
					const dayHeaders = isAdmin
						? ['Day', 'Adjustments', 'Missing', 'Extra', 'Net Value (INR)']
						: ['Day', 'Adjustments', 'Missing', 'Extra'];
					controller.enqueue(encoder.encode(formatCsvRow(dayHeaders)));
					for (const d of variance.byDay) {
						const missStr = d.missing_units.map((u) => `${u.quantity} ${u.unit}`).join('; ') || '—';
						const extraStr = d.extra_units.map((u) => `${u.quantity} ${u.unit}`).join('; ') || '—';
						const row = isAdmin
							? [d.day, d.entry_count, missStr, extraStr, d.net_value]
							: [d.day, d.entry_count, missStr, extraStr];
						controller.enqueue(encoder.encode(formatCsvRow(row)));
					}

					controller.enqueue(encoder.encode(formatCsvRow([])));
					controller.enqueue(encoder.encode(formatCsvRow(['STOCK VARIANCE BY ITEM'])));
					const itemHeaders = isAdmin
						? ['Item', 'Category', 'Adjustments', 'Missing Qty', 'Extra Qty', 'Net Diff', 'Unit', 'Net Value (INR)']
						: ['Item', 'Category', 'Adjustments', 'Missing Qty', 'Extra Qty', 'Net Diff', 'Unit'];
					controller.enqueue(encoder.encode(formatCsvRow(itemHeaders)));
					for (const item of variance.byItem) {
						const row = isAdmin
							? [
									item.name,
									item.category_name,
									item.entry_count,
									item.missing_qty,
									item.extra_qty,
									item.net_qty,
									item.unit,
									item.net_value
								]
							: [
									item.name,
									item.category_name,
									item.entry_count,
									item.missing_qty,
									item.extra_qty,
									item.net_qty,
									item.unit
								];
						controller.enqueue(encoder.encode(formatCsvRow(row)));
					}
					if (isAdmin) {
						controller.enqueue(
							encoder.encode(
								formatCsvRow(['TOTAL', '', variance.totalEntries, '', '', '', '', variance.netValue])
							)
						);
					}
				} else {
					controller.enqueue(
						encoder.encode(
							formatCsvRow([
								'Date',
								'Item',
								'Category',
								'Type',
								'Quantity',
								'Unit',
								'Reason',
								'Use Before',
								'Supplier',
								'Note',
								'Recorded By'
							])
						)
					);
					let totalIn = 0;
					let totalOut = 0;
					for await (const batch of streamMovementsBatches(supabase, filters)) {
						for (const m of batch) {
							if (m.type === 'in') totalIn += m.quantity;
							else totalOut += m.quantity;
							controller.enqueue(
								encoder.encode(
									formatCsvRow([
										m.created_at,
										m.product_name,
										m.category_name,
										m.type,
										m.quantity,
										m.unit,
										formatMovementReason(m.reason),
										m.use_before ?? '',
										m.supplier ?? '',
										m.note ?? '',
										m.actor
									])
								)
							);
						}
					}
					controller.enqueue(
						encoder.encode(
							formatCsvRow([
								'TOTALS',
								'',
								'',
								'in / out',
								`+${Math.round(totalIn * 1000) / 1000} / -${Math.round(totalOut * 1000) / 1000}`,
								'',
								'',
								'',
								'',
								'',
								''
							])
						)
					);
				}

				controller.close();
			} catch (err) {
				controller.error(err);
			}
		}
	});

	return new Response(stream, {
		headers: {
			'Content-Type': 'text/csv; charset=utf-8',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Cache-Control': 'no-store'
		}
	});
};
