CREATE OR ALTER VIEW dbo.vw_usuarios
AS
SELECT
    u.id                                    AS usuario_id,
    u.nombre_usuario,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS nombre_completo,
    pe.correo,
    u.rol_id,
    r.nombre                                AS rol,
    CASE WHEN em.id IS NOT NULL THEN N'EMPLEADO'
         WHEN cl.id IS NOT NULL THEN N'CLIENTE'
         ELSE N'OTRO' END                   AS tipo,
    em.id                                   AS empleado_id,
    em.codigo_empleado,
    ca.nombre                               AS cargo,
    su.nombre                               AS sucursal,
    cl.id                                   AS cliente_id,
    u.estado,
    u.fecha_creacion,
    ac.ultimo_acceso,
    CASE WHEN au.id IS NULL THEN 0 ELSE 1 END AS tiene_acceso
FROM dbo.usuario u
INNER JOIN dbo.persona pe   ON pe.id = u.persona_id
INNER JOIN dbo.rol r        ON r.id = u.rol_id
LEFT JOIN dbo.empleado em   ON em.persona_id = pe.id
LEFT JOIN dbo.cargo ca      ON ca.id = em.cargo_id
LEFT JOIN dbo.sucursal su   ON su.id = em.sucursal_id
LEFT JOIN dbo.cliente cl    ON cl.persona_id = pe.id
LEFT JOIN dbo.auth_user au  ON au.usuarioId = u.id
LEFT JOIN (
    SELECT a.usuario_id, MAX(a.fecha_hora) AS ultimo_acceso
    FROM dbo.auditoria a
    WHERE a.accion = N'LOGIN'
    GROUP BY a.usuario_id
) ac ON ac.usuario_id = u.id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Usuarios con su persona, rol, tipo (empleado o cliente), cargo, sucursal, estado y último inicio de sesión.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_usuarios';
GO
