-- ============================================================================
-- finance-app — Schema completo (Fase 1)
-- Pegar en: Supabase Dashboard → SQL Editor → New query → Run
-- Idempotente: se puede correr varias veces sin romper datos existentes.
-- ============================================================================

-- ─── 1. EXTENSIONES ─────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";  -- para gen_random_uuid()

-- ─── 2. TABLAS ──────────────────────────────────────────────────────────────

-- 2.1 Perfiles (datos extra del usuario; auth.users lo maneja Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT,
  moneda_principal TEXT NOT NULL DEFAULT 'MXN',
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.2 Cuentas (efectivo, débito, crédito, inversión, ahorro)
CREATE TABLE IF NOT EXISTS public.cuentas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('efectivo','debito','credito','inversion','ahorro')),
  saldo_inicial NUMERIC(14,2) NOT NULL DEFAULT 0,
  moneda TEXT NOT NULL DEFAULT 'MXN',
  color TEXT NOT NULL DEFAULT '#6366f1',
  archivada BOOLEAN NOT NULL DEFAULT FALSE,
  creada_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_cuentas_user ON public.cuentas(user_id);

-- 2.3 Categorías (jerárquicas: parent_id apunta a otra categoría)
CREATE TABLE IF NOT EXISTS public.categorias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('ingreso','gasto')),
  parent_id UUID REFERENCES public.categorias(id) ON DELETE SET NULL,
  icono TEXT,
  color TEXT,
  creada_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_categorias_user ON public.categorias(user_id);
CREATE INDEX IF NOT EXISTS idx_categorias_parent ON public.categorias(parent_id);

-- 2.4 Transacciones
CREATE TABLE IF NOT EXISTS public.transacciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cuenta_id UUID NOT NULL REFERENCES public.cuentas(id) ON DELETE RESTRICT,
  categoria_id UUID REFERENCES public.categorias(id) ON DELETE SET NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('ingreso','gasto','transferencia')),
  monto NUMERIC(14,2) NOT NULL,
  moneda TEXT NOT NULL DEFAULT 'MXN',
  fecha DATE NOT NULL,
  comercio TEXT,
  descripcion TEXT,
  ticket_url TEXT,
  metadata JSONB,
  creada_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_transacciones_fecha ON public.transacciones(user_id, fecha DESC);
CREATE INDEX IF NOT EXISTS idx_transacciones_categoria ON public.transacciones(user_id, categoria_id);
CREATE INDEX IF NOT EXISTS idx_transacciones_cuenta ON public.transacciones(user_id, cuenta_id);

-- 2.5 Presupuestos mensuales
CREATE TABLE IF NOT EXISTS public.presupuestos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  categoria_id UUID NOT NULL REFERENCES public.categorias(id) ON DELETE CASCADE,
  monto NUMERIC(14,2) NOT NULL,
  mes INTEGER NOT NULL CHECK (mes BETWEEN 1 AND 12),
  anio INTEGER NOT NULL,
  UNIQUE(user_id, categoria_id, mes, anio)
);

-- 2.6 Metas de ahorro
CREATE TABLE IF NOT EXISTS public.metas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  monto_objetivo NUMERIC(14,2) NOT NULL,
  monto_actual NUMERIC(14,2) NOT NULL DEFAULT 0,
  fecha_objetivo DATE,
  creada_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.7 Reglas de auto-categorización
