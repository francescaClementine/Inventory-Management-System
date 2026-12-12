import { fail } from '@sveltejs/kit';
import { z } from 'zod';
import type { Actions, PageServerLoad } from './$types';
import { requireAdmin, requireAuth } from '#lib/server/auth';
import { getCategories, type ProductRecord } from '#lib/server/products';

const PAGE_SIZE = 20;
const idSchema = z.object({ id: z.string().uuid('Invalid product ID') });

export const load: PageServerLoad = async (event) => {
	const { supabase, isAdmin } = await requireAuth(event);

	const q = event.url.searchParams.get('q')?.trim() ?? '';
	const category = event.url.searchParams.get('category')?.trim() ?? '';
	const showArchived = event.url.searchParams.get('archived') === '1';
	const rawPage = Number.parseInt(event.url.searchParams.get('page') ?? '1', 10);
	const currentPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

	const from = (currentPage - 1) * PAGE_SIZE;
	const to = from + PAGE_SIZE - 1;

	let query = supabase
		.from('products')
		.select('*, category:categories(id, name)', { count: 'exact' })
		.order('name', { ascending: true })
		.range(from, to);

	if (!showArchived) {
		query = query.eq('is_archived', false);
	}

	if (category) {
		query = query.eq('category_id', category);
	}

	if (q) {
		const safeTerm = q.replace(/[,()%]/g, ' ').trim();
		if (safeTerm) {
			query = query.or(`name.ilike.%${safeTerm}%,sku.ilike.%${safeTerm}%`);
		}
	}

	const [{ data: products, count, error: productsError }, categories] = await Promise.all([
		query,
		getCategories(supabase)
	]);

	if (productsError) {
		throw new Error(`Failed to load products: ${productsError.message}`);
	}

	const totalCount = count ?? 0;
	const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

	return {
		products: (products ?? []) as ProductRecord[],
		categories,
		totalCount,
		page: currentPage,
		pageSize: PAGE_SIZE,
		totalPages,
		filters: {
			q,
			category,
			showArchived
		},
		isAdmin
	};
};

export const actions: Actions = {
	archive: async (event) => {
		const { supabase } = await requireAdmin(event);
		const formData = await event.request.formData();
		const parsed = idSchema.safeParse({ id: formData.get('id') });

		if (!parsed.success) {
			return fail(400, { actionError: 'Invalid product ID.' });
		}

		const { error } = await supabase
			.from('products')
			.update({ is_archived: true })
			.eq('id', parsed.data.id);

		if (error) {
			return fail(500, { actionError: error.message });
		}

		return { success: true };
	},
	restore: async (event) => {
		const { supabase } = await requireAdmin(event);
		const formData = await event.request.formData();
		const parsed = idSchema.safeParse({ id: formData.get('id') });

		if (!parsed.success) {
			return fail(400, { actionError: 'Invalid product ID.' });
		}

		const { error } = await supabase
			.from('products')
			.update({ is_archived: false })
			.eq('id', parsed.data.id);

		if (error) {
			return fail(500, { actionError: error.message });
		}

		return { success: true };
	}
};
