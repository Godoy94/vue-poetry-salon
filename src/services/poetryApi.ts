import type { Poema } from "../types/poetry";

export const POETRY_BASE = "https://poetrydb.org";

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** PoetryDB responde 200 com { status: 404 } quando nada é encontrado. */
export function isNotFound(data: unknown): boolean {
  return !!data && typeof data === "object" && !Array.isArray(data) && "status" in data;
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Sem conexão com a PoetryDB. Verifique sua internet e tente novamente.");
  }
  if (response.status === 404) return { status: 404 };
  if (!response.ok) throw new ApiError(`Erro ${response.status} ao consultar a PoetryDB.`, response.status);
  try {
    return await response.json();
  } catch {
    throw new ApiError("A resposta da PoetryDB não é um JSON válido.");
  }
}

export async function fetchAutores(signal?: AbortSignal): Promise<string[]> {
  const data = await getJson(`${POETRY_BASE}/author`, signal);
  if (isNotFound(data)) return [];
  const authors = (data as { authors?: unknown }).authors;
  if (!Array.isArray(authors)) throw new ApiError("Formato inesperado na lista de autores.");
  return authors as string[];
}

function asPoemas(data: unknown): Poema[] {
  if (isNotFound(data)) return [];
  if (!Array.isArray(data)) throw new ApiError("Formato inesperado na lista de poemas.");
  return (data as Poema[]).filter((p) => p && typeof p.title === "string" && Array.isArray(p.lines));
}

export async function fetchPoemasDoAutor(autor: string, signal?: AbortSignal): Promise<Poema[]> {
  const poemas = asPoemas(
    await getJson(`${POETRY_BASE}/author/${encodeURIComponent(autor)}/title,lines,linecount`, signal),
  );
  // A PoetryDB omite o campo "author" quando os campos sao selecionados explicitamente.
  return poemas.map((p) => ({ ...p, author: p.author ?? autor }));
}

export async function fetchPoemasPorTitulo(titulo: string, signal?: AbortSignal): Promise<Poema[]> {
  return asPoemas(
    await getJson(`${POETRY_BASE}/title/${encodeURIComponent(titulo.trim())}/title,author,lines,linecount`, signal),
  );
}
