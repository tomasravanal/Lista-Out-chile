# Verificador de alumnos · Out Chile

App web para el convenio de descuentos con Out Chile.

- **`/`** — Página para Out Chile (clave de tienda). El vendedor escribe el RUT del cliente (su código de descuento) y ve al instante si es alumno activo, con nombre y fecha "Activo hasta". **No puede ver la lista completa.**
- **`/admin`** — Panel de administración (clave de admin). Subes el Excel de alumnos activos y la lista se reemplaza al momento. Muestra el registro de verificaciones y permite descargarlo.

Los datos de alumnos se guardan en una base Upstash Redis conectada desde Vercel. **Nunca** se guardan en este repositorio (`.xlsx` y `.csv` están en `.gitignore`).

## Excel esperado

La primera hoja debe tener una fila de encabezados con al menos la columna **RUT**. Si existen, también se usan **Nombre**, **Activo hasta** y **Tipo de plan**. Es el formato del export actual ("Alumnos activos"). El RUT se compara sin puntos ni guion, así que da igual cómo lo escriba el vendedor.

## Puesta en marcha en Vercel (una sola vez)

1. En [vercel.com/new](https://vercel.com/new) importa este repositorio de GitHub y presiona **Deploy** (el primer deploy funciona, pero aún no tiene claves ni base de datos).
2. En el proyecto, ve a **Storage → Create Database → Upstash (Redis) → Continue**, elige el plan gratis y la región más cercana (ej. São Paulo), y **conéctala al proyecto**. Esto agrega solo las variables `KV_REST_API_URL` y `KV_REST_API_TOKEN`.
3. Ve a **Settings → Environment Variables** y agrega:
   - `ADMIN_PASSWORD`: tu clave (solo para ti).
   - `TIENDA_PASSWORD`: la clave que le das a Out Chile.
   - `SESSION_SECRET`: un texto largo al azar (ej. 40 letras y números).
4. Ve a **Deployments**, abre el último y presiona **Redeploy** para que tome las variables.
5. Entra a `https://<tu-proyecto>.vercel.app/admin`, ingresa con tu clave y sube el Excel.
6. Envía a Out Chile el enlace `https://<tu-proyecto>.vercel.app` y la clave de tienda.

## Uso mensual

Entra a `/admin`, sube el Excel nuevo y listo. La lista anterior se reemplaza completa. Puedes subirlo las veces que quieras (por ejemplo cada semana para incluir renovaciones).

**Ajuste "Rechazar alumnos con fecha vencida"** (activo por defecto): si la fecha "Activo hasta" de un alumno ya pasó, la tienda ve "Plan vencido" aunque siga en la lista. Desactívalo en `/admin` si prefieres que valga todo el que aparezca en el último Excel.

## Sesiones y claves

- La sesión de admin dura 7 días y la de Out Chile 30 días. Son independientes: puedes probar la página de Out Chile en tu mismo navegador sin perder la sesión de admin.
- Los espacios al inicio o final de las claves se ignoran.
- Si cambias una clave en Vercel, siempre haz **Redeploy**; las sesiones abiertas se cierran y hay que volver a entrar con la clave nueva.
- Tras 10 claves incorrectas seguidas desde la misma conexión, el ingreso se bloquea 5 minutos.

## Desarrollo local

```bash
npm install
OCV_MEMORIA=1 ADMIN_PASSWORD=admin TIENDA_PASSWORD=tienda npm run dev
npm test
```

Sin las variables de Upstash, en local los datos se guardan en memoria.
