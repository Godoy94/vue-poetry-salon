import { vi } from "vitest";
import type { Poema } from "../types/poetry";

export const autores = ["Edgar Allan Poe", "Emily Dickinson", "William Shakespeare", "William Blake"];

export const poemasPoe: Poema[] = [
  {
    title: "The Raven",
    author: "Edgar Allan Poe",
    linecount: "9",
    lines: [
      "Once upon a midnight dreary, while I pondered, weak and weary,",
      "Over many a quaint and curious volume of forgotten lore--",
      "",
      "Ah, distinctly I remember it was in the bleak December;",
      "And each separate dying ember wrought its ghost upon the floor.",
      "",
      "Open here I flung the shutter, when, with many a flirt and flutter,",
      "In there stepped a stately Raven of the saintly days of yore;",
    ],
  },
  {
    title: "Annabel Lee",
    author: "Edgar Allan Poe",
    linecount: "4",
    lines: [
      "It was many and many a year ago,",
      "In a kingdom by the sea,",
      "That a maiden there lived whom you may know",
      "By the name of Annabel Lee;",
    ],
  },
  {
    title: "A Dream Within a Dream",
    author: "Edgar Allan Poe",
    linecount: "2",
    lines: ["Take this kiss upon the brow!", "And, in parting from you now,"],
  },
];

export const poemasDickinson: Poema[] = [
  {
    title: "Hope is the thing with feathers",
    author: "Emily Dickinson",
    linecount: "4",
    lines: ["Hope is the thing with feathers", "That perches in the soul,", "And sings the tune without the words,", "And never stops at all,"],
  },
];

export const resultadosRaven: Poema[] = [
  poemasPoe[0],
  {
    title: "Sonnet on the Marquis Antonio Cavalli of Ravenna",
    author: "George Gordon, Lord Byron",
    linecount: "2",
    lines: ["A noble Lady of the Italian shore", "Lovely and young,"],
  },
];

export function jsonResponse(body: unknown, status = 200): Response {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as unknown as Response;
}

export function mockPoetryFetch() {
  return vi.fn(async (input: string | URL | Request) => {
    const path = decodeURIComponent(new URL(String(input)).pathname);
    if (path === "/author") return jsonResponse({ authors: autores });
    const autor = /^\/author\/(.+)\/title,lines,linecount$/.exec(path);
    if (autor) {
      if (autor[1] === "Edgar Allan Poe") return jsonResponse(poemasPoe);
      if (autor[1] === "Emily Dickinson") return jsonResponse(poemasDickinson);
      return jsonResponse([]);
    }
    const titulo = /^\/title\/(.+)\/title,author,lines,linecount$/.exec(path);
    if (titulo) {
      if (titulo[1].toLowerCase().includes("raven")) return jsonResponse(resultadosRaven);
      return jsonResponse({ status: 404, reason: "Not found" });
    }
    return jsonResponse({ status: 404, reason: "Not found" });
  });
}
