import type { RequestHandler } from './$types';
import { requireAuth } from '#lib/server/auth';
import {
	formatCsvRow,
	formatUtcDate,
	getCurrentStockReport,
	getLowStockReport,
	getTopMovingItems,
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
		rawReport === 'current-stock'
			? rawReport
			: 'current-stock';

	const filters = parseReportFilters(event.url.searchParams);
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
						? ['Name', 'SKU', 'Category', 'Stock', 'Unit', 'Cost Price', 'Stock Value']
						: ['Name', 'SKU', 'Category', 'Stock', 'Unit'];
					controller.enqueue(encoder.encode(formatCsvRow(headers)));

					for (const r of rows) {
						const line = isAdmin
							? [r.name, r.sku, r.category_name, r.current_stock, r.unit, r.cost_price, r.stock_value]
							: [r.name, r.sku, r.category_name, r.current_stock, r.unit];
						controller.enqueue(encoder.encode(formatCsvRow(line)));
					}

					const totalRow = isAdmin
						? ['TOTAL', '', `${rows.length} items`, '', '', '', totalStockValue]
						: ['TOTAL', '', `${rows.length} items`, '', ''];
					controller.enqueue(encoder.encode(formatCsvRow(totalRow)));
				} else if (report === 'low-stock') {
					const rows = await getLowStockReport(supabase);
					controller.enqueue(
						encoder.encode(
							formatCsvRow([
								'Name',
								'SKU',
								'Category',
								'Current Stock',
								'Unit',
								'Threshold',
								'Below By'
							])
						)
					);
					for (const r of rows) {
						controller.enqueue(
							encoder.encode(
								formatCsvRow([
									r.name,
									r.sku,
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
								'Product',
								'SKU',
								'Category',
								'Total Out',
								'Unit',
								'Current Stock',
								'Movements'
							])
						)
					);
					items.forEach((item, idx) => {
						controller.enqueue(
							encoder.encode(
								formatCsvRow([
									idx + 1,
									item.name,
									item.sku,
									item.category_name,
									item.total_out,
									item.unit,
									item.current_stock,
									item.movement_count
								])
							)
						);
					});
				} else {
					controller.enqueue(
						encoder.encode(
							formatCsvRow([
								'Date',
								'Product',
								'SKU',
								'Category',
								'Type',
								'Quantity',
								'Unit',
								'Reason',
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
										m.sku,
										m.category_name,
										m.type,
										m.quantity,
										m.unit,
										m.reason,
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
								'',
								'in / out',
								`+${Math.round(totalIn * 1000) / 1000} / -${Math.round(totalOut * 1000) / 1000}`,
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
