import type { APIRoute } from 'astro';
import { readFileSync, writeFileSync } from 'fs';
import path from 'path';

const projectRoot = process.cwd();

const DATA_FILE = 'collections-of-menu-labels.json';
const ROOT_KEY = 'menuLabels';

function getDataPath() {
  return path.join(projectRoot, 'src/data', DATA_FILE);
}

function readData() {
  const raw = readFileSync(getDataPath(), 'utf-8');
  return JSON.parse(raw)[ROOT_KEY] as Array<{ id: number; label: string }>;
}

function writeData(data: Array<{ id: number; label: string }>) {
  const raw = readFileSync(getDataPath(), 'utf-8');
  const parsed = JSON.parse(raw);
  parsed[ROOT_KEY] = data;
  writeFileSync(getDataPath(), JSON.stringify(parsed, null, 2), 'utf-8');
}

function syncFoodLabelName(oldLabel: string, newLabel: string) {
  const foodsPath = path.join(projectRoot, 'src/data/food-collection.json');
  const raw = readFileSync(foodsPath, 'utf-8');
  const parsed = JSON.parse(raw);
  let changed = false;
  for (const item of parsed.alimentos) {
    const idx = item.etiquetas.indexOf(oldLabel);
    if (idx !== -1) {
      item.etiquetas[idx] = newLabel;
      changed = true;
    }
  }
  if (changed) {
    writeFileSync(foodsPath, JSON.stringify(parsed, null, 2), 'utf-8');
  }
}

export const GET: APIRoute = async () => {
  try {
    const data = readData();
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al leer etiquetas' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { label } = body;
    if (!label || typeof label !== 'string' || !label.trim()) {
      return new Response(JSON.stringify({ error: 'La etiqueta es requerida' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const maxId = data.reduce((max, lbl) => Math.max(max, lbl.id), 0);
    data.push({ id: maxId + 1, label: label.trim() });
    writeData(data);
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al crear etiqueta' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { id, label } = body;
    if (id === undefined || !label || typeof label !== 'string' || !label.trim()) {
      return new Response(JSON.stringify({ error: 'Datos inválidos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const index = data.findIndex(lbl => lbl.id === id);
    if (index === -1) {
      return new Response(JSON.stringify({ error: 'Etiqueta no encontrada' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const oldLabel = data[index].label;
    data[index] = { ...data[index], label: label.trim() };
    writeData(data);
    if (oldLabel !== label.trim()) {
      syncFoodLabelName(oldLabel, label.trim());
    }
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al actualizar etiqueta' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const DELETE: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { id } = body;
    if (id === undefined) {
      return new Response(JSON.stringify({ error: 'ID requerido' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    let data = readData();
    data = data.filter(lbl => lbl.id !== id);
    writeData(data);
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al eliminar etiqueta' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
