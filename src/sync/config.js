// Öffentliche Verbindungsdaten des Supabase-Projekts "Kompass". Der Publishable-Key darf im
// Browser stehen; geschützt sind die Daten durch Login und Zugriffsregeln (supabase/*.sql).
// Niemals einen Secret- oder Service-Role-Schlüssel eintragen.
const env = import.meta.env || {};
export const SUPABASE_URL = env.VITE_SUPABASE_URL || "https://vnrwdkbnzbhevqxvylwj.supabase.co";
export const SUPABASE_KEY = env.VITE_SUPABASE_KEY || "sb_publishable_gKN2YMC-iclrCgpxtjSFQQ_zZ1ibEkc";
