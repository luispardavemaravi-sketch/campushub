import bcrypt from 'bcryptjs';
import { readFile, writeFile } from 'node:fs/promises';

const dbPath = new URL('../db.json', import.meta.url);
const datos = JSON.parse(await readFile(dbPath, 'utf8'));
for (const usuario of datos.usuarios) {
  if (!/^\$2[aby]\$/.test(usuario.password)) {
    usuario.password = await bcrypt.hash(usuario.password, 10);
  }
}
await writeFile(dbPath, `${JSON.stringify(datos, null, 2)}\n`, 'utf8');
console.log('Contraseñas de api-express/db.json guardadas como hashes bcrypt.');
