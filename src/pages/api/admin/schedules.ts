import type { APIRoute } from 'astro';
import { readFileSync, writeFileSync } from 'fs';
import path from 'path';

const projectRoot = process.cwd();
const DATA_FILE = 'schedules.json';
const ROOT_KEY = 'days';

function getDataPath() {
  return path.join(projectRoot, 'src/data', DATA_FILE);
}

function readData() {
  const raw = readFileSync(getDataPath(), 'utf-8');
  return JSON.parse(raw)[ROOT_KEY] as Array<{ day: string; open: string; close: string; open_period: string; close_period: string }>;
}

function writeData(data: Array<{ day: string; open: string; close: string; open_period: string; close_period: string }>) {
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
    return new Response(JSON.stringify({ error: 'Error al leer horarios' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { days } = body as { days: Array<{ day: string; open: string; close: string; open_period: string; close_period: string }> };
    if (!Array.isArray(days)) {
      return new Response(JSON.stringify({ error: 'Datos inválidos' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = readData();
    const updated = data.map(dayData => {
      const update = days.find((d: { day: string; open: string; close: string; open_period: string; close_period: string }) => d.day === dayData.day);
      return {
        day: dayData.day,
        open: update ? String(update.open) : dayData.open,
        close: update ? String(update.close) : dayData.close,
        open_period: update ? String(update.open_period) : dayData.open_period,
        close_period: update ? String(update.close_period) : dayData.close_period
      };
    });
    writeData(updated);
    return new Response(JSON.stringify({ [ROOT_KEY]: updated }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al actualizar horarios' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
