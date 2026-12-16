# Nail Studio Pro

App móvil (Expo + React Native + TypeScript) para manicuristas: agenda con anticipo, historial visual, cotizador, catálogo y membresía.

> La APK **no se compila en Termux**. Flujo: editar en Termux → `git push` → GitHub Actions lanza EAS Build → descargas la APK.

## 1. Supabase (una vez)
1. Crea un proyecto en supabase.com. En **SQL Editor** pega y ejecuta `supabase/schema.sql`.
2. En **Storage** crea un bucket público llamado `fotos` y añade la política comentada al final de `schema.sql`.
3. En **Authentication → Providers** deja Email activo (OTP). En la plantilla de correo usa `{{ .Token }}` para que llegue el código de 6 dígitos.
4. Abre la app, inicia sesión una vez (crea tu perfil) y ejecuta `supabase/seed.sql` para cargar clientas, servicios y diseños de ejemplo.

## 2. Stripe (Edge Function, la clave secreta nunca va en la app)
```bash
npm i -g supabase            # en un PC; o usa el panel web de Supabase para crear la función
supabase functions deploy create-checkout
supabase secrets set STRIPE_SECRET_KEY=sk_test_xxx
```
Desde el panel también puedes pegar `supabase/functions/create-checkout/index.ts` en *Edge Functions → New* y añadir el secreto `STRIPE_SECRET_KEY`.

## 3. Secretos de GitHub (Settings → Secrets → Actions)
| Secreto | Valor |
|---|---|
| `EXPO_TOKEN` | expo.dev → Account → Access tokens |
| `SUPABASE_URL` | URL del proyecto |
| `SUPABASE_ANON_KEY` | anon key del proyecto |
| `STRIPE_SECRET_KEY` | solo en Supabase (secrets), **no** en la app |

Antes del primer build, enlaza el proyecto con EAS (una vez, desde un PC o Termux con `npx eas-cli login && npx eas-cli init`) y guarda el `projectId` en `EAS_PROJECT_ID` o en `app.config.ts`.

## 4. Termux
```bash
pkg update && pkg upgrade
pkg install nodejs git
git clone https://github.com/TU_USUARIO/nail-studio-pro.git
cd nail-studio-pro
npm install
cp .env.example .env     # edita con Supabase
git add . && git commit -m "feat: nueva funcionalidad" && git push origin main
```
Descarga la APK en https://expo.dev/accounts/TU_USUARIO/projects/nail-studio-pro/builds (el workflow usa `--no-wait`; el artefacto lo genera EAS, no GitHub).

## 5. Verificación de versiones
Tras `npm install`, ejecuta `npx expo install --fix` para alinear dependencias con tu SDK de Expo y sube el `package-lock.json` resultante.

## Arquitectura
`src/domain` (entidades, interfaces, casos de uso) · `src/data` (Supabase, Stripe vía Edge Function, Storage, contenedor DI) · `src/presentation` (componentes, hooks, Zustand, tema).
