
import { auth } from '../compartido/auth.js';
import { prisma } from '../compartido/db.js';

// Usuarios de prueba definidos en los scripts DML del proyecto.
const IDS = [10, 8, 5, 27, 11, 9, 31];

async function main() {
  const password = process.env.CLAVE_USUARIOS_PRUEBA;

  if (process.env.CONFIRMAR_SEMILLA_USUARIOS !== 'SI') {
    throw new Error(
      'Operación cancelada. Configura CONFIRMAR_SEMILLA_USUARIOS=SI para continuar.',
    );
  }

  if (!password || password.length < 8) {
    throw new Error(
      'Define CLAVE_USUARIOS_PRUEBA con una contraseña de al menos 8 caracteres.',
    );
  }

  for (const id of IDS) {
    const usuario = await prisma.usuario.findUnique({
      where: { id },
      include: { persona: true, rol: true },
    });

    if (!usuario?.persona.correo) {
      console.log(`OMITIDO: usuario ${id} sin correo.`);
      continue;
    }

    const email = usuario.persona.correo;

    const existente = await prisma.auth_user.findUnique({
      where: { email },
    });

    if (existente) {
      if (existente.usuarioId !== null && existente.usuarioId !== id) {
        throw new Error(
          `Conflicto: ${email} ya está vinculado al usuario ${existente.usuarioId}.`,
        );
      }

      if (existente.usuarioId === null) {
        await prisma.auth_user.update({
          where: { id: existente.id },
          data: { usuarioId: id },
        });
      }

      console.log(`YA EXISTE: ${usuario.nombre_usuario} (${usuario.rol.nombre})`);
      continue;
    }

    const resultado = await auth.api.signUpEmail({
      body: {
        name: usuario.persona.nombre,
        email,
        password,
      },
    });

    await prisma.auth_user.update({
      where: { id: resultado.user.id },
      data: { usuarioId: id },
    });

    console.log(`CREADO: ${usuario.nombre_usuario} (${usuario.rol.nombre})`);
  }
}

main()
  .catch((error) => {
    console.error('Error al crear usuarios de prueba:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
