import type { APIRoute } from 'astro';
import { readFileSync, writeFileSync } from 'fs';
import path from 'path';

const projectRoot = process.cwd();

const DATA_FILE = 'promotions.json';
const ROOT_KEY = 'promociones';

function getDataPath() {
  return path.join(projectRoot, 'src/data', DATA_FILE);
}

function parsePrice(value: string): number {
  return parseFloat(value.replace(/[^0-9.]/g, ''));
}

function formatPrice(value: number): string {
  return `${value.toFixed(2)}$`;
}

function calculatePromotion(originalPrice: string, discountAmount: string): { nuevoPrecio: string; descuento: string } {
  const original = parsePrice(originalPrice);
  const discount = parsePrice(discountAmount);
  const nuevoPrecio = Math.max(0, original - discount);
  const descuento = original > 0 ? `${Math.round((discount / original) * 100)}%` : '0%';
  return {
    nuevoPrecio: formatPrice(nuevoPrecio),
    descuento
  };
}

function readData() {
  const raw = readFileSync(getDataPath(), 'utf-8');
  return JSON.parse(raw)[ROOT_KEY] as Array<{
    id: number;
    titulo: string;
    descripcion: string;
    precioOriginal: string;
    precioDescuento: string;
    descuento: string;
    nuevoPrecio: string;
    imagen: string;
  }>;
}

function writeData(data: Array<{
  id: number;
  titulo: string;
  descripcion: string;
  precioOriginal: string;
  precioDescuento: string;
  descuento: string;
  nuevoPrecio: string;
  imagen: string;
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
    return new Response(JSON.stringify({ error: 'Error al leer promociones' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { titulo, descripcion, precioOriginal, precioDescuento, imagen } = body;
    if (!titulo || !descripcion || !precioOriginal || precioDescuento === undefined || !imagen) {
      return new Response(JSON.stringify({ error: 'Todos los campos son requeridos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const maxId = data.reduce((max, promo) => Math.max(max, promo.id), 0);
    const { nuevoPrecio, descuento } = calculatePromotion(String(precioOriginal), String(precioDescuento));
    data.push({
      id: maxId + 1,
      titulo: String(titulo),
      descripcion: String(descripcion),
      precioOriginal: formatPrice(parsePrice(String(precioOriginal))),
      precioDescuento: formatPrice(parsePrice(String(precioDescuento))),
      descuento,
      nuevoPrecio,
      imagen: String(imagen)
    });
    writeData(data);
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al crear promoción' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { id, titulo, descripcion, precioOriginal, precioDescuento, imagen } = body;
    if (id === undefined || !titulo || !descripcion || !precioOriginal || precioDescuento === undefined || !imagen) {
      return new Response(JSON.stringify({ error: 'Datos inválidos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const index = data.findIndex(promo => promo.id === id);
    if (index === -1) {
      return new Response(JSON.stringify({ error: 'Promoción no encontrada' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const { nuevoPrecio, descuento } = calculatePromotion(String(precioOriginal), String(precioDescuento));
    data[index] = {
      id: Number(id),
      titulo: String(titulo),
      descripcion: String(descripcion),
      precioOriginal: formatPrice(parsePrice(String(precioOriginal))),
      precioDescuento: formatPrice(parsePrice(String(precioDescuento))),
      descuento,
      nuevoPrecio,
      imagen: String(imagen)
    };
    writeData(data);
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al actualizar promoción' }), {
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
    data = data.filter(promo => promo.id !== id);
    writeData(data);
    return new Response(JSON.stringify({ [ROOT_KEY]: data }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al eliminar promoción' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
