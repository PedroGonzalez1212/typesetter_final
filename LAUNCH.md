# Lanzamiento con cuenta regresiva (Latin Cloud, cPanel)

Objetivo: **22-dic-2026 11:00 (Buenos Aires, UTC-3)**. Hasta esa hora, toda URL muestra `/countdown/`.
A partir de ahí el servidor sirve el sitio real, sin que nadie haga nada.

> **No subas este archivo (`LAUNCH.md`) al servidor.** Contiene instrucciones internas. Si el bloque
> `# BEGIN TYPESETTER SEO` del `.htaccess` ya está activo, los `.md` igual quedan bloqueados.

## Qué hay

| Ruta | Para qué |
|---|---|
| `.htaccess` (bloque `# BEGIN COUNTDOWN … # END COUNTDOWN`) | La puerta: decide qué se sirve según la hora del servidor |
| `countdown/` | Página de cuenta regresiva, standalone (HTML, CSS, JS, fuentes, logo) |
| `tools/hora.php` | Muestra la hora del servidor y el `LAUNCH_TIMESTAMP` correcto. **Borrar después de usar** |
| `tools/check-launch.sh` | Comprueba desde tu PC qué está sirviendo cada URL |

El **token de preview** está en el `.htaccess` (aparece en 3 líneas). Quien lo conozca puede ver el sitio real antes del lanzamiento.

## 1. Averiguar la hora del servidor

1. Sube la carpeta `tools/` y abre `https://TU-DOMINIO/tools/hora.php`.
2. Anota el valor de **LAUNCH_TIMESTAMP** que indica. Si "PHP" y "sistema" difieren, usa el del **sistema**: Apache usa la zona del sistema operativo, no la de PHP.
3. Valores de referencia: servidor en hora argentina → `20261222110000`; servidor en UTC → `20261222140000`.

## 2. Configurar LAUNCH_TIMESTAMP

En `.htaccess`, edita **una sola línea** (formato `YYYYMMDDhhmmss`, hora **local del servidor**):

```apache
RewriteCond %{TIME} <20261222110000
```

El valor por defecto asume servidor en hora argentina. **Confírmalo con el paso 1.**

Opcional: si cambias la fecha, cambia también `LAUNCH_ISO` al inicio de `countdown/countdown.js` (es lo que dibuja el contador).

## 3. Prueba en staging (obligatoria)

Mismo contenido en un subdominio de prueba (por ejemplo `staging.thetypesetter.com.ar`). Las rutas de `countdown/` son absolutas desde la raíz (`/countdown/...`), así que el subdominio debe apuntar a una carpeta propia, no a una subcarpeta del dominio principal.

1. Sube **todos** los archivos al subdominio (sitio, `countdown/`, `tools/`, `.htaccess`).
2. Si el staging usa contraseña (`htaccess.staging-block`), ese bloque va **debajo** del bloque COUNTDOWN o en otro archivo; no lo borres.
3. Pon `LAUNCH_TIMESTAMP` = **ahora + 5 minutos** (hora del servidor, según `hora.php`).
4. Comprueba **antes** de que pase la hora:
   - `./tools/check-launch.sh https://staging.tudominio.com` → las 3 URLs deben decir `CUENTA REGRESIVA` y `Cache-Control: no-store…`
   - En el navegador: `/`, `/index.html` y una URL inventada (`/lo-que-sea`) muestran el contador.
   - Visita `https://staging.tudominio.com/?preview=TOKEN` → debe verse el sitio real, y seguir viéndose al navegar (cookie 1 día).
   - Prueba visual del diseño sin esperar: `/countdown/?test=10` (cuenta 10 s y se queda en "Lanzando…").
5. Pasados los 5 minutos: la página del contador llega a 0, muestra "Lanzando…" y a los 3 s recarga sola. Ejecuta de nuevo `check-launch.sh` → las 3 URLs deben decir `SITIO REAL`.
6. Si tras 3 recargas sigue la cuenta regresiva (el servidor aún no cambió), el contador muestra "Actualiza la página" y deja de recargar.

> Si el cambio en staging ocurre **antes o después** de lo esperado, el `LAUNCH_TIMESTAMP` está en la zona equivocada: corrígelo con el desfase observado.

## 4. Puesta en producción

1. Sube el sitio completo, `countdown/`, `tools/` y el bloque en el `.htaccess` **de producción**.
   **Atención:** el `.htaccess` de este repo contiene solo el bloque COUNTDOWN. Si el servidor ya tiene un `.htaccess` (por ejemplo con `htaccess.seo-block`), **no lo reemplaces**: pega el bloque COUNTDOWN **al principio** del existente.
2. No incluyas `htaccess.staging-block` (es solo para staging).
3. Pon el `LAUNCH_TIMESTAMP` definitivo (paso 2) y ejecuta `./tools/check-launch.sh https://www.thetypesetter.com.ar` → las 3 URLs en `CUENTA REGRESIVA`.
4. Abre `https://www.thetypesetter.com.ar/?preview=TOKEN` para revisar el sitio real en producción (usa la URL canónica con `www`: la cookie es por dominio).
5. **Borra `tools/hora.php`** (revela datos del servidor). Deja `check-launch.sh` solo si quieres, no es necesario en el servidor.
6. Si usas LiteSpeed Cache o un CDN, purga la caché antes del lanzamiento y después.
7. El 23-dic a las 11:00 el contador llega a 0 y recarga. Verifica con `check-launch.sh` que las 3 URLs dicen `SITIO REAL`.

## Rollback (si algo sale mal)

En cPanel → **Administrador de archivos** → activa "Mostrar archivos ocultos (dotfiles)" → edita `.htaccess`.

**Opción A, rápida (desactiva la puerta y deja el sitio real a la vista):** cambia la línea

```apache
RewriteCond %{TIME} <20261222110000
```

por

```apache
RewriteCond %{TIME} <20000101000000
```

**Opción B, completa:** borra **todas** las líneas desde `# BEGIN COUNTDOWN` hasta `# END COUNTDOWN` (ambas incluidas). El resto del archivo no se toca.

Si el sitio da error 500 tras editar, deja el `.htaccess` sin el bloque o renómbralo a `.htaccess.bak` mientras revisas.

## Limpieza posterior al lanzamiento

Cuando el sitio real ya esté funcionando:

1. Borra el bloque `# BEGIN COUNTDOWN … # END COUNTDOWN` del `.htaccess`.
2. Borra la carpeta `/countdown/`.
3. Borra la carpeta `/tools/`.
4. Purga cachés (LiteSpeed, CDN, navegador).
5. Comprueba que `/countdown/` y `/tools/` dan 404.

> **Verificado 18-dic-2026:** el servidor web de Latin Cloud usa hora ARGENTINA para %{TIME} (aunque la consola SSH muestre UTC). Cada cambio en .htaccess tarda ~30 s en aplicarse. Lanzamiento movido al **martes 22-dic 11:00**.
