/* ============================================================
   Procedimiento: dbo.sp_publicar_texto_digital
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Sube o reemplaza el texto (eBook) de un libro con sus
                capítulos (RF-20.2). Si el libro ya tenía texto, se
                reemplaza en el mismo recurso para conservar el progreso
                de los lectores; si alguno quedó más allá de la última
                página, se ajusta a la última.
   Parámetros: @libro_id, @ruta_archivo (archivo con las páginas),
               @total_paginas, @capitulos (JSON, ej.
               '[{"numero":1,"titulo":"Capítulo 1","posicion_inicio":1}]';
               posicion_inicio es la página donde empieza)
   Devuelve: recurso_digital_id, libro_id, total_paginas, capitulos
             (cantidad registrada), reemplazado (1 si ya tenía texto)
   Errores: 50001 El libro no existe, 50002 El total de páginas debe
            ser mayor que 0, 50003 El libro no tiene derechos digitales,
            50004 Los capítulos no tienen un formato válido, 50005 Un
            capítulo empieza fuera de las páginas del libro
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_publicar_texto_digital
    @libro_id INT,
    @ruta_archivo NVARCHAR(300),
    @total_paginas INT,
    @capitulos NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @recurso_id INT;
    DECLARE @reemplazado INT;
    DECLARE @permite SMALLINT;
    DECLARE @lista TABLE (numero SMALLINT, titulo NVARCHAR(150), posicion_inicio INT);

    -- 1. Validaciones (antes de escribir nada)
    SELECT @permite = l.permite_digital
    FROM dbo.libro l
    WHERE l.id = @libro_id;

    IF @permite IS NULL
        THROW 50001, N'El libro no existe.', 1;

    IF @total_paginas IS NULL OR @total_paginas <= 0
        THROW 50002, N'El total de páginas debe ser mayor que 0.', 1;

    IF @permite <> 1
        THROW 50003, N'El libro no tiene derechos digitales.', 1;

    IF @capitulos IS NOT NULL
    BEGIN
        IF ISJSON(@capitulos) = 0
            THROW 50004, N'Los capítulos no tienen un formato válido.', 1;

        INSERT INTO @lista (numero, titulo, posicion_inicio)
        SELECT j.numero, j.titulo, j.posicion_inicio
        FROM OPENJSON(@capitulos)
            WITH (numero SMALLINT, titulo NVARCHAR(150), posicion_inicio INT) j;

        IF EXISTS (SELECT 1 FROM @lista c WHERE c.numero IS NULL OR c.titulo IS NULL OR c.posicion_inicio IS NULL)
           OR EXISTS (SELECT c.numero FROM @lista c GROUP BY c.numero HAVING COUNT(*) > 1)
            THROW 50004, N'Los capítulos no tienen un formato válido.', 1;

        IF EXISTS (SELECT 1 FROM @lista c WHERE c.posicion_inicio < 1 OR c.posicion_inicio > @total_paginas)
            THROW 50005, N'Un capítulo empieza fuera de las páginas del libro.', 1;
    END

    SELECT @recurso_id = r.id
    FROM dbo.recursodigital r
    WHERE r.libro_id = @libro_id AND r.tipo = N'T';
    SET @reemplazado = CASE WHEN @recurso_id IS NULL THEN 0 ELSE 1 END;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @recurso_id IS NULL
            BEGIN
                INSERT INTO dbo.recursodigital (libro_id, tipo, ruta_archivo, total_paginas, duracion_segundos, generado_ia, voz_narracion)
                VALUES (@libro_id, N'T', @ruta_archivo, @total_paginas, NULL, 0, NULL);
                SET @recurso_id = SCOPE_IDENTITY();
            END
            ELSE
            BEGIN
                UPDATE dbo.recursodigital
                SET ruta_archivo = @ruta_archivo,
                    total_paginas = @total_paginas,
                    fecha_publicacion = GETDATE(),
                    estado = 1
                WHERE id = @recurso_id;

                DELETE FROM dbo.capitulorecurso WHERE recurso_digital_id = @recurso_id;

                -- Lectores que quedaron más allá de la nueva última página
                UPDATE dbo.progresolectura
                SET posicion_actual = @total_paginas,
                    porcentaje = 100
                WHERE recurso_digital_id = @recurso_id
                  AND posicion_actual > @total_paginas;

                UPDATE dbo.progresolectura
                SET porcentaje = dbo.fn_calcular_porcentaje_progreso(@recurso_id, posicion_actual)
                WHERE recurso_digital_id = @recurso_id;
            END

            INSERT INTO dbo.capitulorecurso (recurso_digital_id, numero, titulo, posicion_inicio)
            SELECT @recurso_id, c.numero, c.titulo, c.posicion_inicio
            FROM @lista c;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @recurso_id AS recurso_digital_id,
               @libro_id AS libro_id,
               @total_paginas AS total_paginas,
               (SELECT COUNT(*) FROM @lista) AS capitulos,
               @reemplazado AS reemplazado;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
