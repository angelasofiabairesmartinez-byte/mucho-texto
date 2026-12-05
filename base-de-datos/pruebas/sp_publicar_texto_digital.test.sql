/* ============================================================
   Prueba: dbo.sp_publicar_texto_digital
   Caso 1: publica el texto de un libro con derechos digitales que ya
           tenía texto: lo reemplaza en el mismo recurso con sus capítulos
           (dentro de una transacción que se revierte).
   Caso 2: un capítulo fuera de las páginas lanza 50005.
   Caso 3: libro que no existe (50001).
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @r TABLE (recurso_digital_id INT, libro_id INT, total_paginas INT, capitulos INT, reemplazado INT);
DECLARE @num INT;
DECLARE @libro_id INT, @recurso_id INT;

BEGIN TRANSACTION;
    SELECT TOP (1) @libro_id = rd.libro_id, @recurso_id = rd.id
    FROM dbo.recursodigital rd
      INNER JOIN dbo.libro l ON l.id = rd.libro_id
    WHERE rd.tipo = N'T' AND l.permite_digital = 1
    ORDER BY rd.id;

    IF @libro_id IS NULL
        THROW 51087, N'PRUEBA FALLIDA: no hay un libro con texto para probar.', 1;

    INSERT INTO @r
    EXEC dbo.sp_publicar_texto_digital @libro_id = @libro_id, @ruta_archivo = N'textos/prueba.json', @total_paginas = 12,
         @capitulos = N'[{"numero":1,"titulo":"Capítulo 1","posicion_inicio":1},{"numero":2,"titulo":"Capítulo 2","posicion_inicio":7}]';

    IF NOT EXISTS (SELECT 1 FROM @r WHERE recurso_digital_id = @recurso_id AND total_paginas = 12 AND capitulos = 2 AND reemplazado = 1)
        THROW 51088, N'PRUEBA FALLIDA: no reemplazó el texto en el mismo recurso.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.recursodigital rd
                   WHERE rd.id = @recurso_id AND rd.estado = 1 AND rd.total_paginas = 12 AND rd.ruta_archivo = N'textos/prueba.json')
       OR (SELECT COUNT(*) FROM dbo.capitulorecurso c WHERE c.recurso_digital_id = @recurso_id) <> 2
        THROW 51089, N'PRUEBA FALLIDA: el recurso o sus capítulos no quedaron bien.', 1;

    IF EXISTS (SELECT 1 FROM dbo.progresolectura p WHERE p.recurso_digital_id = @recurso_id AND p.posicion_actual > 12)
        THROW 51090, N'PRUEBA FALLIDA: quedaron lectores más allá de la última página.', 1;

    -- Caso 2: capítulo fuera de las páginas (50005)
    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_publicar_texto_digital @libro_id = @libro_id, @ruta_archivo = N'textos/prueba.json', @total_paginas = 5,
             @capitulos = N'[{"numero":1,"titulo":"Capítulo 1","posicion_inicio":9}]';
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50005
        THROW 51091, N'PRUEBA FALLIDA: debía lanzar 50005 con un capítulo fuera de las páginas.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

-- Caso 3: libro que no existe (50001)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_publicar_texto_digital @libro_id = -1, @ruta_archivo = N'x', @total_paginas = 1;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50001
    THROW 51092, N'PRUEBA FALLIDA: debía lanzar 50001 con un libro inexistente.', 1;

PRINT N'OK sp_publicar_texto_digital';
