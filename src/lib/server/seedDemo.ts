import type { SupabaseClient } from '@supabase/supabase-js';

export const DEMO_ADMIN_EMAIL = 'admin@demo.com';
export const DEMO_STAFF_EMAIL = 'staff@demo.com';
export const DEMO_PASSWORD = 'Demo@1234';

interface SeedProductSpec {
	name: string;
	sku: string;
	category: string;
	unit: 'pcs' | 'kg' | 'm';
	cost_price: number;
	selling_price: number;
	low_stock_threshold: number;
	supplier: string;
	initialStock: number;
	targetLow?: boolean;
}

const CATEGORIES = [
	'Fasteners & Nails',
	'Plumbing & PVC Pipes',
	'Electrical & Cables',
	'Paints & Primers',
	'Hand Tools',
	'Power Tools & Abrasives',
	'Adhesives & Sealants'
] as const;

const PRODUCTS: SeedProductSpec[] = [
	// Fasteners & Nails (8)
	{ name: 'MS Wire Nails 2 inch', sku: 'FST-WN2-KG', category: 'Fasteners & Nails', unit: 'kg', cost_price: 95, selling_price: 130, low_stock_threshold: 15, supplier: 'Bharat Fasteners', initialStock: 65 },
	{ name: 'MS Wire Nails 3 inch', sku: 'FST-WN3-KG', category: 'Fasteners & Nails', unit: 'kg', cost_price: 92, selling_price: 125, low_stock_threshold: 15, supplier: 'Bharat Fasteners', initialStock: 55 },
	{ name: 'Drywall Screws 38mm Black', sku: 'FST-DWS38', category: 'Fasteners & Nails', unit: 'pcs', cost_price: 1.2, selling_price: 2.0, low_stock_threshold: 250, supplier: 'Bharat Fasteners', initialStock: 1200 },
	{ name: 'Self-Tapping Wood Screws 50mm', sku: 'FST-WDS50', category: 'Fasteners & Nails', unit: 'pcs', cost_price: 2.1, selling_price: 3.5, low_stock_threshold: 200, supplier: 'Bharat Fasteners', initialStock: 900 },
	{ name: 'GI Hex Bolt & Nut M10x50', sku: 'FST-HBM10', category: 'Fasteners & Nails', unit: 'pcs', cost_price: 12, selling_price: 18, low_stock_threshold: 60, supplier: 'Unbrako Depot', initialStock: 240, targetLow: true },
	{ name: 'Sleeve Anchor Fastener M8', sku: 'FST-ANC8', category: 'Fasteners & Nails', unit: 'pcs', cost_price: 14, selling_price: 22, low_stock_threshold: 50, supplier: 'Unbrako Depot', initialStock: 220 },
	{ name: 'Brass Wood Screws 25mm', sku: 'FST-BRS25', category: 'Fasteners & Nails', unit: 'pcs', cost_price: 3.5, selling_price: 6.0, low_stock_threshold: 100, supplier: 'Bharat Fasteners', initialStock: 420 },
	{ name: 'GI Roofing Washers', sku: 'FST-WSH-KG', category: 'Fasteners & Nails', unit: 'kg', cost_price: 115, selling_price: 155, low_stock_threshold: 10, supplier: 'Bharat Fasteners', initialStock: 35 },

	// Plumbing & PVC Pipes (7)
	{ name: 'UPVC Pipe 1 inch Sch-40', sku: 'PLB-PVC1-M', category: 'Plumbing & PVC Pipes', unit: 'm', cost_price: 78, selling_price: 110, low_stock_threshold: 30, supplier: 'Astral Pipes Dist.', initialStock: 140 },
	{ name: 'UPVC Pipe 2 inch Sch-40', sku: 'PLB-PVC2-M', category: 'Plumbing & PVC Pipes', unit: 'm', cost_price: 165, selling_price: 220, low_stock_threshold: 24, supplier: 'Astral Pipes Dist.', initialStock: 96 },
	{ name: 'CPVC Hot Water Pipe 3/4 inch', sku: 'PLB-CPVC34-M', category: 'Plumbing & PVC Pipes', unit: 'm', cost_price: 92, selling_price: 130, low_stock_threshold: 25, supplier: 'Astral Pipes Dist.', initialStock: 110, targetLow: true },
	{ name: 'PVC Elbow 90deg 1 inch', sku: 'PLB-ELB1', category: 'Plumbing & PVC Pipes', unit: 'pcs', cost_price: 18, selling_price: 30, low_stock_threshold: 40, supplier: 'Finolex Agency', initialStock: 160 },
	{ name: 'Brass Ball Valve 1 inch', sku: 'PLB-BV1', category: 'Plumbing & PVC Pipes', unit: 'pcs', cost_price: 340, selling_price: 460, low_stock_threshold: 10, supplier: 'Zoloto Valves', initialStock: 38 },
	{ name: 'PTFE Thread Seal Tape 12m', sku: 'PLB-PTFE', category: 'Plumbing & PVC Pipes', unit: 'pcs', cost_price: 14, selling_price: 25, low_stock_threshold: 50, supplier: 'Finolex Agency', initialStock: 180 },
	{ name: 'PVC Solvent Cement 250ml', sku: 'PLB-SOL250', category: 'Plumbing & PVC Pipes', unit: 'pcs', cost_price: 135, selling_price: 185, low_stock_threshold: 12, supplier: 'Astral Pipes Dist.', initialStock: 42 },

	// Electrical & Cables (7)
	{ name: 'FR Copper Wire 1.5 sq mm', sku: 'ELC-FR15-M', category: 'Electrical & Cables', unit: 'm', cost_price: 18, selling_price: 26, low_stock_threshold: 90, supplier: 'Polycab Distributors', initialStock: 450 },
	{ name: 'FR Copper Wire 2.5 sq mm', sku: 'ELC-FR25-M', category: 'Electrical & Cables', unit: 'm', cost_price: 29, selling_price: 40, low_stock_threshold: 90, supplier: 'Polycab Distributors', initialStock: 360, targetLow: true },
	{ name: '3-Core Flexible Cable 4 sq mm', sku: 'ELC-3C40-M', category: 'Electrical & Cables', unit: 'm', cost_price: 112, selling_price: 150, low_stock_threshold: 40, supplier: 'Havells Hub', initialStock: 150 },
	{ name: 'Modular 1-Way Switch 6A', sku: 'ELC-SW6A', category: 'Electrical & Cables', unit: 'pcs', cost_price: 32, selling_price: 48, low_stock_threshold: 40, supplier: 'Anchor Electricals', initialStock: 170 },
	{ name: 'Modular Power Socket 16A', sku: 'ELC-SK16A', category: 'Electrical & Cables', unit: 'pcs', cost_price: 88, selling_price: 125, low_stock_threshold: 25, supplier: 'Anchor Electricals', initialStock: 95 },
	{ name: 'PVC Electrical Conduit 20mm', sku: 'ELC-CND20-M', category: 'Electrical & Cables', unit: 'm', cost_price: 24, selling_price: 36, low_stock_threshold: 50, supplier: 'Havells Hub', initialStock: 210 },
	{ name: 'MCB Single Pole 16A C-Curve', sku: 'ELC-MCB16', category: 'Electrical & Cables', unit: 'pcs', cost_price: 145, selling_price: 210, low_stock_threshold: 15, supplier: 'Havells Hub', initialStock: 55 },

	// Paints & Primers (7)
	{ name: 'Exterior Weathercoat White 4L', sku: 'PNT-EXTW-4L', category: 'Paints & Primers', unit: 'pcs', cost_price: 980, selling_price: 1290, low_stock_threshold: 6, supplier: 'Asian Paints Depot', initialStock: 26 },
	{ name: 'Interior Matte Ivory 4L', sku: 'PNT-INTI-4L', category: 'Paints & Primers', unit: 'pcs', cost_price: 860, selling_price: 1150, low_stock_threshold: 6, supplier: 'Asian Paints Depot', initialStock: 24 },
	{ name: 'Red Oxide Metal Primer 1L', sku: 'PNT-PRM1L', category: 'Paints & Primers', unit: 'pcs', cost_price: 210, selling_price: 290, low_stock_threshold: 10, supplier: 'Berger Supply', initialStock: 38, targetLow: true },
	{ name: 'Clear PU Wood Varnish 1L', sku: 'PNT-VRN1L', category: 'Paints & Primers', unit: 'pcs', cost_price: 340, selling_price: 460, low_stock_threshold: 8, supplier: 'Berger Supply', initialStock: 30 },
	{ name: 'Synthetic Enamel Gloss Black 1L', sku: 'PNT-ENB1L', category: 'Paints & Primers', unit: 'pcs', cost_price: 245, selling_price: 330, low_stock_threshold: 8, supplier: 'Asian Paints Depot', initialStock: 32 },
	{ name: 'Mineral Turpentine Thinner 1L', sku: 'PNT-MTT1L', category: 'Paints & Primers', unit: 'pcs', cost_price: 115, selling_price: 160, low_stock_threshold: 12, supplier: 'Berger Supply', initialStock: 48 },
	{ name: 'Acrylic Wall Putty 20kg Bag', sku: 'PNT-PTY20', category: 'Paints & Primers', unit: 'pcs', cost_price: 540, selling_price: 720, low_stock_threshold: 10, supplier: 'Birla White Agency', initialStock: 40 },

	// Hand Tools (7)
	{ name: 'Tubular Claw Hammer 500g', sku: 'HTL-CH500', category: 'Hand Tools', unit: 'pcs', cost_price: 220, selling_price: 320, low_stock_threshold: 8, supplier: 'Taparia Tools Co.', initialStock: 28 },
	{ name: 'Adjustable Spanner 10 inch', sku: 'HTL-SPN10', category: 'Hand Tools', unit: 'pcs', cost_price: 260, selling_price: 375, low_stock_threshold: 8, supplier: 'Taparia Tools Co.', initialStock: 25 },
	{ name: 'Insulated Combination Pliers 8 inch', sku: 'HTL-PLR8', category: 'Hand Tools', unit: 'pcs', cost_price: 185, selling_price: 270, low_stock_threshold: 10, supplier: 'Taparia Tools Co.', initialStock: 34 },
	{ name: '2-in-1 Screwdriver Tester Set', sku: 'HTL-SCR2', category: 'Hand Tools', unit: 'pcs', cost_price: 95, selling_price: 145, low_stock_threshold: 12, supplier: 'Stanley Hardware', initialStock: 45 },
	{ name: 'Heavy Duty Hacksaw Frame 12 inch', sku: 'HTL-HSW12', category: 'Hand Tools', unit: 'pcs', cost_price: 210, selling_price: 310, low_stock_threshold: 6, supplier: 'Stanley Hardware', initialStock: 22 },
	{ name: 'Steel Measuring Tape 5m', sku: 'HTL-MT5M', category: 'Hand Tools', unit: 'pcs', cost_price: 110, selling_price: 165, low_stock_threshold: 10, supplier: 'Freemans Tools', initialStock: 36 },
	{ name: 'Aluminium Spirit Level 24 inch', sku: 'HTL-SPL24', category: 'Hand Tools', unit: 'pcs', cost_price: 320, selling_price: 450, low_stock_threshold: 5, supplier: 'Freemans Tools', initialStock: 18 },

	// Power Tools & Abrasives (6)
	{ name: 'Angle Grinder 4 inch 850W', sku: 'PTL-AG4', category: 'Power Tools & Abrasives', unit: 'pcs', cost_price: 1850, selling_price: 2450, low_stock_threshold: 4, supplier: 'Bosch Hardware Supply', initialStock: 14 },
	{ name: 'SDS Masonry Drill Bit 8mm', sku: 'PTL-MDB8', category: 'Power Tools & Abrasives', unit: 'pcs', cost_price: 85, selling_price: 130, low_stock_threshold: 15, supplier: 'Bosch Hardware Supply', initialStock: 50 },
	{ name: 'Metal Cutting Disc 4 inch', sku: 'PTL-MCD4', category: 'Power Tools & Abrasives', unit: 'pcs', cost_price: 22, selling_price: 35, low_stock_threshold: 40, supplier: 'Norton Abrasives', initialStock: 180, targetLow: true },
	{ name: 'Waterproof Sandpaper 120 Grit', sku: 'PTL-SP120', category: 'Power Tools & Abrasives', unit: 'pcs', cost_price: 12, selling_price: 20, low_stock_threshold: 50, supplier: 'Norton Abrasives', initialStock: 220 },
	{ name: 'TCT Wood Circular Blade 7 inch', sku: 'PTL-WCB7', category: 'Power Tools & Abrasives', unit: 'pcs', cost_price: 390, selling_price: 540, low_stock_threshold: 5, supplier: 'Bosch Hardware Supply', initialStock: 18 },
	{ name: 'Zirconia Flap Disc 4 inch', sku: 'PTL-FLP4', category: 'Power Tools & Abrasives', unit: 'pcs', cost_price: 48, selling_price: 75, low_stock_threshold: 20, supplier: 'Norton Abrasives', initialStock: 75 },

	// Adhesives & Sealants (6)
	{ name: 'Neutral Silicone Sealant Clear 280ml', sku: 'ADH-SIL280', category: 'Adhesives & Sealants', unit: 'pcs', cost_price: 165, selling_price: 235, low_stock_threshold: 12, supplier: 'Pidilite Traders', initialStock: 45 },
	{ name: 'Epoxy Metal Putty 100g', sku: 'ADH-EPX100', category: 'Adhesives & Sealants', unit: 'pcs', cost_price: 58, selling_price: 85, low_stock_threshold: 15, supplier: 'Pidilite Traders', initialStock: 55, targetLow: true },
	{ name: 'Synthetic Wood Glue PVA 1kg', sku: 'ADH-PVA1KG', category: 'Adhesives & Sealants', unit: 'pcs', cost_price: 225, selling_price: 310, low_stock_threshold: 10, supplier: 'Pidilite Traders', initialStock: 36 },
	{ name: 'Painter Masking Tape 24mm Roll', sku: 'ADH-MSK24', category: 'Adhesives & Sealants', unit: 'pcs', cost_price: 35, selling_price: 55, low_stock_threshold: 25, supplier: '3M Industrial', initialStock: 95 },
	{ name: 'Heavy Duty Foam Mounting Tape', sku: 'ADH-FMT-M', category: 'Adhesives & Sealants', unit: 'm', cost_price: 28, selling_price: 45, low_stock_threshold: 20, supplier: '3M Industrial', initialStock: 80 },
	{ name: 'HDPE Waterproof Tarpaulin 3m Width', sku: 'ADH-TRP-M', category: 'Adhesives & Sealants', unit: 'm', cost_price: 140, selling_price: 195, low_stock_threshold: 15, supplier: 'Supreme Polymers', initialStock: 50 }
];

function createRng(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

async function ensureDemoUser(
	adminClient: SupabaseClient,
	existingUsers: Array<{ id: string; email?: string }>,
	email: string,
	fullName: string,
	role: 'admin' | 'staff'
): Promise<string> {
	const existing = existingUsers.find((u) => u.email?.toLowerCase() === email.toLowerCase());
	let userId: string;

	if (existing) {
		const { data: updated, error: updateErr } = await adminClient.auth.admin.updateUserById(
			existing.id,
			{
				password: DEMO_PASSWORD,
				email_confirm: true,
				user_metadata: { full_name: fullName },
				app_metadata: { role }
			}
		);
		if (updateErr || !updated.user) {
			throw new Error(`Failed to update demo user ${email}: ${updateErr?.message}`);
		}
		userId = updated.user.id;
	} else {
		const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
			email,
			password: DEMO_PASSWORD,
			email_confirm: true,
			user_metadata: { full_name: fullName },
			app_metadata: { role }
		});
		if (createErr || !created.user) {
			throw new Error(`Failed to create demo user ${email}: ${createErr?.message}`);
		}
		userId = created.user.id;
	}

	const { error: profileErr } = await adminClient.from('profiles').upsert(
		{
			id: userId,
			email,
			full_name: fullName,
			role
		},
		{ onConflict: 'id' }
	);

	if (profileErr) {
		throw new Error(`Failed to upsert profile for ${email}: ${profileErr.message}`);
	}

	return userId;
}

