# Despliegue en Azure

Mucho Texto corre en una máquina virtual de Azure for Students con Docker. Todo vive en el mismo servidor: SQL Server, la API, la web, la voz Kokoro y SearXNG.

- **Dirección:** https://muchotexto.chilecentral.cloudapp.azure.com
- **Servidor:** Ubuntu 24.04, Standard_B2as_v2 (2 vCPU, 8 GB), disco de 64 GB, región Chile Central
- **Usuario SSH:** `muchotexto`

| Contenedor | Qué hace | Puerto |
| --- | --- | --- |
| `web` | Caddy: sirve las pantallas y saca el certificado https solo | 80 y 443 (públicos) |
| `api` | Express + Prisma | 3000 (interno) |
| `db` | SQL Server 2025 | 1433 (solo desde el servidor) |
| `voz` | Kokoro, voz de los audiolibros | 8880 (interno) |
| `buscador` | SearXNG, "En la web" | 8080 (interno) |

Caddy manda a la API todo lo que empieza con `/api`; lo demás son las pantallas de React. Por eso la web y la API comparten la misma dirección, igual que en la compu con el proxy de Vite.

## Primera vez

Conectarse desde PowerShell:

```
ssh muchotexto@muchotexto.chilecentral.cloudapp.azure.com
```

Instalar Docker:

```
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker muchotexto
exit
```

Volver a entrar, bajar el proyecto y llenar el `.env`:

```
git clone https://github.com/angelasofiabairesmartinez-byte/mucho-texto.git
cd mucho-texto/despliegue
cp .env.example .env
nano .env
```

En `nano` se guarda con **Ctrl+O** y Enter, y se sale con **Ctrl+X**. `BETTER_AUTH_SECRET` se genera con `openssl rand -base64 32`.

Levantar la base, crearla con los scripts del repositorio y luego levantar todo:

```
docker compose up -d db
docker compose --profile init run --rm db-init
docker compose up -d --build
```

Crear los usuarios de prueba y los libros digitales de ejemplo (los audiolibros tardan porque Kokoro los narra en el servidor):

```
docker compose exec api node dist/scripts/sembrar-usuarios.js
docker compose exec api node dist/scripts/cargar-biblioteca-ejemplo.js
```

## Google

En Google Cloud Console → APIs y servicios → Credenciales → el cliente OAuth del proyecto, agregar:

- **Orígenes autorizados de JavaScript:** `https://muchotexto.chilecentral.cloudapp.azure.com`
- **URI de redireccionamiento autorizados:** `https://muchotexto.chilecentral.cloudapp.azure.com/api/auth/callback/google`

Las direcciones de `localhost` se dejan, para que siga funcionando en la compu.

## Actualizar después de un cambio

```
cd ~/mucho-texto
git pull
cd despliegue
docker compose up -d --build
```

Esto no toca la base de datos. `db-init` solo se corre a mano porque borra la base y la vuelve a crear.

## Revisar y arreglar

| Para | Comando, desde `~/mucho-texto/despliegue` |
| --- | --- |
| Ver qué contenedores corren | `docker compose ps` |
| Ver los mensajes de la API | `docker compose logs -f api` (salir con Ctrl+C) |
| Reiniciar la API | `docker compose restart api` |
| Saber si la API ve la base | abrir `https://muchotexto.chilecentral.cloudapp.azure.com/api/salud` |

Para ver la base en SSMS desde la compu, primero se abre un túnel en PowerShell y se deja abierto:

```
ssh -L 14330:localhost:1433 muchotexto@muchotexto.chilecentral.cloudapp.azure.com
```

En SSMS el servidor es `localhost,14330`, con el usuario `sa` y la contraseña de `MSSQL_SA_PASSWORD` del `.env` del servidor.

## Costo

La máquina cuesta unos 0.105 dólares por hora mientras está encendida y se paga con el crédito de Azure for Students. Para ahorrar, se puede **Detener** desde el portal de Azure cuando no se use y **Iniciar** antes de presentar; la dirección y los datos se mantienen. Al iniciar, los contenedores arrancan solos.
