export interface Poema {
  title: string;
  author: string;
  lines: string[];
  linecount: string;
}

export interface PoemaSalvo {
  id: string;
  title: string;
  author: string;
  lines: string[];
  versos: number;
  salvoEm: string;
}

export type Ordenacao = "titulo" | "curtos" | "longos";
export type Tema = "papel" | "sepia" | "noite";
