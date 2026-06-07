import { createClient } from '@supabase/supabase-js';
import { env } from './config/environment';
import { db } from './config/database';
import { roles, permisos, rolPermisos, usuarioRoles } from './database/schema';

async function test() {
  try {
    const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    console.log("Supabase Admin created");
    const { data: { users }, error } = await supabaseAdmin.auth.admin.listUsers();
    if (error) {
      console.error("Error from Supabase:", error);
      return;
    }
    console.log("Users fetched:", users.length);

    console.log("Fetching roles...");
    const rolesList = await db.select().from(roles);
    console.log("Roles fetched:", rolesList.length);

  } catch (err) {
    console.error("Crash:", err);
  }
  process.exit(0);
}

test();