CREATE TABLE IF NOT EXISTS public.reglas_categoria (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  patron TEXT NOT NULL,
  categoria_id UUID NOT NULL REFERENCES public.categorias(id) ON DELETE CASCADE,
  prioridad INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_reglas_user ON public.reglas_categoria(user_id, prioridad DESC);

-- ─── 3. ROW LEVEL SECURITY ──────────────────────────────────────────────────
-- Cada usuario solo ve/modifica SUS filas. Sin RLS, cualquier usuario logueado
-- veria los datos de otros. NUNCA desactivar RLS en estas tablas.

ALTER TABLE public.profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cuentas          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorias       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transacciones    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.presupuestos     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metas            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reglas_categoria ENABLE ROW LEVEL SECURITY;

-- Helper para no repetir 4 politicas por tabla (DROP + CREATE = idempotente)
DO $$
DECLARE
  t TEXT;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'cuentas','categorias','transacciones','presupuestos','metas','reglas_categoria'
  ]) LOOP
    EXECUTE format('DROP POLICY IF EXISTS "%s_select_own" ON public.%I;', t, t);
    EXECUTE format('DROP POLICY IF EXISTS "%s_insert_own" ON public.%I;', t, t);
    EXECUTE format('DROP POLICY IF EXISTS "%s_update_own" ON public.%I;', t, t);
    EXECUTE format('DROP POLICY IF EXISTS "%s_delete_own" ON public.%I;', t, t);

    EXECUTE format(
      'CREATE POLICY "%s_select_own" ON public.%I FOR SELECT USING (auth.uid() = user_id);',
      t, t);
    EXECUTE format(
      'CREATE POLICY "%s_insert_own" ON public.%I FOR INSERT WITH CHECK (auth.uid() = user_id);',
      t, t);
    EXECUTE format(
      'CREATE POLICY "%s_update_own" ON public.%I FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);',
      t, t);
    EXECUTE format(
      'CREATE POLICY "%s_delete_own" ON public.%I FOR DELETE USING (auth.uid() = user_id);',
      t, t);
  END LOOP;
END $$;

-- profiles usa id (no user_id) como PK que apunta a auth.users
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ─── 4. TRIGGER DE BIENVENIDA ───────────────────────────────────────────────
-- Cuando un usuario nuevo se registra, se crea su profile y sus categorias base.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- 4.1 Crear profile
  INSERT INTO public.profiles (id, nombre)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nombre', split_part(NEW.email, '@', 1)))
  ON CONFLICT (id) DO NOTHING;

  -- 4.2 Categorias GASTO seed
  INSERT INTO public.categorias (user_id, nombre, tipo, icono, color) VALUES
    (NEW.id, 'Alimentos',       'gasto', 'ShoppingCart',    '#10b981'),
    (NEW.id, 'Restaurantes',    'gasto', 'UtensilsCrossed', '#f59e0b'),
    (NEW.id, 'Transporte',      'gasto', 'Bus',             '#3b82f6'),
    (NEW.id, 'Combustible',     'gasto', 'Fuel',            '#ef4444'),
    (NEW.id, 'Vivienda',        'gasto', 'Home',            '#8b5cf6'),
    (NEW.id, 'Servicios',       'gasto', 'Zap',             '#eab308'),
    (NEW.id, 'Salud',           'gasto', 'HeartPulse',      '#ec4899'),
    (NEW.id, 'Educacion',       'gasto', 'GraduationCap',   '#06b6d4'),
    (NEW.id, 'Entretenimiento', 'gasto', 'Film',            '#a855f7'),
    (NEW.id, 'Ropa',            'gasto', 'Shirt',           '#f97316'),
    (NEW.id, 'Otros',           'gasto', 'MoreHorizontal',  '#71717a');

  -- 4.3 Categorias INGRESO seed
  INSERT INTO public.categorias (user_id, nombre, tipo, icono, color) VALUES
    (NEW.id, 'Sueldo',      'ingreso', 'Briefcase',       '#10b981'),
    (NEW.id, 'Negocio',     'ingreso', 'Store',           '#22c55e'),
    (NEW.id, 'Inversiones', 'ingreso', 'TrendingUp',      '#14b8a6'),
    (NEW.id, 'Otros',       'ingreso', 'MoreHorizontal',  '#71717a');

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─── 5. STORAGE: BUCKET DE TICKETS ──────────────────────────────────────────
-- Bucket privado. Ruta esperada: {user_id}/{uuid}.jpg
-- Solo el dueno puede subir/leer/borrar sus tickets.

INSERT INTO storage.buckets (id, name, public)
VALUES ('tickets', 'tickets', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "tickets_select_own" ON storage.objects;
DROP POLICY IF EXISTS "tickets_insert_own" ON storage.objects;
DROP POLICY IF EXISTS "tickets_delete_own" ON storage.objects;

CREATE POLICY "tickets_select_own" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'tickets'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "tickets_insert_own" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'tickets'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "tickets_delete_own" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'tickets'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- ─── FIN ────────────────────────────────────────────────────────────────────
-- Verifica en Dashboard -> Table Editor que veas las 7 tablas.
-- Verifica en Dashboard -> Storage que veas el bucket "tickets" (privado).
