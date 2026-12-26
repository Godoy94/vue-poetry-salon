import type { Ordenacao, Poema, PoemaSalvo } from "../types/poetry";

export function normalizar(texto: string | undefined | null): string {
  return (texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function poemaId(author: string, title: string): string {
  return `${normalizar(author)}::${normalizar(title)}`;
}

/** Conta apenas versos com texto (linhas em branco separam estrofes). */
export function contarVersos(lines: string[]): number {
  return lines.filter((l) => l.trim().length > 0).length;
}

export function contarEstrofes(lines: string[]): number {
  let estrofes = 0;
  let dentro = false;
  for (const l of lines) {
    if (l.trim()) {
      if (!dentro) estrofes++;
      dentro = true;
    } else {
      dentro = false;
    }
  }
  return estrofes;
}

export function contarPalavras(lines: string[]): number {
  return lines.reduce((acc, l) => acc + l.trim().split(/\s+/).filter(Boolean).length, 0);
}

export function tempoLeituraMin(lines: string[]): number {
  return Math.max(1, Math.ceil(contarPalavras(lines) / 200));
}

export function filtrarAutores(autores: string[], termo: string): string[] {
  const t = normalizar(termo);
  if (!t) return autores;
  return autores.filter((a) => normalizar(a).includes(t));
}

export function filtrarPoemas(poemas: Poema[], termo: string): Poema[] {
  const t = normalizar(termo);
  if (!t) return poemas;
  return poemas.filter((p) => normalizar(p.title).includes(t) || p.lines.some((l) => normalizar(l).includes(t)));
}

export function ordenarPoemas(poemas: Poema[], ordem: Ordenacao): Poema[] {
  const copia = [...poemas];
  if (ordem === "curtos") return copia.sort((a, b) => contarVersos(a.lines) - contarVersos(b.lines));
  if (ordem === "longos") return copia.sort((a, b) => contarVersos(b.lines) - contarVersos(a.lines));
  return copia.sort((a, b) => a.title.localeCompare(b.title, "en"));
}

export function inicial(nome: string): string {
  return nome.trim()[0]?.toUpperCase() ?? "?";
}

export function salvarNaAntologia(lista: PoemaSalvo[], poema: Poema, agora: Date = new Date()): PoemaSalvo[] {
  const id = poemaId(poema.author, poema.title);
  if (lista.some((p) => p.id === id)) return lista;
  return [
    {
      id,
      title: poema.title,
      author: poema.author,
      lines: poema.lines,
      versos: contarVersos(poema.lines),
      salvoEm: agora.toISOString(),
    },
    ...lista,
  ];
}

export function removerDaAntologia(lista: PoemaSalvo[], id: string): PoemaSalvo[] {
  return lista.filter((p) => p.id !== id);
}

export function salvoParaPoema(salvo: PoemaSalvo): Poema {
  return { title: salvo.title, author: salvo.author, lines: salvo.lines, linecount: String(salvo.lines.length) };
}

export function totalVersosAntologia(lista: PoemaSalvo[]): number {
  return lista.reduce((acc, p) => acc + p.versos, 0);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("pt-BR").format(n);
}

/** Preserva a indentação original dos versos. */
export function versoHtml(line: string): string {
  return line.replace(/^ +/, (m) => "\u00a0".repeat(m.length));
}
