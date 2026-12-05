import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { prisma } from '../compartido/db.js';
import { completarRegistroCliente } from '../modulos/clientes/clientes.servicio.js';

async function main() {
  const authUserId = randomUUID();
  const correo = `prueba-google-${authUserId}@example.invalid`;
  const nombreGoogle = 'Prueba Integracion';
  const nombre = 'Prueba';
  const apellido = 'Integracion';
  const telefono = '99990000';

  await prisma.auth_user.create({
    data: {
      id: authUserId,
      name: nombreGoogle,
      email: correo,
      emailVerified: true,
    },
  });

  console.log('Identidad temporal creada.');

  try {
    const resultado = await completarRegistroCliente(
      authUserId,
      nombreGoogle,
      correo,
      { apellido, telefono },
    );

    const filas = await prisma.$queryRaw<
      {
        usuario_id: number;
        rol_id: number;
        cliente_id: number;
        tipo_cliente_id: number;
        estado: string;
        fecha_registro: Date;
        fecha_vencimiento: Date;
        nombre: string;
        apellido: string;
        correo: string;
        numero: string;
        tipo_telefono: string;
        usuario_vinculado: number | null;
        nombre_usuario: string;
      }[]
    >`
      SELECT
        u.id AS usuario_id,
        u.rol_id,
        c.id AS cliente_id,
        c.tipo_cliente_id,
        cr.estado,
        cr.fecha_registro,
        cr.fecha_vencimiento,
        p.nombre,
        p.apellido,
        p.correo,
        t.numero,
        t.tipo AS tipo_telefono,
        au.usuarioId AS usuario_vinculado,
        u.nombre_usuario
      FROM dbo.usuario u
      INNER JOIN dbo.persona p ON p.id = u.persona_id
      INNER JOIN dbo.cliente c ON c.persona_id = p.id
      INNER JOIN dbo.credencial cr ON cr.cliente_id = c.id
      INNER JOIN dbo.telefono t ON t.persona_id = p.id
      INNER JOIN dbo.auth_user au ON au.usuarioId = u.id
      WHERE au.id = ${authUserId};
    `;

    assert.equal(filas.length, 1, 'Debe existir un registro completo.');
    const fila = filas[0]!;

    assert.equal(fila.rol_id, 16, 'El rol interno debe ser Cliente.');
    assert.equal(fila.tipo_cliente_id, 12, 'El tipo debe ser Cliente ocasional.');
    assert.equal(fila.estado.trim(), 'ACTIVA', 'La credencial debe estar activa.');
    assert.equal(fila.nombre.trim(), nombre);
    assert.equal(fila.apellido.trim(), apellido);
    assert.equal(fila.correo.trim(), correo);
    assert.equal(fila.numero.trim(), telefono);
    assert.equal(fila.tipo_telefono.trim(), 'P');
    assert.equal(fila.usuario_vinculado, fila.usuario_id);
    assert.ok(
      fila.nombre_usuario.trim().startsWith('pruebagoogle'),
      'El nombre de usuario debe salir del correo.',
    );

    const diasVigencia = await prisma.$queryRaw<{ dias: number }[]>`
      SELECT DATEDIFF(DAY, ${fila.fecha_registro}, ${fila.fecha_vencimiento}) AS dias;
    `;

    assert.ok(
      diasVigencia[0]!.dias >= 365 && diasVigencia[0]!.dias <= 366,
      'La credencial debe tener vigencia de un año.',
    );

    assert.equal(resultado.usuario_id, fila.usuario_id);

    console.log('PRUEBA SUPERADA');
    console.table({
      usuario_id: fila.usuario_id,
      rol_id: fila.rol_id,
      cliente_id: fila.cliente_id,
      tipo_cliente_id: fila.tipo_cliente_id,
      credencial: fila.estado.trim(),
      vigencia_dias: diasVigencia[0]!.dias,
      cuenta_vinculada: fila.usuario_vinculado,
    });
  } finally {
    console.log('Limpiando registros temporales...');

    try {
      await prisma.$transaction(async (tx) => {
        const usuarios = await tx.$queryRaw<
          { usuario_id: number; persona_id: number; cliente_id: number }[]
        >`
          SELECT u.id AS usuario_id, p.id AS persona_id, c.id AS cliente_id
          FROM dbo.usuario u
          INNER JOIN dbo.persona p ON p.id = u.persona_id
          INNER JOIN dbo.auth_user au ON au.usuarioId = u.id
          LEFT JOIN dbo.cliente c ON c.persona_id = p.id
          WHERE au.id = ${authUserId};
        `;

        for (const registro of usuarios) {
          await tx.$executeRaw`
            UPDATE dbo.auth_user
            SET usuarioId = NULL
            WHERE id = ${authUserId};
          `;

          if (registro.cliente_id !== null) {
            await tx.$executeRaw`
              DELETE FROM dbo.credencial
              WHERE cliente_id = ${registro.cliente_id};
            `;
            await tx.$executeRaw`
              DELETE FROM dbo.cliente
              WHERE id = ${registro.cliente_id};
            `;
          }

          await tx.$executeRaw`
            DELETE FROM dbo.telefono
            WHERE persona_id = ${registro.persona_id};
          `;
          await tx.$executeRaw`
            DELETE FROM dbo.usuario
            WHERE id = ${registro.usuario_id};
          `;
          await tx.$executeRaw`
            DELETE FROM dbo.persona
            WHERE id = ${registro.persona_id};
          `;
        }

        await tx.auth_user.deleteMany({
          where: { id: authUserId },
        });
      });

      console.log('Limpieza completada.');
    } catch (error) {
      console.error(
        'No se pudo completar la limpieza. La transacción de limpieza fue revertida.',
        error,
      );
      console.error('Identidad temporal:', authUserId);
      console.error('Correo temporal:', correo);
    }
  }
}

main()
  .catch((error) => {
    console.error('PRUEBA FALLIDA:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
