import { createClient } from '@supabase/supabase-js';
import { runDemoSeed, DEMO_ADMIN_EMAIL, DEMO_STAFF_EMAIL, DEMO_PASSWORD } from '../src/lib/server/seedDemo.ts';

const url = process.env.PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
	console.error('Missing PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment / .env');
	process.exit(1);
}

const adminClient = createClient(url, serviceRoleKey, {
	auth: {
		autoRefreshToken: false,
		persistSession: false
	}
});

console.log('Seeding Kerala restaurant demo data...');
const result = await runDemoSeed(adminClient);
console.log('Seed complete:', result);
console.log(`Demo Owner: ${DEMO_ADMIN_EMAIL} / ${DEMO_PASSWORD}`);
console.log(`Demo Staff: ${DEMO_STAFF_EMAIL} / ${DEMO_PASSWORD}`);
