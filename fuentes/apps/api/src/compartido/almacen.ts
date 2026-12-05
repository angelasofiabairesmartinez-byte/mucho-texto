// Carpeta donde la API guarda los archivos de los libros digitales
// (audiolibros MP3 y textos). Por defecto es almacen/ en la raíz del repo
// (no se sube al repositorio); se cambia con ALMACEN_DIR en el .env.
import path from 'node:path';

export const ALMACEN = path.resolve(process.env.ALMACEN_DIR?.trim() || path.join(process.cwd(), '../../../almacen'));
