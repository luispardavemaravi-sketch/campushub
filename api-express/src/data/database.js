import { readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DATA_PATH = process.env.SPORTHUB_DB_PATH || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../db.json');
let writeQueue = Promise.resolve();

export async function leerDatos() {
  const contenido = await readFile(DATA_PATH, 'utf8');
  return JSON.parse(contenido);
}

// Se serializan las escrituras y se reemplaza el archivo al terminar de escribir.
export function guardarDatos(datos) {
  writeQueue = writeQueue.then(async () => {
    const temporal = `${DATA_PATH}.tmp`;
    await writeFile(temporal, `${JSON.stringify(datos, null, 2)}\n`, 'utf8');
    await rename(temporal, DATA_PATH);
  });
  return writeQueue;
}
