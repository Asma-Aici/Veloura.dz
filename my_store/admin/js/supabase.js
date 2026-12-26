import { createClient } from
"https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const supabaseUrl = "https://lctmdnmbisklezgfmnfv.supabase.co";

const supabaseKey = "sb_publishable_TIw9TwAobzld-GsmE9aPZw_ADWgbO60";

export const supabase = createClient(
    supabaseUrl,
    supabaseKey,
    {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
        }
    }
);
