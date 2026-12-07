const SUPABASE_URL = "https://pecewnlpohsqjoasbonf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_bLVZQs0-jEEFO4sYdurGHQ_WQgDeZl2";
const supabaseClient = supabase.createClient
    (
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );