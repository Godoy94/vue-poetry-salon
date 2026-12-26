import { describe, expect, it } from "vitest";
import { autores, poemasPoe } from "../test/fixtures";
import {
  contarEstrofes,
  contarPalavras,
  contarVersos,
  filtrarAutores,
  filtrarPoemas,
  inicial,
  ordenarPoemas,
  poemaId,
  removerDaAntologia,
  salvarNaAntologia,
  salvoParaPoema,
  tempoLeituraMin,
  totalVersosAntologia,
  versoHtml,
} from "./poetry";

describe("utils/poetry", () => {
  it("conta versos ignorando linhas em branco", () => {
    expect(contarVersos(poemasPoe[0].lines)).toBe(6);
    expect(contarVersos([])).toBe(0);
  });

  it("conta estrofes separadas por linhas em branco", () => {
    expect(contarEstrofes(poemasPoe[0].lines)).toBe(3);
    expect(contarEstrofes(["a", "b"])).toBe(1);
    expect(contarEstrofes([])).toBe(0);
  });

  it("conta palavras e estima tempo de leitura", () => {
    expect(contarPalavras(["Take this kiss", "", "upon the brow!"])).toBe(6);
    expect(tempoLeituraMin(["uma linha"])).toBe(1);
    expect(tempoLeituraMin([Array.from({ length: 450 }, () => "p").join(" ")])).toBe(3);
  });

  it("filtra autores ignorando acentos e caixa", () => {
    expect(filtrarAutores(autores, "william")).toEqual(["William Shakespeare", "William Blake"]);
    expect(filtrarAutores(autores, "PÓE")).toEqual(["Edgar Allan Poe"]);
    expect(filtrarAutores(autores, "")).toHaveLength(4);
  });

  it("filtra poemas por título ou verso", () => {
    expect(filtrarPoemas(poemasPoe, "annabel").map((p) => p.title)).toEqual(["Annabel Lee"]);
    expect(filtrarPoemas(poemasPoe, "december").map((p) => p.title)).toEqual(["The Raven"]);
    expect(filtrarPoemas(poemasPoe, "zzz")).toEqual([]);
  });

  it("ordena poemas por título e tamanho", () => {
    expect(ordenarPoemas(poemasPoe, "titulo").map((p) => p.title)).toEqual([
      "A Dream Within a Dream", "Annabel Lee", "The Raven",
    ]);
    expect(ordenarPoemas(poemasPoe, "curtos")[0].title).toBe("A Dream Within a Dream");
    expect(ordenarPoemas(poemasPoe, "longos")[0].title).toBe("The Raven");
  });

  it("gera id estável e inicial do autor", () => {
    expect(poemaId("Edgar Allan Poe", "The Raven")).toBe("edgar allan poe::the raven");
    expect(inicial("emily")).toBe("E");
    expect(inicial("")).toBe("?");
  });

  it("salva, evita duplicatas e remove da antologia", () => {
    let lista = salvarNaAntologia([], poemasPoe[0], new Date("2026-12-26T12:00:00Z"));
    lista = salvarNaAntologia(lista, poemasPoe[0]);
    expect(lista).toHaveLength(1);
    expect(lista[0].versos).toBe(6);
    lista = salvarNaAntologia(lista, poemasPoe[1]);
    expect(lista.map((p) => p.title)).toEqual(["Annabel Lee", "The Raven"]);
    expect(totalVersosAntologia(lista)).toBe(10);
    expect(salvoParaPoema(lista[0]).author).toBe("Edgar Allan Poe");
    lista = removerDaAntologia(lista, lista[0].id);
    expect(lista.map((p) => p.title)).toEqual(["The Raven"]);
  });

  it("preserva indentação dos versos", () => {
    expect(versoHtml("   Only this")).toBe("\u00a0\u00a0\u00a0Only this");
  });
});
