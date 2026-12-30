// Echtes PostgreSQL im Speicher (PGlite) mit den Rollen und auth-Funktionen, die Supabase mitbringt.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

export const USER_A = "00000000-0000-4000-8000-00000000000a";
export const USER_B = "00000000-0000-4000-8000-00000000000b";

export async function createDb(){
  const pg = new PGlite();
  await pg.exec(`
    create role anon nologin; create role authenticated nologin;
    create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    insert into auth.users values ('${USER_A}','a@example.test'), ('${USER_B}','b@example.test');
  `);
  await pg.exec(readFileSync(new URL("../supabase/001_body_sync.sql", import.meta.url), "utf8"));
  return pg;
}

// Führt eine Abfrage so aus, wie die Supabase-API es für einen angemeldeten Nutzer tut (user = null: ohne Login).
export function as(pg, user, sql, params){
  return pg.transaction(async tx=>{
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [user||""]);
    await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
    return tx.query(sql, params);
  });
}

export async function rpc(pg, user, { p_records, p_since=null, p_pull=true }){
  const r = await as(pg, user, "select public.body_sync($1::jsonb, $2::timestamptz, $3::boolean) as r",
    [JSON.stringify(p_records), p_since, p_pull]);
  return r.rows[0].r;
}
