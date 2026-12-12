import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_SUPABASE_URL: {
		public: true,
		schema: (value) => value ?? '',
		description: 'Supabase project URL'
	},
	PUBLIC_SUPABASE_ANON_KEY: {
		public: true,
		schema: (value) => value ?? '',
		description: 'Supabase public anon or publishable key'
	},
	SUPABASE_SERVICE_ROLE_KEY: {
		public: false,
		schema: (value) => value ?? '',
		description: 'Server-only Supabase service role or secret key'
	}
});
