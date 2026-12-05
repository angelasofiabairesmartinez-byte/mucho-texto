CREATE OR ALTER VIEW dbo.vw_bitacora
AS
SELECT
    a.id                                    AS auditoria_id,
    a.fecha_hora,
    a.usuario_id,
    u.nombre_usuario,
    CONCAT_WS(' ', pe.nombre, pe.apellido)  AS usuario,
    r.nombre                                AS rol,
    a.accion,
    a.tabla_afectada,
    a.registro_id,
    a.detalle
FROM dbo.auditoria a
LEFT JOIN dbo.usuario u  ON u.id = a.usuario_id
LEFT JOIN dbo.persona pe ON pe.id = u.persona_id
LEFT JOIN dbo.rol r      ON r.id = u.rol_id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Bitácora de auditoría con el nombre y el rol de quien hizo cada acción.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_bitacora';
GO
