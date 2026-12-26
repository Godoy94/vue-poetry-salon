import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { jsonResponse, mockPoetryFetch } from "./test/fixtures";

type Wrapper = ReturnType<typeof mount>;

async function mountApp() {
  const wrapper = mount(App);
  await flushPromises();
  await flushPromises();
  return wrapper;
}

function titulos(wrapper: Wrapper): string[] {
  return wrapper.findAll(".poems .poem-title").map((t) => t.text().replace("★", "").trim());
}

async function clicarAutor(wrapper: Wrapper, nome: string) {
  await wrapper.findAll(".author-btn").find((b) => b.text().includes(nome))!.trigger("click");
  await flushPromises();
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", mockPoetryFetch());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("App — Poetry Salon", () => {
  it("carrega autores e abre Edgar Allan Poe por padrão", async () => {
    const wrapper = await mountApp();
    expect(wrapper.find("h1").text()).toBe("Poetry Salon");
    expect(wrapper.findAll(".author-btn")).toHaveLength(4);
    expect(wrapper.find("#titulo-lista").text()).toBe("Edgar Allan Poe");
    expect(titulos(wrapper)).toEqual(["A Dream Within a Dream", "Annabel Lee", "The Raven"]);
  });

  it("mostra carregamento dos autores", async () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));
    const wrapper = mount(App);
    await wrapper.vm.$nextTick();
    expect(wrapper.find(".authors .state-loading").exists()).toBe(true);
  });

  it("mostra erro ao carregar autores e permite tentar novamente", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 500)));
    const wrapper = await mountApp();
    expect(wrapper.find(".authors .state-error").text()).toContain("Erro 500");
    vi.stubGlobal("fetch", mockPoetryFetch());
    await wrapper.find(".authors .state-error button").trigger("click");
    await flushPromises();
    await flushPromises();
    expect(wrapper.findAll(".author-btn")).toHaveLength(4);
  });

  it("abre o primeiro poema no modo leitura com contagem de versos", async () => {
    const wrapper = await mountApp();
    expect(wrapper.find("#titulo-poema").text()).toBe("A Dream Within a Dream");
    await wrapper.findAll(".poem-btn").find((b) => b.text().includes("The Raven"))!.trigger("click");
    expect(wrapper.find("#titulo-poema").text()).toBe("The Raven");
    expect(wrapper.find(".poem-author").text()).toBe("Edgar Allan Poe");
    expect(wrapper.find(".poem-stats").text()).toContain("6 versos");
    expect(wrapper.find(".poem-stats").text()).toContain("3 estrofes");
    expect(wrapper.findAll(".poem-body .verse")).toHaveLength(8);
  });

  it("filtra autores", async () => {
    const wrapper = await mountApp();
    await wrapper.find("input[aria-label='Filtrar autores']").setValue("will");
    expect(wrapper.findAll(".author-btn").map((b) => b.text())).toEqual(["WWilliam Shakespeare", "WWilliam Blake"]);
    await wrapper.find("input[aria-label='Filtrar autores']").setValue("zzz");
    expect(wrapper.find(".authors .state-empty").text()).toContain("Nenhum autor");
  });

  it("troca de autor", async () => {
    const wrapper = await mountApp();
    await clicarAutor(wrapper, "Emily Dickinson");
    expect(titulos(wrapper)).toEqual(["Hope is the thing with feathers"]);
    expect(wrapper.find("#titulo-poema").text()).toBe("Hope is the thing with feathers");
  });

  it("mostra estado vazio para autor sem poemas", async () => {
    const wrapper = await mountApp();
    await clicarAutor(wrapper, "William Blake");
    expect(wrapper.find(".poems .state-empty").text()).toContain("Nenhum poema");
  });

  it("filtra poemas do autor por título ou verso", async () => {
    const wrapper = await mountApp();
    const filtro = wrapper.find("input[aria-label='Filtrar poemas']");
    await filtro.setValue("december");
    expect(titulos(wrapper)).toEqual(["The Raven"]);
    await filtro.setValue("nada aqui");
    expect(wrapper.find(".poems .state-empty").exists()).toBe(true);
  });

  it("ordena poemas por tamanho", async () => {
    const wrapper = await mountApp();
    await wrapper.find("select[aria-label='Ordenar poemas']").setValue("longos");
    expect(titulos(wrapper)[0]).toBe("The Raven");
    await wrapper.find("select[aria-label='Ordenar poemas']").setValue("curtos");
    expect(titulos(wrapper)[0]).toBe("A Dream Within a Dream");
  });

  it("busca poemas por título", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#busca-titulo").setValue("raven");
    await wrapper.find(".title-search").trigger("submit");
    await flushPromises();
    expect(wrapper.find("#titulo-lista").text()).toContain("raven");
    expect(titulos(wrapper)).toHaveLength(2);
    expect(wrapper.findAll(".poem-meta")[0].text()).toContain("versos");
  });

  it("mostra estado vazio quando a busca por título não encontra nada", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#busca-titulo").setValue("xyzxyz");
    await wrapper.find(".title-search").trigger("submit");
    await flushPromises();
    expect(wrapper.find(".poems .state-empty").text()).toContain("Nenhum poema encontrado com esse título");
  });

  it("ajusta o tamanho da fonte e o tema de leitura", async () => {
    const wrapper = await mountApp();
    await wrapper.find("button[aria-label='Aumentar fonte']").trigger("click");
    expect(wrapper.find(".tool-value").text()).toBe("22px");
    expect(wrapper.find(".poem-body").attributes("style")).toContain("22px");
    await wrapper.find("button[aria-label='Diminuir fonte']").trigger("click");
    await wrapper.find("button[aria-label='Diminuir fonte']").trigger("click");
    expect(wrapper.find(".tool-value").text()).toBe("18px");
    await wrapper.find("button[aria-label='Tema noite']").trigger("click");
    expect(wrapper.find(".reader").classes()).toContain("tema-noite");
  });

  it("salva e remove poemas da antologia no localStorage", async () => {
    const wrapper = await mountApp();
    await wrapper.find(".anthology-btn").trigger("click");
    await flushPromises();
    expect(wrapper.find(".anthology-btn").text()).toContain("Na antologia");
    let salvo = JSON.parse(localStorage.getItem("poetry-salon:antologia")!);
    expect(salvo).toHaveLength(1);
    expect(salvo[0].title).toBe("A Dream Within a Dream");
    expect(wrapper.find(".pill").text()).toBe("1");
    await wrapper.find(".anthology-btn").trigger("click");
    await flushPromises();
    salvo = JSON.parse(localStorage.getItem("poetry-salon:antologia")!);
    expect(salvo).toHaveLength(0);
  });

  it("lista a antologia salva e permite remover itens", async () => {
    localStorage.setItem(
      "poetry-salon:antologia",
      JSON.stringify([
        { id: "edgar allan poe::the raven", title: "The Raven", author: "Edgar Allan Poe", lines: ["Once upon a midnight dreary,"], versos: 1, salvoEm: "2026-12-20T10:00:00Z" },
      ]),
    );
    const wrapper = await mountApp();
    await wrapper.findAll(".view-tab")[1].trigger("click");
    expect(wrapper.find("#titulo-lista").text()).toBe("Minha antologia");
    expect(titulos(wrapper)).toEqual(["The Raven"]);
    await wrapper.find(".poems .poem-btn").trigger("click");
    expect(wrapper.find("#titulo-poema").text()).toBe("The Raven");
    await wrapper.find(".poem-row .icon-btn").trigger("click");
    await flushPromises();
    expect(wrapper.find(".poems .state-empty").text()).toContain("antologia está vazia");
  });

  it("fecha o modo leitura", async () => {
    const wrapper = await mountApp();
    await wrapper.find(".close-btn").trigger("click");
    expect(wrapper.find(".reader").exists()).toBe(false);
    expect(wrapper.find(".reader-empty").text()).toContain("Escolha um poema");
  });
});
