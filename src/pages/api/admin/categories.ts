import type { APIRoute } from 'astro';
import { readFileSync, writeFileSync } from 'fs';
import path from 'path';

const projectRoot = process.cwd();

const DATA_FILE = 'collection-of-menu-categories.json';
const ROOT_KEY = 'menuCategories';

function getDataPath() {
  return path.join(projectRoot, 'src/data', DATA_FILE);
}

function readData() {
  const raw = readFileSync(getDataPath(), 'utf-8');
  return JSON.parse(raw)[ROOT_KEY] as Array<{ id: number; name: string }>;
}

function writeData(data: Array<{ id: number; name: string }>) {
  const raw = readFileSync(getDataPath(), 'utf-8');
  const parsed = JSON.parse(raw);
  parsed[ROOT_KEY] = data;
  writeFileSync(getDataPath(), JSON.stringify(parsed, null, 2), 'utf-8');
}

function syncFoodCategoryName(oldName: string, newName: string) {
  const foodsPath = path.join(projectRoot, 'src/data/food-collection.json');
  const raw = readFileSync(foodsPath, 'utf-8');
  const parsed = JSON.parse(raw);
  let changed = false;
  for (const item of parsed.alimentos) {
    if (item.categoria === oldName) {
      item.categoria = newName;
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
    return new Response(JSON.stringify({ error: 'Error al leer categorías' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { name } = body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return new Response(JSON.stringify({ error: 'El nombre es requerido' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const maxId = data.reduce((max, cat) => Math.max(max, cat.id), 0);
    data.push({ id: maxId + 1, name: name.trim() });
    writeData(data);
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al crear categoría' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { id, name } = body;
    if (id === undefined || !name || typeof name !== 'string' || !name.trim()) {
      return new Response(JSON.stringify({ error: 'Datos inválidos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const index = data.findIndex(cat => cat.id === id);
    if (index === -1) {
      return new Response(JSON.stringify({ error: 'Categoría no encontrada' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const oldName = data[index].name;
    data[index] = { ...data[index], name: name.trim() };
    writeData(data);
    if (oldName !== name.trim()) {
      syncFoodCategoryName(oldName, name.trim());
    }
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al actualizar categoría' }), {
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
    data = data.filter(cat => cat.id !== id);
    writeData(data);
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al eliminar categoría' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
