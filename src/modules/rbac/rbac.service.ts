import { createClient } from '@supabase/supabase-js';
import { env } from '../../config/environment';
import { RbacRepository } from './rbac.repository';

export class RbacService {
  private rbacRepo: RbacRepository;
  private supabaseAdmin;

  constructor() {
    this.rbacRepo = new RbacRepository();
    // Usamos el SERVICE_ROLE_KEY para poder acceder a auth.admin.listUsers()
    this.supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
  }

  async getUsuarios() {
    // 1. Obtener todos los usuarios de Supabase Auth
    const { data: { users }, error } = await this.supabaseAdmin.auth.admin.listUsers();
    if (error) {
      throw new Error(`Error al listar usuarios de Supabase: ${error.message}`);
    }

    // 2. Obtener todas las asignaciones de roles desde nuestra tabla
    const usuarioRoles = await this.rbacRepo.getAllUsuarioRoles();
    const rolesMap = new Map(usuarioRoles.map(ur => [ur.user_id, ur.rol_id]));

    // 3. Obtener el diccionario de roles
    const rolesList = await this.rbacRepo.getRoles();
    const rolesInfoMap = new Map(rolesList.map(r => [r.id, r]));

    // 4. Fusionar datos
    return users.map(user => {
      const rolId = rolesMap.get(user.id);
      const rolInfo = rolId ? rolesInfoMap.get(rolId) : null;

      return {
        id: user.id,
        email: user.email,
        created_at: user.created_at,
        last_sign_in_at: user.last_sign_in_at,
        rol: rolInfo ? { id: rolInfo.id, nombre: rolInfo.nombre } : { id: null, nombre: 'sin_rol' }
      };
    });
  }

  async getRoles() {
    return await this.rbacRepo.getRoles();
  }

  async getPermisos() {
    return await this.rbacRepo.getPermisos();
  }

  async getRolPermisos(rolId: string) {
    return await this.rbacRepo.getRolPermisos(rolId);
  }

  async asignarRol(userId: string, rolId: string, adminId: string) {
    return await this.rbacRepo.setUsuarioRol(userId, rolId, adminId);
  }

  async asignarPermisos(rolId: string, permisosIds: string[]) {
    return await this.rbacRepo.updateRolPermisos(rolId, permisosIds);
  }
}
