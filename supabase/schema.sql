-- Nail Studio Pro · esquema Supabase
create extension if not exists "pgcrypto";

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  nombre text not null default 'Mi estudio',
  telefono text,
  push_token text,
  anticipo_pct int not null default 30,
  created_at timestamptz default now()
);

create table clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  nombre text not null,
  telefono text,
  alergias text,
  productos_usados text,
  notas text,
  consentimiento_fotos boolean not null default false,
  en_lista_espera boolean not null default false,
  push_token text,
  created_at timestamptz default now()
);

create table services (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  nombre text not null,
  tipo text not null check (tipo in ('manicura','pedicura','gel','acrilico')),
  precio_base numeric(10,2) not null,
  duracion_min int not null
);

create table designs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  nombre text not null,
  estilo text not null check (estilo in ('minimal','nude','frances','glitter','3d')),
  imagen_url text,
  precio numeric(10,2) not null,
  duracion_min int not null,
  service_id uuid references services(id)
);

create table appointments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  service_id uuid references services(id),
  design_id uuid references designs(id),
  inicio timestamptz not null,
  duracion_min int not null,
  precio numeric(10,2) not null,
  estado text not null default 'pendiente'
    check (estado in ('pendiente','confirmada','completada','cancelada')),
  expira_pago timestamptz,           -- inicio de reserva + 15 min
  foto_antes text,
  foto_despues text,
  notas text,
  created_at timestamptz default now()
);
create index on appointments (owner_id, inicio);

create table payments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  appointment_id uuid references appointments(id) on delete set null,
  stripe_id text,
  monto numeric(10,2) not null,
  tipo text not null check (tipo in ('anticipo','producto','membresia')),
  estado text not null default 'pendiente' check (estado in ('pendiente','pagado','fallido')),
  created_at timestamptz default now()
);

create table memberships (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  stripe_subscription_id text,
  estado text not null default 'activa' check (estado in ('activa','pausada','cancelada')),
  created_at timestamptz default now()
);

-- Perfil automático al registrarse
create function handle_new_user() returns trigger language plpgsql security definer as $$
begin insert into profiles (id) values (new.id); return new; end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Libera citas pendientes sin pago (llámala con pg_cron cada minuto o desde la app)
create function liberar_citas_expiradas() returns void language sql as $$
  update appointments set estado = 'cancelada'
  where estado = 'pendiente' and expira_pago < now();
$$;

-- RLS: cada manicurista solo ve lo suyo
do $$
declare t text;
begin
  foreach t in array array['clients','services','designs','appointments','payments','memberships'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "owner_all" on %I for all using (owner_id = auth.uid()) with check (owner_id = auth.uid())', t);
  end loop;
end $$;
alter table profiles enable row level security;
create policy "self_all" on profiles for all using (id = auth.uid()) with check (id = auth.uid());

-- Storage: crea un bucket público "fotos" en el panel y añade:
-- create policy "fotos_owner" on storage.objects for all
--   using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text)
--   with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
