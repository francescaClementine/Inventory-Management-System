import { fail } from '@sveltejs/kit';
import { z } from 'zod';
import type { Actions, PageServerLoad } from './$types';
import { requireAdmin } from '#lib/server/auth';
import { categorySchema } from '#lib/schemas/product';

const idSchema = z.object({ id: z.string().uuid('Invalid category ID') });

export interface CategoryWithCount {
	id: string;
	name: string;
	created_at: string;
	productCount: number;
}

export const load: PageServerLoad = async (event) => {
	const { supabase } = await requireAdmin(event);

	const { data, error } = await supabase
		.from('categories')
		.select('id, name, created_at, products(count)')
		.order('name', { ascending: true });

	if (error) {
		throw new Error(`Failed to load categories: ${error.message}`);
	}

	const categories: CategoryWithCount[] = (data ?? []).map((row) => {
		const counts = row.products as unknown as Array<{ count: number }> | null;
		return {
			id: row.id,
			name: row.name,
			created_at: row.created_at,
			productCount: counts?.[0]?.count ?? 0
		};
	});

	return { categories };
};

export const actions: Actions = {
	create: async (event) => {
		const { supabase } = await requireAdmin(event);
		const formData = await event.request.formData();
		const parsed = categorySchema.safeParse({ name: String(formData.get('name') ?? '') });

		if (!parsed.success) {
			return fail(400, {
				createError: parsed.error.issues[0]?.message ?? 'Invalid category name',
				createName: String(formData.get('name') ?? '')
			});
		}

		const { error } = await supabase.from('categories').insert({ name: parsed.data.name });
		if (error) {
			const msg =
				error.code === '23505' ? 'A category with this name already exists.' : error.message;
			return fail(400, { createError: msg, createName: parsed.data.name });
		}

		return { success: true };
	},

	rename: async (event) => {
		const { supabase } = await requireAdmin(event);
		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		const name = String(formData.get('name') ?? '');

		const idParsed = idSchema.safeParse({ id });
		const nameParsed = categorySchema.safeParse({ name });

		if (!idParsed.success) {
			return fail(400, { actionError: 'Invalid category ID.' });
		}
		if (!nameParsed.success) {
			return fail(400, {
				actionError: nameParsed.error.issues[0]?.message ?? 'Invalid category name.',
				editingId: id
			});
		}

		const { error } = await supabase
			.from('categories')
			.update({ name: nameParsed.data.name })
			.eq('id', idParsed.data.id);

		if (error) {
			const msg =
				error.code === '23505' ? 'A category with this name already exists.' : error.message;
			return fail(400, { actionError: msg, editingId: id });
		}

		return { success: true };
	},

	delete: async (event) => {
		const { supabase } = await requireAdmin(event);
		const formData = await event.request.formData();
		const idParsed = idSchema.safeParse({ id: String(formData.get('id') ?? '') });

		if (!idParsed.success) {
			return fail(400, { actionError: 'Invalid category ID.' });
		}

		const { count, error: countError } = await supabase
			.from('products')
			.select('id', { count: 'exact', head: true })
			.eq('category_id', idParsed.data.id);

		if (countError) {
			return fail(500, { actionError: countError.message });
		}

		if ((count ?? 0) > 0) {
			return fail(400, {
				actionError: `Cannot delete category because ${count} ${count === 1 ? 'product uses' : 'products use'} it.`
			});
		}

		const { error } = await supabase.from('categories').delete().eq('id', idParsed.data.id);

		if (error) {
			const msg =
				error.code === '23503'
					? 'Cannot delete category while products still reference it.'
					: error.message;
			return fail(400, { actionError: msg });
		}

		return { success: true };
	}
};
