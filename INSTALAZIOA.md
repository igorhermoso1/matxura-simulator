# Instalación de Matxura Simulator (para el profesor)

Tiempo: ~20 minutos, una sola vez. Todo es gratuito.

## 1. Supabase (base de datos, usuarios y ficheros)

1. Entra en https://supabase.com y pulsa **Start your project**. Puedes iniciar sesión con GitHub.
2. Pulsa **New project**:
   - Nombre: `matxura-simulator`.
   - Contraseña de la base de datos: genera una y guárdala. No hace falta pasármela.
   - **Region: Central EU (Frankfurt)** o West EU (París). Así los datos del alumnado se quedan en la UE.
3. Abre **SQL Editor → New query**, pega el contenido de `supabase/schema.sql` y pulsa **Run**. Debe responder «Success». Después haz lo mismo, en este orden, con `supabase/baimenak.sql`, `supabase/migrazioa-01.sql`, `supabase/migrazioa-02.sql` `supabase/migrazioa-03.sql` y, por último, `supabase/migrazioa-04.sql` (la 04 deshace la 03: el panel de incidencias reales se descartó).
4. En **Authentication → Sign In / Providers → Email**:
   - **Desactiva «Confirm email»**: las cuentas de grupo no tienen buzón real.
   - **Desactiva «Allow new users to sign up»**: solo tú creas cuentas.
5. Crea las cuentas en **Authentication → Users → Add user → Create new user**, marcando **Auto Confirm User**:
   - **Una por grupo**: `t1@matxura.test`, `t2@matxura.test`… Pon a cada una una contraseña de al menos 8 caracteres y dásela al grupo en papel.
   - **Tu cuenta**: tu correo del centro y una contraseña.
   - **Si quieres que otros alumnos o profesores envíen matxurak**: crea cuentas «cliente», por ejemplo `bezeroak@matxura.test`, con una contraseña de clase. No empieces su nombre por `t` + número, porque esos nombres se reservan para los grupos.
6. Hazte profesor. En el **SQL Editor**, ejecuta esto con tu correo:
   ```sql
   update profilak set rola = 'irakaslea'
   where id = (select id from auth.users where email = 'TU-CORREO');
   ```
7. En **Project Settings → API** copia dos cosas y **envíamelas**:
   - **Project URL**: `https://xxxx.supabase.co`;
   - la clave **anon / publishable**, que empieza por `eyJ…` o `sb_publishable_…`.

   Esta clave es pública por diseño: los datos los protegen las reglas RLS. **Nunca envíes ni pegues la clave `service_role` / `secret`.**

## 2. GitHub (alojamiento de la web)

1. En https://github.com crea un repositorio **público** llamado `matxura-simulator`, sin README.
2. **Envíame la URL del repositorio.** Yo subiré los ficheros, salvo `katalogoa.json`: lleva las soluciones y nunca se publica.
3. En **Settings → Pages**, elige **Deploy from a branch → main → / (root)**. Unos minutos después la web estará en `https://TU-USUARIO.github.io/matxura-simulator/`.

## 3. Uso diario

- **Alumnado:** abre la web, escribe `t3` y la contraseña del grupo.
- **Tú:** entras con tu correo completo.
  - **Matxurak → Inportatu katalogoa**: sube `katalogoa.json`.
  - Asigna cada matxura a un grupo con el desplegable.
  - En **Entregak** ves, descargas y evalúas.
- **Supabase gratuito se pausa tras 7 días sin uso.** En vacaciones, al volver, entra en el panel y pulsa **Restore**.

## Comprobar las reglas de seguridad (opcional)

```powershell
cd proba; npm install; npm test
```

Debe mostrar `RLS ok`.
