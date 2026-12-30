-- Überflüssige Rechte im Projekt "Kompass" entziehen. Daten bleiben unberührt.
-- Der Event-Trigger ensure_rls läuft weiter; er braucht kein EXECUTE-Recht der Aufrufer.
revoke truncate, references, trigger on public.kompass_state from authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
