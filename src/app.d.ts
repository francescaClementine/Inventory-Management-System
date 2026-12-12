import type { SupabaseClient, User } from '@supabase/supabase-js';

declare global {
	namespace App {
		interface Locals {
			supabase?: SupabaseClient;
			user?: User | null;
			profile?: {
				id: string;
				role: 'admin' | 'staff';
				email?: string;
				full_name?: string | null;
			} | null;
		}
	}
}

export {};
