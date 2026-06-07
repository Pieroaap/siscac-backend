-- ============================================================================
-- MIGRACIÓN: Inicialización del Sistema RBAC (Role-Based Access Control)
-- Propósito: Desacoplar la seguridad del código duro y llevarla a la Base de Datos.
-- Analogía: Esto es como crear el sistema de *USRPRF y Object Authorities de AS400.
-- ============================================================================

-- IMPORTANTE: Para evitar errores si corres el script varias veces, 
-- borramos las tablas primero (CASCADE elimina también las restricciones).
DROP TABLE IF EXISTS public.usuario_roles CASCADE;
DROP TABLE IF EXISTS public.rol_permisos CASCADE;
DROP TABLE IF EXISTS public.permisos CASCADE;
DROP TABLE IF EXISTS public.roles CASCADE;

-- 1. TABLA DE ROLES (Equivalente a *USRPRF o Group Profiles en AS400)
-- Reemplaza el ENUM fijo que tenías antes por una tabla dinámica.
CREATE TABLE public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. TABLA DE PERMISOS (Equivalente a las authorities *USE, *CHANGE, *ALL)
-- Representan la acción atómica que un usuario puede realizar.
CREATE TABLE public.permisos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo VARCHAR(100) UNIQUE NOT NULL, -- ej: 'notas:write', 'nav:reportes'
    descripcion TEXT,
    modulo VARCHAR(50) NOT NULL,         -- ej: 'notas', 'navegacion'
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. TABLA PIVOTE: ROL_PERMISOS (Equivalente a una Authorization List en AS400)
-- Conecta un Rol con muchos Permisos.
CREATE TABLE public.rol_permisos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rol_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    permiso_id UUID NOT NULL REFERENCES public.permisos(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(rol_id, permiso_id) -- Evita duplicar el mismo permiso en un rol
);

-- 4. TABLA PIVOTE: USUARIO_ROLES (Equivalente a asignar un Group Profile a un User Profile)
-- Conecta tu tabla auth.users de Supabase con la tabla roles.
CREATE TABLE public.usuario_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    rol_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    asignado_por UUID, -- Auditoría: Quién le dio este rol
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(user_id, rol_id) -- Un usuario no puede tener el mismo rol 2 veces
);

-- Índices de rendimiento (Como crear Logical Files en AS400 para búsquedas rápidas)
CREATE INDEX idx_usuario_roles_user_id ON public.usuario_roles(user_id);
CREATE INDEX idx_rol_permisos_rol_id ON public.rol_permisos(rol_id);
CREATE INDEX idx_permisos_codigo ON public.permisos(codigo);

-- ============================================================================
-- INSERCIÓN DE DATOS INICIALES (Seed)
-- ============================================================================

-- Insertar roles base
INSERT INTO public.roles (nombre, descripcion) VALUES
    ('admin', 'Administrador del sistema con acceso total'),
    ('gestion_academica', 'Gestión académica (estudiantes, cursos, reportes)'),
    ('profesor', 'Profesor (asistencia, notas de sus cursos)'),
    ('estudiante', 'Estudiante (consulta de notas, matrícula)');

-- Insertar permisos de Navegación (Controlan qué ve el frontend)
INSERT INTO public.permisos (codigo, descripcion, modulo) VALUES
    ('nav:gestion_panel', 'Ver menú Panel de Gestión', 'navegacion'),
    ('nav:profesor_panel', 'Ver menú Panel de Profesores', 'navegacion'),
    ('nav:estudiante_panel', 'Ver menú Panel de Estudiantes', 'navegacion'),
    ('nav:reportes', 'Ver menú de Reportes', 'navegacion');

-- Insertar permisos de Notas (Controlan endpoints del backend)
INSERT INTO public.permisos (codigo, descripcion, modulo) VALUES
    ('grades:read', 'Ver notas de cursos asignados', 'notas'),
    ('grades:read_own', 'Ver mis propias notas', 'notas'),
    ('grades:write', 'Registrar/editar notas', 'notas'),
    ('grades:calculate', 'Ejecutar cálculo de nota final', 'notas'),
    ('nav:admin_panel', 'Acceso al panel de administración del sistema', 'navegación'),
    ('rbac:write', 'Crear y modificar roles y permisos del sistema', 'seguridad');

-- ASIGNAR PERMISOS A ROLES (Authorization Lists)
-- Profesor:
INSERT INTO public.rol_permisos (rol_id, permiso_id)
SELECT r.id, p.id FROM public.roles r, public.permisos p 
WHERE r.nombre = 'profesor' AND p.codigo IN ('grades:read', 'grades:write', 'grades:calculate', 'nav:profesor_panel');

-- Estudiante:
INSERT INTO public.rol_permisos (rol_id, permiso_id)
SELECT r.id, p.id FROM public.roles r, public.permisos p 
WHERE r.nombre = 'estudiante' AND p.codigo IN ('grades:read_own', 'nav:estudiante_panel');

-- Gestión Académica (Todo excepto ser admin)
INSERT INTO public.rol_permisos (rol_id, permiso_id)
SELECT r.id, p.id FROM public.roles r CROSS JOIN public.permisos p 
WHERE r.nombre = 'gestion_academica' AND p.codigo NOT IN ('nav:admin_panel', 'rbac:write');

-- Admin (Tiene todo el poder absoluto)
INSERT INTO public.rol_permisos (rol_id, permiso_id)
SELECT r.id, p.id FROM public.roles r CROSS JOIN public.permisos p 
WHERE r.nombre = 'admin';
