import type { APIRoute } from 'astro';
import { readFileSync, writeFileSync } from 'fs';
import path from 'path';

const projectRoot = process.cwd();
const DATA_FILE = 'contact-social-networks.json';
const ROOT_KEY = 'contact';

function getDataPath() {
  return path.join(projectRoot, 'src/data', DATA_FILE);
}

function readData() {
  const raw = readFileSync(getDataPath(), 'utf-8');
  return JSON.parse(raw)[ROOT_KEY] as Array<{ id: number; name: string; number: string }>;
}

function writeData(data: Array<{ id: number; name: string; number: string }>) {
  const raw = readFileSync(getDataPath(), 'utf-8');
  const parsed = JSON.parse(raw);
  parsed[ROOT_KEY] = data;
  writeFileSync(getDataPath(), JSON.stringify(parsed, null, 2), 'utf-8');
}

export const GET: APIRoute = async () => {
  try {
    const data = readData();
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al leer contacto' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { contact } = body as { contact: Array<{ id: number; number: string }> };
    if (!Array.isArray(contact)) {
      return new Response(JSON.stringify({ error: 'Datos inválidos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const updated = data.map(item => {
      const update = contact.find((u: { id: number; number: string }) => u.id === item.id);
      return {
        id: item.id,
        name: item.name,
        number: update ? String(update.number) : item.number
      };
    });
    writeData(updated);
    return new Response(JSON.stringify({ [ROOT_KEY]: updated }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al actualizar contacto' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
