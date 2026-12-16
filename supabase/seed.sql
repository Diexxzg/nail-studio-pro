-- Ejecuta DESPUÉS de iniciar sesión una vez en la app (crea tu perfil).
do $$
declare o uuid := (select id from profiles order by created_at limit 1);
        s1 uuid; s2 uuid; s3 uuid; s4 uuid; s5 uuid;
begin
  if o is null then raise exception 'Inicia sesión en la app primero'; end if;
  update profiles set nombre = 'Valeria Nails' where id = o;

  insert into clients (owner_id, nombre, telefono, alergias, productos_usados, notas, consentimiento_fotos) values
   (o,'Camila Ríos','+34600111222','Ninguna','Gel Kiara Sky #112','Prefiere formas almendra',true),
   (o,'Lucía Fernández','+34600333444','Acrilatos','Base rubber Cuccio','Sensible en cutículas',false),
   (o,'Andrea Molina','+34600555666',null,'Polygel Gelish','Siempre llega 10 min antes',true);

  insert into services (owner_id,nombre,tipo,precio_base,duracion_min) values
   (o,'Manicura clásica','manicura',20,45) returning id into s1;
  insert into services (owner_id,nombre,tipo,precio_base,duracion_min) values
   (o,'Pedicura spa','pedicura',30,60) returning id into s2;
  insert into services (owner_id,nombre,tipo,precio_base,duracion_min) values
   (o,'Semipermanente','gel',28,60) returning id into s3;
  insert into services (owner_id,nombre,tipo,precio_base,duracion_min) values
   (o,'Gel constructor','gel',38,90) returning id into s4;
  insert into services (owner_id,nombre,tipo,precio_base,duracion_min) values
   (o,'Acrílico full set','acrilico',45,120) returning id into s5;

  insert into designs (owner_id,nombre,estilo,imagen_url,precio,duracion_min,service_id) values
   (o,'Nude satinado','nude','https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600',32,60,s3),
   (o,'French milenario','frances','https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=600',35,70,s3),
   (o,'Minimal línea fina','minimal','https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=600',30,60,s3),
   (o,'Glitter aurora','glitter','https://images.unsplash.com/photo-1607779097040-26e80aa78e66?w=600',42,90,s4),
   (o,'Perlas 3D','3d','https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=600',55,120,s5),
   (o,'Blush cromado','nude','https://images.unsplash.com/photo-1599948128020-9a44505b0d1b?w=600',40,75,s4);

  insert into appointments (owner_id, client_id, service_id, inicio, duracion_min, precio, estado)
  select o, c.id, s3, date_trunc('day', now()) + interval '1 day' + (row_number() over ())*interval '2 hours' + interval '8 hours', 60, 28, 'confirmada'
  from clients c where c.owner_id = o;
end $$;
