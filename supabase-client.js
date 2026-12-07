const SUPABASE_URL = "https://pecewnlpohsqjoasbonf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_bLVZQs0-jEEFO4sYdurGHQ_WQgDeZl2";
if (!window.supabase) {
    console.error("Supabase library was not loaded.");
}
else {
    window.supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );
    console.log("HEALMIND: Supabase client initialized")
}