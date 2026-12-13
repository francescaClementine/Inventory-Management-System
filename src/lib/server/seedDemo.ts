import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProductUnit } from '#lib/schemas/product';
import type { MovementReason } from '#lib/schemas/stock';

export const DEMO_ADMIN_EMAIL = 'admin@demo.com';
export const DEMO_STAFF_EMAIL = 'staff@demo.com';
export const DEMO_PASSWORD = 'Demo@1234';

interface SeedItemSpec {
	name: string;
	sku: string;
	category: string;
	unit: ProductUnit;
	cost_price: number;
	low_stock_threshold: number;
	supplier: string;
	initialStock: number;
	shelfLifeDays?: number;
	targetLow?: boolean;
}

const CATEGORIES = [
	'Rice and Grains',
	'Spices',
	'Oil and Coconut',
	'Fish and Meat',
	'Vegetables and Greens',
	'Dairy and Eggs',
	'Beverages',
	'Cleaning and Gas',
	'Packaging'
] as const;

const ITEMS: SeedItemSpec[] = [
	// Rice and Grains (6)
	{ name: 'Palakkadan Matta Rice', sku: 'RICE-MATTA', category: 'Rice and Grains', unit: 'kg', cost_price: 68, low_stock_threshold: 25, supplier: 'Kalady Rice Mill', initialStock: 110, shelfLifeDays: 180 },
	{ name: 'Ponni Raw Rice', sku: 'RICE-PONNI', category: 'Rice and Grains', unit: 'kg', cost_price: 62, low_stock_threshold: 20, supplier: 'Kalady Rice Mill', initialStock: 85, shelfLifeDays: 180 },
	{ name: 'Jeerakasala Biryani Rice', sku: 'RICE-JEERA', category: 'Rice and Grains', unit: 'kg', cost_price: 145, low_stock_threshold: 10, supplier: 'Malabar Grain Traders', initialStock: 40, shelfLifeDays: 180, targetLow: true },
	{ name: 'Appam Rice Flour', sku: 'GRN-APPAM', category: 'Rice and Grains', unit: 'packet', cost_price: 75, low_stock_threshold: 12, supplier: 'Nirapara Wholesale', initialStock: 45, shelfLifeDays: 90 },
	{ name: 'Puttu Podi (Roasted Rice Flour)', sku: 'GRN-PUTTU', category: 'Rice and Grains', unit: 'packet', cost_price: 72, low_stock_threshold: 10, supplier: 'Nirapara Wholesale', initialStock: 38, shelfLifeDays: 90 },
	{ name: 'Whole Black Urad Dal', sku: 'GRN-URAD', category: 'Rice and Grains', unit: 'kg', cost_price: 135, low_stock_threshold: 8, supplier: 'Palayam Provision Co.', initialStock: 30, shelfLifeDays: 180 },

	// Spices (7)
	{ name: 'Kudampuli (Malabar Tamarind)', sku: 'SPC-KUDAM', category: 'Spices', unit: 'kg', cost_price: 420, low_stock_threshold: 2, supplier: 'Kottayam Spice Mart', initialStock: 8, shelfLifeDays: 365, targetLow: true },
	{ name: 'Tellicherry Black Pepper', sku: 'SPC-PEPPER', category: 'Spices', unit: 'kg', cost_price: 680, low_stock_threshold: 2, supplier: 'Wayanad Spice Depot', initialStock: 7, shelfLifeDays: 365 },
	{ name: 'Green Cardamom', sku: 'SPC-CARD', category: 'Spices', unit: 'g', cost_price: 2.4, low_stock_threshold: 250, supplier: 'Idukki Cardamom Hub', initialStock: 900, shelfLifeDays: 180 },
	{ name: 'Turmeric Powder', sku: 'SPC-TURM', category: 'Spices', unit: 'kg', cost_price: 240, low_stock_threshold: 3, supplier: 'Kottayam Spice Mart', initialStock: 12, shelfLifeDays: 180 },
	{ name: 'Kashmiri Chilli Powder', sku: 'SPC-CHILLI', category: 'Spices', unit: 'kg', cost_price: 360, low_stock_threshold: 4, supplier: 'Kottayam Spice Mart', initialStock: 15, shelfLifeDays: 180 },
	{ name: 'Coriander Powder', sku: 'SPC-CORI', category: 'Spices', unit: 'kg', cost_price: 190, low_stock_threshold: 4, supplier: 'Kottayam Spice Mart', initialStock: 14, shelfLifeDays: 180 },
	{ name: 'Mustard Seeds', sku: 'SPC-MUST', category: 'Spices', unit: 'kg', cost_price: 115, low_stock_threshold: 3, supplier: 'Palayam Provision Co.', initialStock: 10, shelfLifeDays: 365 },

	// Oil and Coconut (5)
	{ name: 'Pure Coconut Oil', sku: 'OIL-COCO', category: 'Oil and Coconut', unit: 'litre', cost_price: 265, low_stock_threshold: 15, supplier: 'Kera Mill Co.', initialStock: 60, shelfLifeDays: 180, targetLow: true },
	{ name: 'Grated Coconut', sku: 'COC-GRAT', category: 'Oil and Coconut', unit: 'kg', cost_price: 95, low_stock_threshold: 10, supplier: 'Thrissur Coconut Traders', initialStock: 38, shelfLifeDays: 2 },
	{ name: 'Whole Coconut', sku: 'COC-WHOL', category: 'Oil and Coconut', unit: 'pcs', cost_price: 36, low_stock_threshold: 30, supplier: 'Thrissur Coconut Traders', initialStock: 110, shelfLifeDays: 21 },
	{ name: 'Sunflower Cooking Oil', sku: 'OIL-SUNF', category: 'Oil and Coconut', unit: 'litre', cost_price: 142, low_stock_threshold: 15, supplier: 'Palayam Provision Co.', initialStock: 55, shelfLifeDays: 180 },
	{ name: 'Pure Cow Ghee', sku: 'OIL-GHEE', category: 'Oil and Coconut', unit: 'ml', cost_price: 0.68, low_stock_threshold: 1500, supplier: 'Milma Dairy Depot', initialStock: 5000, shelfLifeDays: 120 },

	// Fish and Meat (7)
	{ name: 'Mathi (Indian Sardine)', sku: 'FSH-MATHI', category: 'Fish and Meat', unit: 'kg', cost_price: 190, low_stock_threshold: 6, supplier: 'Chombala Fish Harbour', initialStock: 22, shelfLifeDays: 2 },
	{ name: 'Ayala (Indian Mackerel)', sku: 'FSH-AYALA', category: 'Fish and Meat', unit: 'kg', cost_price: 280, low_stock_threshold: 6, supplier: 'Chombala Fish Harbour', initialStock: 24, shelfLifeDays: 2, targetLow: true },
	{ name: 'Neymeen (King Fish)', sku: 'FSH-NEYM', category: 'Fish and Meat', unit: 'kg', cost_price: 780, low_stock_threshold: 4, supplier: 'Chombala Fish Harbour', initialStock: 14, shelfLifeDays: 2 },
	{ name: 'Broiler Chicken Curry Cut', sku: 'MET-CHCK', category: 'Fish and Meat', unit: 'kg', cost_price: 215, low_stock_threshold: 12, supplier: 'Ernakulam Poultry Farm', initialStock: 45, shelfLifeDays: 3 },
	{ name: 'Beef Boneless', sku: 'MET-BEEF', category: 'Fish and Meat', unit: 'kg', cost_price: 440, low_stock_threshold: 10, supplier: 'Aluva Meat Mart', initialStock: 35, shelfLifeDays: 3 },
	{ name: 'Karimeen (Pearl Spot)', sku: 'FSH-KARI', category: 'Fish and Meat', unit: 'kg', cost_price: 560, low_stock_threshold: 4, supplier: 'Kumarakom Catch', initialStock: 14, shelfLifeDays: 2 },
	{ name: 'Prawns Cleaned', sku: 'FSH-PRWN', category: 'Fish and Meat', unit: 'kg', cost_price: 490, low_stock_threshold: 5, supplier: 'Chombala Fish Harbour', initialStock: 18, shelfLifeDays: 3 },

	// Vegetables and Greens (9)
	{ name: 'Fresh Curry Leaves', sku: 'VEG-CURRY', category: 'Vegetables and Greens', unit: 'bunch', cost_price: 25, low_stock_threshold: 8, supplier: 'Chalai Veg Market', initialStock: 32, shelfLifeDays: 3, targetLow: true },
	{ name: 'Small Shallots (Cheriya Ulli)', sku: 'VEG-SHAL', category: 'Vegetables and Greens', unit: 'kg', cost_price: 85, low_stock_threshold: 10, supplier: 'Chalai Veg Market', initialStock: 40, shelfLifeDays: 14 },
	{ name: 'Big Onion', sku: 'VEG-ONION', category: 'Vegetables and Greens', unit: 'kg', cost_price: 44, low_stock_threshold: 20, supplier: 'Chalai Veg Market', initialStock: 75, shelfLifeDays: 21 },
	{ name: 'Green Chilli', sku: 'VEG-GCHL', category: 'Vegetables and Greens', unit: 'kg', cost_price: 95, low_stock_threshold: 3, supplier: 'Chalai Veg Market', initialStock: 12, shelfLifeDays: 5 },
	{ name: 'Fresh Ginger', sku: 'VEG-GING', category: 'Vegetables and Greens', unit: 'kg', cost_price: 130, low_stock_threshold: 4, supplier: 'Wayanad Spice Depot', initialStock: 15, shelfLifeDays: 14 },
	{ name: 'Garlic', sku: 'VEG-GARL', category: 'Vegetables and Greens', unit: 'kg', cost_price: 210, low_stock_threshold: 4, supplier: 'Chalai Veg Market', initialStock: 14, shelfLifeDays: 30 },
	{ name: 'Nendran Banana', sku: 'VEG-NEND', category: 'Vegetables and Greens', unit: 'kg', cost_price: 68, low_stock_threshold: 8, supplier: 'Thrissur Fruit Hub', initialStock: 30, shelfLifeDays: 5 },
	{ name: 'Fresh Coriander Leaves', sku: 'VEG-CORL', category: 'Vegetables and Greens', unit: 'bunch', cost_price: 20, low_stock_threshold: 6, supplier: 'Chalai Veg Market', initialStock: 22, shelfLifeDays: 2 },
	{ name: 'Tomatoes', sku: 'VEG-TOMA', category: 'Vegetables and Greens', unit: 'kg', cost_price: 48, low_stock_threshold: 10, supplier: 'Chalai Veg Market', initialStock: 38, shelfLifeDays: 5 },

	// Dairy and Eggs (5)
	{ name: 'Fresh Toned Milk', sku: 'DRY-MILK', category: 'Dairy and Eggs', unit: 'litre', cost_price: 54, low_stock_threshold: 15, supplier: 'Milma Dairy Depot', initialStock: 55, shelfLifeDays: 2 },
	{ name: 'Thick Set Curd', sku: 'DRY-CURD', category: 'Dairy and Eggs', unit: 'kg', cost_price: 72, low_stock_threshold: 8, supplier: 'Milma Dairy Depot', initialStock: 30, shelfLifeDays: 3 },
	{ name: 'Chicken Eggs', sku: 'DRY-CEGG', category: 'Dairy and Eggs', unit: 'dozen', cost_price: 84, low_stock_threshold: 10, supplier: 'Namakkal Egg Supply', initialStock: 42, shelfLifeDays: 10 },
	{ name: 'Duck Eggs (Tharavu Mutta)', sku: 'DRY-DEGG', category: 'Dairy and Eggs', unit: 'dozen', cost_price: 132, low_stock_threshold: 4, supplier: 'Kuttanad Duck Farm', initialStock: 15, shelfLifeDays: 10 },
	{ name: 'Paneer Blocks', sku: 'DRY-PANR', category: 'Dairy and Eggs', unit: 'packet', cost_price: 95, low_stock_threshold: 6, supplier: 'Milma Dairy Depot', initialStock: 24, shelfLifeDays: 5 },

	// Beverages (5)
	{ name: 'CTC Tea Powder', sku: 'BEV-TEA', category: 'Beverages', unit: 'kg', cost_price: 390, low_stock_threshold: 4, supplier: 'Munnar Tea Agency', initialStock: 16, shelfLifeDays: 180, targetLow: true },
	{ name: 'Roasted Filter Coffee Powder', sku: 'BEV-COFF', category: 'Beverages', unit: 'packet', cost_price: 220, low_stock_threshold: 5, supplier: 'Wayanad Coffee Co.', initialStock: 18, shelfLifeDays: 120 },
	{ name: 'Cane Sugar', sku: 'BEV-SUGR', category: 'Beverages', unit: 'kg', cost_price: 46, low_stock_threshold: 15, supplier: 'Palayam Provision Co.', initialStock: 55 },
	{ name: 'Jaggery (Sharkkara)', sku: 'BEV-JAGG', category: 'Beverages', unit: 'kg', cost_price: 78, low_stock_threshold: 8, supplier: 'Marayoor Jaggery Co.', initialStock: 30, shelfLifeDays: 180 },
	{ name: 'Bottled Drinking Water 1L', sku: 'BEV-WATR', category: 'Beverages', unit: 'pcs', cost_price: 14, low_stock_threshold: 48, supplier: 'Kerala Springs Dist.', initialStock: 180 },

	// Cleaning and Gas (5)
	{ name: 'Commercial LPG Cylinder (19 kg)', sku: 'GAS-LPG19', category: 'Cleaning and Gas', unit: 'pcs', cost_price: 1780, low_stock_threshold: 3, supplier: 'Indane Commercial Gas', initialStock: 10 },
	{ name: 'Dishwash Liquid Concentrate', sku: 'CLN-DISH', category: 'Cleaning and Gas', unit: 'litre', cost_price: 145, low_stock_threshold: 5, supplier: 'Kochi Hygiene Supply', initialStock: 20 },
	{ name: 'Kitchen Degreaser Liquid', sku: 'CLN-DEGR', category: 'Cleaning and Gas', unit: 'ml', cost_price: 0.24, low_stock_threshold: 2000, supplier: 'Kochi Hygiene Supply', initialStock: 6000 },
	{ name: 'Floor Disinfectant Pine', sku: 'CLN-FLR', category: 'Cleaning and Gas', unit: 'litre', cost_price: 110, low_stock_threshold: 5, supplier: 'Kochi Hygiene Supply', initialStock: 18 },
	{ name: 'Steel Scrubber Pads', sku: 'CLN-SCRB', category: 'Cleaning and Gas', unit: 'dozen', cost_price: 160, low_stock_threshold: 3, supplier: 'Kochi Hygiene Supply', initialStock: 12 },

	// Packaging (5)
	{ name: 'Fresh Banana Leaves (Vazhayila)', sku: 'PKG-LEAF', category: 'Packaging', unit: 'pcs', cost_price: 6, low_stock_threshold: 40, supplier: 'Chalai Veg Market', initialStock: 160, shelfLifeDays: 3 },
	{ name: 'Aluminium Parcel Foil Rolls', sku: 'PKG-FOIL', category: 'Packaging', unit: 'pcs', cost_price: 195, low_stock_threshold: 5, supplier: 'Ernakulam Pack Mart', initialStock: 18 },
	{ name: '750ml Food Parcel Containers', sku: 'PKG-BOX', category: 'Packaging', unit: 'packet', cost_price: 220, low_stock_threshold: 6, supplier: 'Ernakulam Pack Mart', initialStock: 24 },
	{ name: 'Paper Carry Bags Medium', sku: 'PKG-BAG', category: 'Packaging', unit: 'packet', cost_price: 140, low_stock_threshold: 5, supplier: 'Ernakulam Pack Mart', initialStock: 20 },
	{ name: 'Tissue Napkin Packs', sku: 'PKG-NAPK', category: 'Packaging', unit: 'packet', cost_price: 38, low_stock_threshold: 12, supplier: 'Ernakulam Pack Mart', initialStock: 45 }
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
	items: number;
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

	const [ownerId, staffId] = await Promise.all([
		ensureDemoUser(adminClient, listed.users, DEMO_ADMIN_EMAIL, 'Rajan Nair (Owner)', 'admin'),
		ensureDemoUser(adminClient, listed.users, DEMO_STAFF_EMAIL, 'Lakshmi Kutty (Staff)', 'staff')
	]);

	// Idempotent wipe: batches/movements -> products -> categories
	const { error: delMovErr } = await adminClient
		.from('stock_movements')
		.delete()
		.neq('id', '00000000-0000-0000-0000-000000000000');
	if (delMovErr) throw new Error(`Failed clearing stock_movements: ${delMovErr.message}`);

	const { error: delProdErr } = await adminClient
		.from('products')
		.delete()
		.neq('id', '00000000-0000-0000-0000-000000000000');
	if (delProdErr) throw new Error(`Failed clearing items: ${delProdErr.message}`);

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

	// Insert items with current_stock = 0 (stock + batches built strictly via movements)
	const { data: insertedItems, error: prodErr } = await adminClient
		.from('products')
		.insert(
			ITEMS.map((p) => ({
				name: p.name,
				sku: p.sku,
				category_id: catIdByName.get(p.category),
				unit: p.unit,
				cost_price: p.cost_price,
				selling_price: 0,
				low_stock_threshold: p.low_stock_threshold,
				supplier: p.supplier,
				is_archived: false
			}))
		)
		.select('id, sku');
	if (prodErr || !insertedItems) {
		throw new Error(`Failed inserting items: ${prodErr?.message}`);
	}

	const itemIdBySku = new Map(insertedItems.map((p) => [p.sku, p.id]));
	const simStock = new Map<string, number>();
	const movements: Array<{
		product_id: string;
		type: 'in' | 'out';
		quantity: number;
		reason: MovementReason;
		use_before: string | null;
		note: string | null;
		supplier: string | null;
		created_by: string;
		created_at: string;
	}> = [];

	const rand = createRng(20261213);
	const now = new Date();
	const dayMs = 24 * 60 * 60 * 1000;

	const isoAt = (daysAgo: number, hourUtc: number, minuteUtc: number) => {
		const d = new Date(
			Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysAgo, hourUtc, minuteUtc)
		);
		return d.toISOString();
	};

	const useBeforeFromDaysAgo = (daysAgo: number, shelfLifeDays?: number): string | null => {
		if (!shelfLifeDays) return null;
		const exp = new Date(
			Date.UTC(
				now.getUTCFullYear(),
				now.getUTCMonth(),
				now.getUTCDate() - daysAgo + shelfLifeDays
			)
		);
		return exp.toISOString().slice(0, 10);
	};

	// Day -59: initial opening stock purchases for all 54 items
	for (let i = 0; i < ITEMS.length; i++) {
		const spec = ITEMS[i];
		const productId = itemIdBySku.get(spec.sku)!;
		movements.push({
			product_id: productId,
			type: 'in',
			quantity: spec.initialStock,
			reason: 'purchase',
			use_before: useBeforeFromDaysAgo(59, spec.shelfLifeDays),
			note: 'Opening kitchen store stock',
			supplier: spec.supplier,
			created_by: ownerId,
			created_at: isoAt(59, 4 + (i % 4), (i * 7) % 60)
		});
		simStock.set(spec.sku, spec.initialStock);
	}

	// Days -57 to -1: 2 months of busy weekend-heavy Kerala kitchen usage, wastage/staff food, and perishable restocks
	for (let daysAgo = 57; daysAgo >= 1; daysAgo--) {
		const dayDate = new Date(now.getTime() - daysAgo * dayMs);
		const dow = dayDate.getUTCDay(); // 0=Sun, 6=Sat
		const isWeekend = dow === 0 || dow === 6;
		const usageCount = isWeekend ? 6 + Math.floor(rand() * 4) : 3 + Math.floor(rand() * 3);

		for (let s = 0; s < usageCount; s++) {
			const spec = ITEMS[Math.floor(rand() * ITEMS.length)];
			const cur = simStock.get(spec.sku) ?? 0;
			const minReserve = spec.targetLow ? 0 : Math.ceil(spec.low_stock_threshold * 1.15);
			const maxUse = cur - minReserve;
			if (maxUse < 1) continue;

			const baseStep = Math.max(1, Math.round(spec.low_stock_threshold * (isWeekend ? 0.35 : 0.2)));
			const qty = Math.max(1, Math.min(maxUse, 1 + Math.floor(rand() * baseStep)));

			const roll = rand();
			const reason: MovementReason =
				roll < 0.08 ? 'wasted' : roll < 0.17 ? 'staff_food' : 'used_in_kitchen';
			const note =
				reason === 'wasted'
					? 'Spoiled / past prime'
					: reason === 'staff_food'
						? 'Staff lunch & tea'
						: isWeekend
							? 'Weekend meals & parcel rush'
							: 'Daily kitchen prep';

			movements.push({
				product_id: itemIdBySku.get(spec.sku)!,
				type: 'out',
				quantity: qty,
				reason,
				use_before: null,
				note,
				supplier: null,
				created_by: rand() < 0.78 ? staffId : ownerId,
				created_at: isoAt(daysAgo, 4 + Math.floor(rand() * 12), Math.floor(rand() * 60))
			});
			simStock.set(spec.sku, cur - qty);
		}

		// Periodic market restocks for non-targetLow items running near threshold
		if (daysAgo % 7 === 0 || daysAgo === 3) {
			for (const spec of ITEMS) {
				if (spec.targetLow) continue;
				const cur = simStock.get(spec.sku) ?? 0;
				if (cur <= spec.low_stock_threshold * 1.6) {
					const restockQty = Math.max(spec.low_stock_threshold * 2, Math.round(spec.initialStock * 0.6));
					movements.push({
						product_id: itemIdBySku.get(spec.sku)!,
						type: 'in',
						quantity: restockQty,
						reason: 'purchase',
						use_before: useBeforeFromDaysAgo(daysAgo, spec.shelfLifeDays),
						note: 'Morning market purchase',
						supplier: spec.supplier,
						created_by: ownerId,
						created_at: isoAt(daysAgo, 3 + Math.floor(rand() * 4), Math.floor(rand() * 60))
					});
					simStock.set(spec.sku, cur + restockQty);
				}
			}
		}
	}

	// Ensure fresh recent perishable purchases so "Expiring in 2 days" has realistic open batches
	const perishableRestocks: Array<{ sku: string; qty: number; expiresInDays: number }> = [
		{ sku: 'FSH-MATHI', qty: 8, expiresInDays: 1 },
		{ sku: 'DRY-MILK', qty: 18, expiresInDays: 2 },
		{ sku: 'DRY-CURD', qty: 10, expiresInDays: 0 },
		{ sku: 'VEG-CORL', qty: 8, expiresInDays: 2 }
	];
	for (let r = 0; r < perishableRestocks.length; r++) {
		const pSpec = ITEMS.find((x) => x.sku === perishableRestocks[r].sku);
		if (!pSpec) continue;
		const expDate = useBeforeFromDaysAgo(0, perishableRestocks[r].expiresInDays);
		movements.push({
			product_id: itemIdBySku.get(pSpec.sku)!,
			type: 'in',
			quantity: perishableRestocks[r].qty,
			reason: 'purchase',
			use_before: expDate,
			note: 'Fresh kitchen delivery',
			supplier: pSpec.supplier,
			created_by: ownerId,
			created_at: isoAt(1, 3, 15 + r)
		});
		simStock.set(pSpec.sku, (simStock.get(pSpec.sku) ?? 0) + perishableRestocks[r].qty);
	}

	// Realistic evening closing count variances (missing / extra) over recent days for the Variance report
	const sampleVariances: Array<{
		sku: string;
		daysAgo: number;
		type: 'in' | 'out';
		qty: number;
	}> = [
		{ sku: 'MET-CHCK', daysAgo: 2, type: 'out', qty: 1.5 },
		{ sku: 'RICE-MATTA', daysAgo: 2, type: 'in', qty: 2 },
		{ sku: 'VEG-ONION', daysAgo: 2, type: 'in', qty: 1.5 },
		{ sku: 'MET-BEEF', daysAgo: 1, type: 'out', qty: 1 },
		{ sku: 'DRY-CEGG', daysAgo: 1, type: 'out', qty: 1 },
		{ sku: 'OIL-SUNF', daysAgo: 1, type: 'in', qty: 1 },
		{ sku: 'GRN-APPAM', daysAgo: 0, type: 'out', qty: 1 }
	];
	for (let v = 0; v < sampleVariances.length; v++) {
		const sv = sampleVariances[v];
		const spec = ITEMS.find((x) => x.sku === sv.sku);
		if (!spec) continue;
		const cur = simStock.get(spec.sku) ?? 0;
		const safeQty =
			sv.type === 'out'
				? Math.min(sv.qty, Math.max(0, cur - spec.low_stock_threshold - 1))
				: sv.qty;
		if (safeQty <= 0) continue;

		movements.push({
			product_id: itemIdBySku.get(spec.sku)!,
			type: sv.type,
			quantity: safeQty,
			reason: 'adjustment',
			use_before: null,
			note: 'closing count',
			supplier: null,
			created_by: staffId,
			created_at: isoAt(sv.daysAgo, 17, 10 + v)
		});
		simStock.set(spec.sku, sv.type === 'in' ? cur + safeQty : cur - safeQty);
	}

	// Ensure today (daysAgo = 0) has fresh kitchen activity and leave the 6 targetLow items below threshold (1 out of stock)
	let zeroedFirstLow = false;
	for (let i = 0; i < ITEMS.length; i++) {
		const spec = ITEMS[i];
		const cur = simStock.get(spec.sku) ?? 0;
		const productId = itemIdBySku.get(spec.sku)!;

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
					reason: 'used_in_kitchen',
					use_before: null,
					note: 'Sadya & lunch kitchen prep',
					supplier: null,
					created_by: staffId,
					created_at: isoAt(i % 2, 5 + (i % 4), 10 + i)
				});
				simStock.set(spec.sku, desiredEnd);
			}
		} else if (i < 4) {
			const outQty = Math.max(1, Math.min(cur - spec.low_stock_threshold - 2, 3));
			if (outQty >= 1) {
				movements.push({
					product_id: productId,
					type: 'out',
					quantity: outQty,
					reason: 'used_in_kitchen',
					use_before: null,
					note: 'Breakfast & morning prep',
					supplier: null,
					created_by: staffId,
					created_at: isoAt(0, 4 + i, 20)
				});
				simStock.set(spec.sku, cur - outQty);
			}
		}
	}

	// Sort chronologically so sequential FEFO batch execution never hits transient negative stock
	movements.sort((a, b) => a.created_at.localeCompare(b.created_at));

	const { data: insertedCount, error: batchErr } = await adminClient.rpc(
		'seed_stock_movements_batch',
		{ p_movements: movements }
	);
	if (batchErr) {
		throw new Error(`Failed seeding stock movements: ${batchErr.message}`);
	}

	const lowStockCount = ITEMS.filter(
		(p) => (simStock.get(p.sku) ?? 0) <= p.low_stock_threshold
	).length;

	return {
		categories: insertedCats.length,
		items: insertedItems.length,
		movements: Number(insertedCount ?? movements.length),
		lowStockCount
	};
}
