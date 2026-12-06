# Abrir la app desde un celular (demo)

La app corre en la computadora. Para abrirla en un celular de verdad (instalarla como app y escanear el QR con su cámara) hace falta una dirección `https://`. La da un túnel gratuito de Cloudflare.

## Una sola vez: instalar cloudflared

En PowerShell:

```
winget install --id Cloudflare.cloudflared
```

Cierra y vuelve a abrir VS Code para que reconozca el comando.

## Cada vez que se quiera usar en el celular

Hacen falta tres terminales y Docker Desktop abierto.

1. **API:**
   ```
   pnpm --filter @muchotexto/shared build
   pnpm --filter @muchotexto/api dev
   ```
2. **Web compilada** (versión instalable, la misma que se entrega):
   ```
   pnpm web:celular
   ```
   Espera a que diga `Local: http://localhost:4173/`.
3. **Túnel:**
   ```
   pnpm tunel
   ```
   Entre los mensajes aparece una dirección parecida a `https://palabras-al-azar.trycloudflare.com`. Esa es la que se abre en el celular. Cambia cada vez que se corre el túnel.

## En el celular

1. Abre la dirección en Chrome (Android) o Safari (iPhone).
2. Inicia sesión con correo y contraseña. Google no funciona por el túnel porque la dirección cambia cada vez.
3. Para instalarla:
   - **Android:** menú ⋮ → **Instalar app** o **Agregar a la pantalla principal**.
   - **iPhone:** botón Compartir → **Agregar a inicio**.
4. Para escanear: entra como empleado (por ejemplo `luis.flores05@example.com`), abre **14 Préstamos y devoluciones**, toca **Usar cámara** y apunta a la credencial QR de otro dispositivo.

## Si algo falla

- **"Blocked request. This host is not allowed":** la web no tiene el cambio de `vite.config.ts`; haz `git pull`.
- **No deja iniciar sesión:** reinicia la API (Ctrl+C y `pnpm --filter @muchotexto/api dev`).
- **La cámara no abre:** revisa que la dirección empiece con `https://` y acepta el permiso de cámara.
- Al terminar, cierra el túnel con **Ctrl+C**. La dirección deja de funcionar.
