import { redirect } from '@sveltejs/kit';

// the numbers are part of /work now. the host answers this with a real 301; this covers previews and local builds.
export const load = () => redirect(308, '/work#numbers');
