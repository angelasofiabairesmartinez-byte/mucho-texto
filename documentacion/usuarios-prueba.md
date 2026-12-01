# Usuarios de prueba

Estas cuentas permiten probar las funcionalidades de Mucho Texto según los roles definidos en la base de datos.

## Cuentas disponibles

| Usuario | Rol | Correo de acceso |
|---|---|---|
| gpineda | Administrador | gloria.pineda10@example.com |
| szelaya | Gerente | sandra.zelaya08@example.com |
| lflores | Bibliotecario | luis.flores05@example.com |
| arivera | Cajero | allan.rivera27@example.com |
| mbanegas | Vendedor | marvin.banegas11@example.com |
| jcruz | Inventario | jorge.cruz09@example.com |
| acastro | Cliente | andrea.castro31@example.com |

## Configuración inicial

1. Configura `CLAVE_USUARIOS_PRUEBA` en tu archivo `.env` con una contraseña de desarrollo de al menos 8 caracteres.
2. Configura `CONFIRMAR_SEMILLA_USUARIOS=SI`.
3. Asegúrate de que SQL Server esté iniciado y que la base de datos esté preparada con los scripts DML del proyecto.
4. Ejecuta desde la raíz del repositorio:

   ```powershell
   pnpm --filter @muchotexto/api db:usuarios-prueba
   ```

5. Inicia la aplicación y utiliza el correo correspondiente al rol que quieras probar.

## Importante

- Cada integrante debe ejecutar el script en su propia base de datos local.
- La contraseña configurada se utiliza para crear cuentas nuevas.
- Si una cuenta ya existe, el script no modifica su contraseña; solamente comprueba o establece su vinculación con el usuario correspondiente.
- Estos correos son identidades ficticias de prueba. No sirven para recibir mensajes.
- No compartas archivos `.env` ni contraseñas reales.
- Estas cuentas son exclusivamente para desarrollo local.