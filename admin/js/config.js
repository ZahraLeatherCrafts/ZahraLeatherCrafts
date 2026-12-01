/**
 * Zahra Leather Crafts — Supabase Config
 * ------------------------------------------------
 * Fill in YOUR credentials from:
 * Supabase Dashboard → Project Settings → API
 * ------------------------------------------------
 */

const SUPABASE_URL = 'https://qzyszxyzgxruhjwexrnn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_eUdZyIx7UjRg0cBDa3e7Qw_GQUW-cwH';

const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Storage bucket name (create this in Supabase → Storage)
const STORAGE_BUCKET = 'product-images';
