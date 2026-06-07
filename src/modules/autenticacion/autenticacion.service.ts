import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from '../../config/environment';
import { LoginInput } from './autenticacion.schemas';
import { db } from '../../config/database';
import { roles, permisos, rolPermisos, usuarioRoles } from '../../database/schema';
import { eq } from 'drizzle-orm';

export class AutenticacionService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
  }

  async login(credenciales: LoginInput) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email: credenciales.email,
      password: credenciales.password,
    });

    if (error || !data.user || !data.session) {
      throw { statusCode: 401, message: 'Credenciales inválidas o usuario no encontrado' };
    }

    return {
      user: {
        id: data.user.id,
        email: data.user.email!,
      },
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_in: data.session.expires_in,
      },
    };
  }

  /**
   * Equivalente a un RPG SRVPGM que arma el menú dinámico basado en las authorities reales.
   */
  async getAuthProfile(userId: string, email: string) {
    // 1. Hacemos fetch de PostgreSQL usando Drizzle para obtener los permisos reales
    // Equivalente a leer las Authorization Lists del usuario
    const permisosBD = await db
      .select({ 
        codigo: permisos.codigo, 
        rol_nombre: roles.nombre 
      })
      .from(usuarioRoles)
      .innerJoin(roles, eq(usuarioRoles.rol_id, roles.id))
      .leftJoin(rolPermisos, eq(rolPermisos.rol_id, roles.id))
      .leftJoin(permisos, eq(rolPermisos.permiso_id, permisos.id))
      .where(eq(usuarioRoles.user_id, userId));

    // Si el usuario no tiene permisos en BD (ej. un admin recién creado), filtramos los nulos
    const userPermissions = permisosBD.map(p => p.codigo).filter(Boolean) as string[];
    
    // Obtenemos el rol principal (el primero que traiga el JOIN) para que el UI muestre su título
    const role = permisosBD.length > 0 ? permisosBD[0].rol_nombre : 'sin_rol';

    // 2. Construimos la navegación dinámicamente filtrando los permisos de navegación (nav:*)
    const navPermissions = userPermissions.filter(p => p.startsWith('nav:'));

    const menuRegistry = [
      { perm: 'nav:admin_panel',      key: 'admin',   title: 'Administración del Sistema', url: '/panel-admin', icon: 'Shield' },
      { perm: 'nav:gestion_panel',    key: 'gestion', title: 'Panel de gestión',     url: '/gestion-academica', icon: 'School' },
      { perm: 'nav:profesor_panel',   key: 'profesor', title: 'Panel de profesores', url: '/panel-profesores',  icon: 'Users' },
      { perm: 'nav:estudiante_panel', key: 'estudiante', title: 'Panel de estudiantes', url: '/panel-estudiante', icon: 'BookMarked',
        subPerms: [
          { perm: 'nav:estudiante_notas',      title: 'Mis Notas',        url: '/panel-estudiante/notas',       icon: 'FileText' },
          { perm: 'nav:estudiante_cursos',      title: 'Mis Cursos',       url: '/panel-estudiante/cursos',      icon: 'BookOpen' },
          { perm: 'nav:estudiante_matriculas',  title: 'Mis Matrículas',   url: '/panel-estudiante/matriculas',  icon: 'ClipboardList' },
          { perm: 'nav:estudiante_malla',       title: 'Malla Curricular', url: '/panel-estudiante/malla',       icon: 'Map' },
        ]
      },
      { perm: 'nav:reportes', key: 'reportes', title: 'Reportes', url: '/reportes', icon: 'BarChart3',
        subPerms: [
          { perm: 'reports:performance', title: 'Rendimiento Académico', url: '/reportes/rendimiento', icon: 'TrendingUp' },
          { perm: 'reports:top_students', title: 'Top Estudiantes', url: '/reportes/top', icon: 'Trophy' }
        ]
      },
    ];

    const sidebar = menuRegistry
      .filter(item => navPermissions.includes(item.perm))
      .map(item => ({
        ...item,
        submenu: item.subPerms ? item.subPerms.filter(sub => userPermissions.includes(sub.perm)) : []
      }));

    // BottomNav: toma los 3 primeros de sidebar + perfil (optimizado para celular)
    const bottomNav = sidebar.slice(0, 3).map(item => ({
      key: item.key, title: item.title, url: item.url, icon: item.icon
    }));
    bottomNav.push({ key: 'perfil', title: 'Perfil', url: '/perfil', icon: 'UserCircle' });

    const navigation = { sidebar, bottomNav };

    return {
      user: {
        id: userId,
        email: email,
        role: role,
        permissions: userPermissions
      },
      navigation
    };
  }
}
