-- Supabase SQL: crear tablas necesarias y seed inicial

-- 1) Tabla registros_indigenas
CREATE TABLE IF NOT EXISTS public.registros_indigenas (
  id serial PRIMARY KEY,
  etnia text,
  subregion text,
  municipio text,
  comunidad text,
  resguardo text,
  personas integer DEFAULT 0,
  personas2025 integer DEFAULT 0,
  familias integer DEFAULT 0,
  familias2025 integer DEFAULT 0,
  areaHas numeric,
  acuerdoResolucion text,
  fechaActualizacion text,
  observaciones text,
  estado text NOT NULL DEFAULT 'draft',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2) Tabla admin_users (nota: la app actualmente usa contraseñas en texto claro)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id serial PRIMARY KEY,
  username text UNIQUE NOT NULL,
  password text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 3) Tabla visor_config
CREATE TABLE IF NOT EXISTS public.visor_config (
  id serial PRIMARY KEY,
  titulo text,
  subtitulo text,
  notaMetodologica text,
  mostrarMapa boolean DEFAULT true,
  mostrarGraficos boolean DEFAULT true,
  mostrarTabla boolean DEFAULT true,
  updated_at timestamptz DEFAULT now()
);

-- Seed inicial (solo si no existen filas)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.visor_config) THEN
    INSERT INTO public.visor_config (titulo, subtitulo, notaMetodologica, mostrarMapa, mostrarGraficos, mostrarTabla)
    VALUES (
      'VISOR ESTADISTICO DE POBLACION INDIGENA',
      'Sistema de Informacion de Pueblos Indigenas de Antioquia',
      'Datos oficiales. Fuente: Gerencia Indigena - Secretaria de Inclusion Social y Familia, Gobernacion de Antioquia.',
      true, true, true
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.admin_users) THEN
    INSERT INTO public.admin_users (username, password)
    VALUES ('admin', 'admin123');
  END IF;
END
$$;

-- Nota: ajustar contraseñas y permisos en produccion. Para usar, pegar este SQL en SQL editor de Supabase y ejecutar.
