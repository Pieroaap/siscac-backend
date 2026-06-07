import { db } from '../../config/database';
import { roles, permisos, rolPermisos, usuarioRoles } from '../../database/schema';
import { eq } from 'drizzle-orm';

export class RbacRepository {
  async getRoles() {
    return await db.select().from(roles);
  }

  async getPermisos() {
    return await db.select().from(permisos);
  }

  async getRolPermisos(rolId: string) {
    return await db.select({
      permiso_id: rolPermisos.permiso_id,
      codigo: permisos.codigo,
      modulo: permisos.modulo
    })
    .from(rolPermisos)
    .innerJoin(permisos, eq(rolPermisos.permiso_id, permisos.id))
    .where(eq(rolPermisos.rol_id, rolId));
  }

  async updateRolPermisos(rolId: string, permisosIds: string[]) {
    return await db.transaction(async (tx) => {
      // 1. Delete all existing permissions for this role
      await tx.delete(rolPermisos).where(eq(rolPermisos.rol_id, rolId));

      // 2. Insert new permissions if any
      if (permisosIds.length > 0) {
        const values = permisosIds.map(permisoId => ({
          rol_id: rolId,
          permiso_id: permisoId
        }));
        await tx.insert(rolPermisos).values(values);
      }

      return { success: true };
    });
  }

  async getAllUsuarioRoles() {
    return await db.select().from(usuarioRoles);
  }

  async setUsuarioRol(userId: string, rolId: string, adminId: string) {
    return await db.transaction(async (tx) => {
      const existing = await tx.select().from(usuarioRoles).where(eq(usuarioRoles.user_id, userId));
      
      if (existing.length > 0) {
        await tx.update(usuarioRoles)
          .set({ rol_id: rolId, asignado_por: adminId })
          .where(eq(usuarioRoles.user_id, userId));
      } else {
        await tx.insert(usuarioRoles).values({
          user_id: userId,
          rol_id: rolId,
          asignado_por: adminId
        });
      }
      return { success: true };
    });
  }
}
