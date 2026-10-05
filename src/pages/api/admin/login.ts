import type { APIRoute } from 'astro';
import path from 'path';
import { fileURLToPath } from 'url';
import { readFileSync, writeFileSync } from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '../../../../../');

function getDataPath(filename: string) {
  return path.join(projectRoot, 'src/data', filename);
}

function readData<T>(filename: string, rootKey: string): T {
  const filePath = getDataPath(filename);
  const raw = readFileSync(filePath, 'utf-8');
  return JSON.parse(raw)[rootKey] as T;
}

function writeData<T>(filename: string, rootKey: string, data: T) {
  const filePath = getDataPath(filename);
  const raw = readFileSync(filePath, 'utf-8');
  const parsed = JSON.parse(raw);
  parsed[rootKey] = data;
  writeFileSync(filePath, JSON.stringify(parsed, null, 2), 'utf-8');
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { password } = body;

    const adminPassword = import.meta.env.ADMIN_PASSWORD;

    if (password !== adminPassword) {
      return new Response(JSON.stringify({ error: 'Contraseña incorrecta' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': 'admin_auth=authenticated; HttpOnly; Path=/; Max-Age=604800; SameSite=Strict'
      }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error en el servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