export async function runDemoSeed(adminClient: SupabaseClient): Promise<{
	categories: number;
	products: number;
	movements: number;
	lowStockCount: number;
}> {
	const { data: listed, error: listErr } = await adminClient.auth.admin.listUsers({
		page: 1,
		perPage: 200
	});
	if (listErr) {
		throw new Error(`Failed to list auth users: ${listErr.message}`);
	}

	const [adminId, staffId] = await Promise.all([
		ensureDemoUser(adminClient, listed.users, DEMO_ADMIN_EMAIL, 'Aarav Mehta (Owner)', 'admin'),
		ensureDemoUser(adminClient, listed.users, DEMO_STAFF_EMAIL, 'Priya Nair (Staff)', 'staff')
	]);

	// Idempotent wipe: movements -> products -> categories
	const { error: delMovErr } = await adminClient
		.from('stock_movements')
		.delete()
		.neq('id', '00000000-0000-0000-0000-000000000000');
	if (delMovErr) throw new Error(`Failed clearing stock_movements: ${delMovErr.message}`);

	const { error: delProdErr } = await adminClient
		.from('products')
		.delete()
		.neq('id', '00000000-0000-0000-0000-000000000000');
	if (delProdErr) throw new Error(`Failed clearing products: ${delProdErr.message}`);

	const { error: delCatErr } = await adminClient
		.from('categories')
		.delete()
		.neq('id', '00000000-0000-0000-0000-000000000000');
	if (delCatErr) throw new Error(`Failed clearing categories: ${delCatErr.message}`);

	// Insert categories
	const { data: insertedCats, error: catErr } = await adminClient
		.from('categories')
		.insert(CATEGORIES.map((name) => ({ name })))
		.select('id, name');
	if (catErr || !insertedCats) {
		throw new Error(`Failed inserting categories: ${catErr?.message}`);
	}

	const catIdByName = new Map(insertedCats.map((c) => [c.name, c.id]));

	// Insert products with current_stock = 0 (stock will be built strictly via movements)
	const { data: insertedProducts, error: prodErr } = await adminClient
		.from('products')
		.insert(
			PRODUCTS.map((p) => ({
				name: p.name,
				sku: p.sku,
				category_id: catIdByName.get(p.category),
				unit: p.unit,
				cost_price: p.cost_price,
				selling_price: p.selling_price,
				low_stock_threshold: p.low_stock_threshold,
				supplier: p.supplier,
				is_archived: false
			}))
		)
		.select('id, sku');
	if (prodErr || !insertedProducts) {
		throw new Error(`Failed inserting products: ${prodErr?.message}`);
	}

	const productIdBySku = new Map(insertedProducts.map((p) => [p.sku, p.id]));
	const simStock = new Map<string, number>();
	const movements: Array<{
		product_id: string;
		type: 'in' | 'out';
		quantity: number;
		reason: 'purchase' | 'sale' | 'damage' | 'return' | 'adjustment';
		note: string | null;
		supplier: string | null;
		created_by: string;
		created_at: string;
	}> = [];

	const rand = createRng(20261212);
	const now = new Date();
	const dayMs = 24 * 60 * 60 * 1000;

	const isoAt = (daysAgo: number, hourUtc: number, minuteUtc: number) => {
		const d = new Date(
			Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysAgo, hourUtc, minuteUtc)
		);
		return d.toISOString();
	};

	// Day -59: initial opening stock purchases for all 50 products
	for (let i = 0; i < PRODUCTS.length; i++) {
		const spec = PRODUCTS[i];
		const productId = productIdBySku.get(spec.sku)!;
		movements.push({
			product_id: productId,
			type: 'in',
			quantity: spec.initialStock,
			reason: 'purchase',
			note: 'Opening inventory batch',
			supplier: spec.supplier,
			created_by: adminId,
			created_at: isoAt(59, 4 + (i % 4), (i * 7) % 60)
		});
		simStock.set(spec.sku, spec.initialStock);
	}

	// Days -57 to -1: 2 months of weekend-heavy sales, occasional damage/returns, and restocks
	for (let daysAgo = 57; daysAgo >= 1; daysAgo--) {
		const dayDate = new Date(now.getTime() - daysAgo * dayMs);
		const dow = dayDate.getUTCDay(); // 0=Sun, 6=Sat
		const isWeekend = dow === 0 || dow === 6;
		const salesCount = isWeekend ? 5 + Math.floor(rand() * 4) : 2 + Math.floor(rand() * 3);

		for (let s = 0; s < salesCount; s++) {
			const spec = PRODUCTS[Math.floor(rand() * PRODUCTS.length)];
			const cur = simStock.get(spec.sku) ?? 0;
			const minReserve = spec.targetLow ? 0 : Math.ceil(spec.low_stock_threshold * 1.15);
			const maxSell = cur - minReserve;
			if (maxSell < 1) continue;

			const baseStep = Math.max(1, Math.round(spec.low_stock_threshold * (isWeekend ? 0.35 : 0.2)));
			const qty = Math.max(1, Math.min(maxSell, 1 + Math.floor(rand() * baseStep)));
			const isDamage = rand() < 0.08;
			const reason = isDamage ? 'damage' : 'sale';

			movements.push({
				product_id: productIdBySku.get(spec.sku)!,
				type: 'out',
				quantity: qty,
				reason,
				note: isDamage ? 'Damaged in handling' : isWeekend ? 'Weekend counter sale' : 'Counter sale',
				supplier: null,
				created_by: rand() < 0.75 ? staffId : adminId,
				created_at: isoAt(daysAgo, 5 + Math.floor(rand() * 11), Math.floor(rand() * 60))
			});
			simStock.set(spec.sku, cur - qty);
		}

		// Periodic restocks every ~10 days for non-targetLow items running near threshold
		if (daysAgo % 10 === 0 || daysAgo === 3) {
			for (const spec of PRODUCTS) {
				if (spec.targetLow) continue;
				const cur = simStock.get(spec.sku) ?? 0;
				if (cur <= spec.low_stock_threshold * 1.6) {
					const restockQty = Math.max(spec.low_stock_threshold * 2, Math.round(spec.initialStock * 0.6));
					movements.push({
						product_id: productIdBySku.get(spec.sku)!,
						type: 'in',
						quantity: restockQty,
						reason: 'purchase',
						note: 'Scheduled supplier restock',
						supplier: spec.supplier,
						created_by: adminId,
						created_at: isoAt(daysAgo, 6 + Math.floor(rand() * 4), Math.floor(rand() * 60))
					});
					simStock.set(spec.sku, cur + restockQty);
				}
			}
		}
	}

	// Ensure today (daysAgo = 0) has fresh activity for Dashboard "Today's stock out" & chart,
	// and force targetLow items cleanly below their low_stock_threshold (including 1 out-of-stock item).
	let zeroedFirstLow = false;
	for (let i = 0; i < PRODUCTS.length; i++) {
		const spec = PRODUCTS[i];
		const cur = simStock.get(spec.sku) ?? 0;
		const productId = productIdBySku.get(spec.sku)!;

		if (spec.targetLow) {
			const desiredEnd = !zeroedFirstLow
				? 0
				: Math.max(1, Math.floor(spec.low_stock_threshold * 0.45));
			zeroedFirstLow = true;

			if (cur > desiredEnd) {
				const outQty = cur - desiredEnd;
				movements.push({
					product_id: productId,
					type: 'out',
					quantity: outQty,
					reason: 'sale',
					note: 'Contractor bulk order',
					supplier: null,
					created_by: staffId,
					created_at: isoAt(i % 2, 7 + (i % 4), 15 + i)
				});
				simStock.set(spec.sku, desiredEnd);
			}
		} else if (i < 4) {
			// Record a few normal today sales on well-stocked items
			const outQty = Math.max(1, Math.min(cur - spec.low_stock_threshold - 2, 3));
			if (outQty >= 1) {
				movements.push({
					product_id: productId,
					type: 'out',
					quantity: outQty,
					reason: 'sale',
					note: 'Morning counter sale',
					supplier: null,
					created_by: staffId,
					created_at: isoAt(0, 5 + i, 20)
				});
				simStock.set(spec.sku, cur - outQty);
			}
		}
	}

	// Sort chronologically so sequential execution never hits transient negative stock
	movements.sort((a, b) => a.created_at.localeCompare(b.created_at));

	const { data: insertedCount, error: batchErr } = await adminClient.rpc(
		'seed_stock_movements_batch',
		{ p_movements: movements }
	);
	if (batchErr) {
		throw new Error(`Failed seeding stock movements: ${batchErr.message}`);
	}

	const lowStockCount = PRODUCTS.filter(
		(p) => (simStock.get(p.sku) ?? 0) <= p.low_stock_threshold
	).length;

	return {
		categories: insertedCats.length,
		products: insertedProducts.length,
		movements: Number(insertedCount ?? movements.length),
		lowStockCount
	};
}
