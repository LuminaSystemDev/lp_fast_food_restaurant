import type { APIRoute } from 'astro';
import { readFileSync, writeFileSync } from 'fs';
import path from 'path';

const projectRoot = process.cwd();
const DATA_FILE = 'location.json';
const ROOT_KEY = 'ubicacion';

function getDataPath() {
  return path.join(projectRoot, 'src/data', DATA_FILE);
}

function readData() {
  const raw = readFileSync(getDataPath(), 'utf-8');
  return JSON.parse(raw)[ROOT_KEY] as Array<{ id: number; name: string; address: string }>;
}

function writeData(data: Array<{ id: number; name: string; address: string }>) {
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
    return new Response(JSON.stringify({ error: 'Error al leer ubicación' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { ubicacion } = body as { ubicacion: Array<{ id: number; address: string }> };
    if (!Array.isArray(ubicacion)) {
      return new Response(JSON.stringify({ error: 'Datos inválidos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const updated = data.map(location => {
      const update = ubicacion.find((u: { id: number; address: string }) => u.id === location.id);
      return {
        id: location.id,
        name: location.name,
        address: update ? String(update.address) : location.address
      };
    });
    writeData(updated);
    return new Response(JSON.stringify({ [ROOT_KEY]: updated }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al actualizar ubicación' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};