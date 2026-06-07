import { pgTable, uuid, varchar, text, numeric, integer, boolean, timestamp } from 'drizzle-orm/pg-core';

// Definición de las tablas para el módulo de notas según el esquema del frontend
export const historialNotas = pgTable('historial_notas', {
  id: uuid('id').defaultRandom().primaryKey(),
  id_estudiante: uuid('id_estudiante').notNull(),
  id_curso: uuid('id_curso').notNull(),
  profesor_id: uuid('profesor_id').notNull(),
  nota: numeric('nota').notNull(),
  condicion: varchar('condicion', { length: 50 }).notNull(), // 'aprobado', 'desaprobado', 'en proceso', 'sobresaliente'
  año: integer('año').notNull(),
  ciclo: varchar('ciclo', { length: 20 }).notNull(),
  temporada: varchar('temporada', { length: 20 }),
  
  // Campos desnormalizados (según diseño actual)
  nombre_estudiante: varchar('nombre_estudiante', { length: 255 }),
  apellidos_estudiante: varchar('apellidos_estudiante', { length: 255 }),
  curso_nombre: varchar('curso_nombre', { length: 255 }),
  estado: varchar('estado', { length: 50 })
});

export const evaluacionesDetalle = pgTable('evaluaciones_detalle', {
  id: uuid('id').defaultRandom().primaryKey(),
  historial_nota_id: uuid('historial_nota_id').references(() => historialNotas.id, { onDelete: 'cascade' }),
  nombre_campo: varchar('nombre_campo', { length: 255 }).notNull(),
  descripcion: text('descripcion'),
  peso: numeric('peso').notNull(),
  nota: numeric('nota').notNull(),
  es_parcial: boolean('es_parcial').default(false),
  orden: integer('orden').notNull()
});

// ============================================================================
// TABLAS DE CONTROL DE ACCESO (RBAC)
// ============================================================================

export const roles = pgTable('roles', {
  id: uuid('id').defaultRandom().primaryKey(),
  nombre: varchar('nombre', { length: 50 }).unique().notNull(),
  descripcion: text('descripcion'),
  activo: boolean('activo').default(true),
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const permisos = pgTable('permisos', {
  id: uuid('id').defaultRandom().primaryKey(),
  codigo: varchar('codigo', { length: 100 }).unique().notNull(),
  descripcion: text('descripcion'),
  modulo: varchar('modulo', { length: 50 }).notNull(),
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const rolPermisos = pgTable('rol_permisos', {
  id: uuid('id').defaultRandom().primaryKey(),
  rol_id: uuid('rol_id').references(() => roles.id, { onDelete: 'cascade' }).notNull(),
  permiso_id: uuid('permiso_id').references(() => permisos.id, { onDelete: 'cascade' }).notNull(),
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const usuarioRoles = pgTable('usuario_roles', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').notNull(),
  rol_id: uuid('rol_id').references(() => roles.id, { onDelete: 'cascade' }).notNull(),
  asignado_por: uuid('asignado_por'),
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow(),
});
