import { afterEach, describe, expect, it, vi } from "vitest";
import { autores, jsonResponse, mockPoetryFetch, poemasPoe } from "../test/fixtures";
import { ApiError, fetchAutores, fetchPoemasDoAutor, fetchPoemasPorTitulo, isNotFound } from "./poetryApi";

afterEach(() => vi.unstubAllGlobals());

describe("services/poetryApi", () => {
  it("lista autores", async () => {
    vi.stubGlobal("fetch", mockPoetryFetch());
    expect(await fetchAutores()).toEqual(autores);
  });

  it("busca poemas de um autor com campos selecionados", async () => {
    const fetchMock = mockPoetryFetch();
    vi.stubGlobal("fetch", fetchMock);
    expect(await fetchPoemasDoAutor("Edgar Allan Poe")).toEqual(poemasPoe);
    expect(String(fetchMock.mock.calls[0][0])).toBe(
      "https://poetrydb.org/author/Edgar%20Allan%20Poe/title,lines,linecount",
    );
  });

  it("busca por título e retorna vazio quando a PoetryDB responde 404", async () => {
    vi.stubGlobal("fetch", mockPoetryFetch());
    expect(await fetchPoemasPorTitulo("raven")).toHaveLength(2);
    expect(await fetchPoemasPorTitulo("inexistente")).toEqual([]);
    expect(isNotFound({ status: 404 })).toBe(true);
    expect(isNotFound([])).toBe(false);
  });

  it("lança erro em falha HTTP", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 502)));
    await expect(fetchAutores()).rejects.toThrow("Erro 502");
  });

  it("lança erro amigável em falha de rede e formato inesperado", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(fetchAutores()).rejects.toBeInstanceOf(ApiError);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ foo: 1 })));
    await expect(fetchAutores()).rejects.toThrow("Formato inesperado");
    await expect(fetchPoemasDoAutor("X")).rejects.toThrow("Formato inesperado");
  });
});

describe("services/poetryApi — autor omitido", () => {
  it("preenche o autor quando a PoetryDB não devolve o campo", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse([{ title: "Annabel Lee", lines: ["It was many and many a year ago,"], linecount: "1" }])),
    );
    const poemas = await fetchPoemasDoAutor("Edgar Allan Poe");
    expect(poemas[0].author).toBe("Edgar Allan Poe");
  });
});
