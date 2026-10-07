import type { APIRoute } from 'astro';
import { readFileSync, writeFileSync } from 'fs';
import path from 'path';

const projectRoot = process.cwd();

const DATA_FILE = 'food-collection.json';
const ROOT_KEY = 'alimentos';

function getDataPath() {
  return path.join(projectRoot, 'src/data', DATA_FILE);
}

function readData() {
  const raw = readFileSync(getDataPath(), 'utf-8');
  return JSON.parse(raw)[ROOT_KEY] as Array<{
    nombre: string;
    categoria: string;
    precio: string;
    descripcion: string;
    imagen: string;
    etiquetas: string[];
  }>;
}

function writeData(data: Array<{
  nombre: string;
  categoria: string;
  precio: string;
  descripcion: string;
  imagen: string;
  etiquetas: string[];
}>) {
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
    return new Response(JSON.stringify({ error: 'Error al leer comidas' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { nombre, categoria, precio, descripcion, imagen, etiquetas, disponibilidad } = body;
    if (!nombre || !categoria || precio === undefined || !descripcion || !imagen) {
      return new Response(JSON.stringify({ error: 'Todos los campos son requeridos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const exists = data.some(item => item.nombre === nombre);
    if (exists) {
      return new Response(JSON.stringify({ error: 'Ya existe una comida con ese nombre' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    data.push({
      nombre: String(nombre),
      categoria: String(categoria),
      precio: String(precio),
      descripcion: String(descripcion),
      imagen: String(imagen),
      etiquetas: Array.isArray(etiquetas) ? etiquetas : [],
      disponibilidad: disponibilidad === 'Agotado' ? 'Agotado' : 'Disponible'
    });
    writeData(data);
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al crear comida' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { nombre, categoria, precio, descripcion, imagen, etiquetas, disponibilidad } = body;
    if (!nombre || !categoria || precio === undefined || !descripcion || !imagen) {
      return new Response(JSON.stringify({ error: 'Todos los campos son requeridos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const index = data.findIndex(item => item.nombre === nombre);
    if (index === -1) {
      return new Response(JSON.stringify({ error: 'Comida no encontrada' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    data[index] = {
      nombre: String(nombre),
      categoria: String(categoria),
      precio: String(precio),
      descripcion: String(descripcion),
      imagen: String(imagen),
      etiquetas: Array.isArray(etiquetas) ? etiquetas : [],
      disponibilidad: disponibilidad === 'Agotado' ? 'Agotado' : 'Disponible'
    };
    writeData(data);
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al actualizar comida' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const DELETE: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { nombre } = body;
    if (!nombre) {
      return new Response(JSON.stringify({ error: 'Nombre requerido' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    let data = readData();
    data = data.filter(item => item.nombre !== String(nombre));
    writeData(data);
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al eliminar comida' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
