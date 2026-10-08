import type { APIRoute } from 'astro';
import { readFileSync, writeFileSync } from 'fs';
import path from 'path';

const projectRoot = process.cwd();
const DATA_FILE = 'contact-social-networks.json';
const ROOT_KEY = 'social_networks';

function getDataPath() {
  return path.join(projectRoot, 'src/data', DATA_FILE);
}

function readData() {
  const raw = readFileSync(getDataPath(), 'utf-8');
  return JSON.parse(raw)[ROOT_KEY] as Array<{ id: number; name: string; url: string }>;
}

function writeData(data: Array<{ id: number; name: string; url: string }>) {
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
    return new Response(JSON.stringify({ error: 'Error al leer redes sociales' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { social_networks } = body as { social_networks: Array<{ id: number; url: string }> };
    if (!Array.isArray(social_networks)) {
      return new Response(JSON.stringify({ error: 'Datos inválidos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const updated = data.map(network => {
      const update = social_networks.find((u: { id: number; url: string }) => u.id === network.id);
      return {
        id: network.id,
        name: network.name,
        url: update ? String(update.url) : network.url
      };
    });
    writeData(updated);
    return new Response(JSON.stringify({ [ROOT_KEY]: updated }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al actualizar redes sociales' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
