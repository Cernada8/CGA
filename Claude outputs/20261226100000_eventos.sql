-- Eventos: mide si la web cumple su objetivo (ir a Instagram, escribir, pasar la puerta).
-- Misma privacidad que «visitas»: ni IP, ni navegador, ni cookies; un identificador anónimo que cambia cada día.
-- Mismos permisos: la web solo AÑADE; leer, solo un admin con doble factor o el visor con su clave de servidor.
-- No toca ninguna tabla ni función que ya exista.

create table public.eventos (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  evento text not null check (evento in (
    'instagram', 'mensaje', 'email', 'compartir',
    'puerta-vista', 'puerta-empieza', 'puerta-constancia', 'puerta-ganas', 'puerta-actitud', 'puerta-entra'
  )),
  lugar text not null default '' check (lugar ~ '^[a-z0-9_-]{0,60}$'),
  ruta text not null check (ruta ~ '^/[a-z0-9/_-]*$' and char_length(ruta) <= 200),
  visitante text not null check (visitante ~ '^[0-9a-f]{16}$')
);
alter table public.eventos enable row level security;
create index eventos_creado_idx on public.eventos (creado desc);

revoke all on public.eventos from anon, authenticated;
grant insert (evento, lugar, ruta, visitante) on public.eventos to anon;
create policy "eventos: la web solo apunta" on public.eventos
  for insert to anon
  with check (true);
grant select on public.eventos to authenticated;
create policy "eventos: solo admins leen" on public.eventos
  for select to authenticated
  using ((select public.es_admin()));

-- El cálculo, una sola vez y en privado. Cuenta personas (distintas por día), no clics.
create function privado.calcular_objetivo(p_dias integer)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with base as (
    select e.evento, e.lugar, e.ruta, e.visitante, (e.creado at time zone 'Europe/Madrid')::date as dia
    from public.eventos e
    where e.creado >= ((now() at time zone 'Europe/Madrid')::date
      - (greatest(1, least(coalesce(p_dias, 30), 365)) - 1)) at time zone 'Europe/Madrid'
  )
  select jsonb_build_object(
    'desde', (select min(creado) from public.eventos),
    'eventos', (select coalesce(jsonb_object_agg(evento, n), '{}'::jsonb)
                from (select evento, count(distinct (dia, visitante)) as n from base group by evento) t),
    'contactan', (select count(distinct (dia, visitante)) from base where evento in ('instagram', 'mensaje', 'email')),
    'lugares', (select coalesce(jsonb_agg(jsonb_build_object('clave', clave, 'total', n) order by n desc), '[]'::jsonb)
                from (select case when ruta = '/' then '/#' || lugar else ruta end as clave, count(distinct (dia, visitante)) as n
                      from base where evento in ('instagram', 'mensaje', 'email') group by 1 order by n desc limit 8) t)
  );
$$;
revoke execute on function privado.calcular_objetivo(integer) from public, anon, authenticated;

-- Para el panel: solo admins con doble factor
create function public.resumen_objetivo(p_dias integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.es_admin()) then
    return null;
  end if;
  return privado.calcular_objetivo(p_dias);
end;
$$;
revoke execute on function public.resumen_objetivo(integer) from public, anon;
grant execute on function public.resumen_objetivo(integer) to authenticated;

-- Para el acceso «solo ver»: misma clave de servidor que resumen_visitas_visor
create function public.resumen_objetivo_visor(p_clave text, p_dias integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_huella text;
begin
  select valor into v_huella from privado.ajustes where clave = 'visor_clave_bd';
  if v_huella is null or p_clave is null
     or encode(extensions.digest(p_clave, 'sha256'), 'hex') <> v_huella then
    return null;
  end if;
  return privado.calcular_objetivo(p_dias);
end;
$$;
revoke execute on function public.resumen_objetivo_visor(text, integer) from public, authenticated;
grant execute on function public.resumen_objetivo_visor(text, integer) to anon;
