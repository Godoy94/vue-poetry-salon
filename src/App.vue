<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import PoemReader from "./components/PoemReader.vue";
import StatePanel from "./components/StatePanel.vue";
import { useLocalStorage } from "./composables/useLocalStorage";
import { fetchAutores, fetchPoemasDoAutor, fetchPoemasPorTitulo } from "./services/poetryApi";
import type { Ordenacao, Poema, PoemaSalvo } from "./types/poetry";
import {
  contarVersos,
  filtrarAutores,
  filtrarPoemas,
  formatNumber,
  inicial,
  ordenarPoemas,
  poemaId,
  removerDaAntologia,
  salvarNaAntologia,
  salvoParaPoema,
  totalVersosAntologia,
} from "./utils/poetry";

type Modo = "autor" | "titulo";
type Visao = "acervo" | "antologia";

const visao = ref<Visao>("acervo");
const modo = ref<Modo>("autor");

const autores = ref<string[]>([]);
const autoresLoading = ref(false);
const autoresError = ref("");
const buscaAutor = ref("");

const autorSelecionado = ref("");
const poemas = ref<Poema[]>([]);
const poemasLoading = ref(false);
const poemasError = ref("");
const filtroPoema = ref("");
const ordem = ref<Ordenacao>("titulo");

const buscaTitulo = ref("");
const tituloBuscado = ref("");
const resultadosTitulo = ref<Poema[]>([]);
const tituloLoading = ref(false);
const tituloError = ref("");

const poemaAberto = ref<Poema | null>(null);
const antologia = useLocalStorage<PoemaSalvo[]>("poetry-salon:antologia", []);

const autoresFiltrados = computed(() => filtrarAutores(autores.value, buscaAutor.value));

const listaExibida = computed(() => {
  const base = modo.value === "autor" ? poemas.value : resultadosTitulo.value;
  return ordenarPoemas(filtrarPoemas(base, modo.value === "autor" ? filtroPoema.value : ""), ordem.value);
});

const totalVersosLista = computed(() => listaExibida.value.reduce((acc, p) => acc + contarVersos(p.lines), 0));

const poemaSalvo = computed(
  () => !!poemaAberto.value && antologia.value.some((p) => p.id === poemaId(poemaAberto.value!.author, poemaAberto.value!.title)),
);

function msg(err: unknown): string {
  return err instanceof Error ? err.message : "Ocorreu um erro inesperado.";
}

async function carregarAutores() {
  autoresLoading.value = true;
  autoresError.value = "";
  try {
    autores.value = await fetchAutores();
  } catch (err) {
    autoresError.value = msg(err);
  } finally {
    autoresLoading.value = false;
  }
}

async function selecionarAutor(autor: string) {
  visao.value = "acervo";
  modo.value = "autor";
  autorSelecionado.value = autor;
  filtroPoema.value = "";
  poemasLoading.value = true;
  poemasError.value = "";
  try {
    poemas.value = await fetchPoemasDoAutor(autor);
    poemaAberto.value = poemas.value.length ? ordenarPoemas(poemas.value, ordem.value)[0] : null;
  } catch (err) {
    poemas.value = [];
    poemaAberto.value = null;
    poemasError.value = msg(err);
  } finally {
    poemasLoading.value = false;
  }
}

async function buscarPorTitulo() {
  const termo = buscaTitulo.value.trim();
  if (!termo) return;
  modo.value = "titulo";
  visao.value = "acervo";
  tituloBuscado.value = termo;
  tituloLoading.value = true;
  tituloError.value = "";
  try {
    resultadosTitulo.value = await fetchPoemasPorTitulo(termo);
    poemaAberto.value = resultadosTitulo.value[0] ?? null;
  } catch (err) {
    resultadosTitulo.value = [];
    poemaAberto.value = null;
    tituloError.value = msg(err);
  } finally {
    tituloLoading.value = false;
  }
}

function abrirPoema(poema: Poema) {
  poemaAberto.value = poema;
}

function abrirSalvo(salvo: PoemaSalvo) {
  poemaAberto.value = salvoParaPoema(salvo);
}

function alternarAntologia() {
  const p = poemaAberto.value;
  if (!p) return;
  const id = poemaId(p.author, p.title);
  antologia.value = antologia.value.some((s) => s.id === id)
    ? removerDaAntologia(antologia.value, id)
    : salvarNaAntologia(antologia.value, p);
}

function removerSalvo(id: string) {
  antologia.value = removerDaAntologia(antologia.value, id);
}

function estaSalvo(p: Poema): boolean {
  return antologia.value.some((s) => s.id === poemaId(p.author, p.title));
}

function tentarNovamenteLista() {
  if (modo.value === "autor") void selecionarAutor(autorSelecionado.value);
  else void buscarPorTitulo();
}

onMounted(async () => {
  await carregarAutores();
  if (autores.value.includes("Edgar Allan Poe")) await selecionarAutor("Edgar Allan Poe");
  else if (autores.value.length) await selecionarAutor(autores.value[0]);
});
</script>

<template>
  <div class="app-shell">
    <header class="hero">
      <div class="hero-inner">
        <div>
          <p class="eyebrow">PoetryDB · Poesia clássica em inglês</p>
          <h1>Poetry Salon</h1>
          <p class="subtitle">
            Um salão para ler grandes poetas: busque por autor ou título, aprecie cada poema em modo leitura
            tipográfico e monte sua antologia pessoal.
          </p>
        </div>
        <form class="title-search" role="search" @submit.prevent="buscarPorTitulo">
          <label for="busca-titulo">Buscar por título</label>
          <div class="title-search-row">
            <input id="busca-titulo" v-model="buscaTitulo" type="search" placeholder="Ex.: Raven, Sonnet, Ozymandias" />
            <button type="submit" class="btn btn-primary">Buscar</button>
          </div>
        </form>
      </div>
      <nav class="view-tabs" aria-label="Visões">
        <button type="button" class="view-tab" :class="{ active: visao === 'acervo' }" @click="visao = 'acervo'">
          Acervo
        </button>
        <button type="button" class="view-tab" :class="{ active: visao === 'antologia' }" @click="visao = 'antologia'">
          Minha antologia <span class="pill">{{ antologia.length }}</span>
        </button>
      </nav>
    </header>

    <main class="layout">
      <aside class="authors panel" aria-labelledby="titulo-autores">
        <h2 id="titulo-autores">Autores <span class="count">{{ autores.length }}</span></h2>
        <input v-model="buscaAutor" type="search" placeholder="Filtrar autores…" aria-label="Filtrar autores" />
        <StatePanel v-if="autoresLoading" kind="loading" message="Carregando autores…" />
        <StatePanel v-else-if="autoresError" kind="error" :message="autoresError" @retry="carregarAutores" />
        <StatePanel v-else-if="autoresFiltrados.length === 0" kind="empty" message="Nenhum autor encontrado." />
        <ul v-else class="author-list">
          <li v-for="a in autoresFiltrados" :key="a">
            <button
              type="button"
              class="author-btn"
              :class="{ active: modo === 'autor' && visao === 'acervo' && a === autorSelecionado }"
              @click="selecionarAutor(a)"
            >
              <span class="avatar" aria-hidden="true">{{ inicial(a) }}</span>
              <span>{{ a }}</span>
            </button>
          </li>
        </ul>
      </aside>

      <section class="poems panel" aria-labelledby="titulo-lista">
        <template v-if="visao === 'antologia'">
          <div class="list-head">
            <h2 id="titulo-lista">Minha antologia</h2>
            <p class="muted">
              {{ antologia.length }} {{ antologia.length === 1 ? "poema salvo" : "poemas salvos" }} ·
              {{ formatNumber(totalVersosAntologia(antologia)) }} versos
            </p>
          </div>
          <StatePanel
            v-if="antologia.length === 0"
            kind="empty"
            message="Sua antologia está vazia. Abra um poema e clique em “Salvar na antologia”."
          />
          <ul v-else class="poem-list">
            <li v-for="s in antologia" :key="s.id" class="poem-row">
              <button type="button" class="poem-btn" :class="{ active: poemaAberto && poemaId(poemaAberto.author, poemaAberto.title) === s.id }" @click="abrirSalvo(s)">
                <span class="poem-title">{{ s.title }}</span>
                <span class="poem-meta">{{ s.author }} · {{ s.versos }} versos</span>
              </button>
              <button type="button" class="icon-btn" :aria-label="`Remover ${s.title} da antologia`" @click="removerSalvo(s.id)">✕</button>
            </li>
          </ul>
        </template>

        <template v-else>
          <div class="list-head">
            <h2 id="titulo-lista">
              <template v-if="modo === 'autor'">{{ autorSelecionado || "Poemas" }}</template>
              <template v-else>Resultados para “{{ tituloBuscado }}”</template>
            </h2>
            <p class="muted">{{ listaExibida.length }} poemas · {{ formatNumber(totalVersosLista) }} versos</p>
          </div>
          <div class="list-tools">
            <input
              v-if="modo === 'autor'"
              v-model="filtroPoema"
              type="search"
              placeholder="Filtrar por título ou verso…"
              aria-label="Filtrar poemas"
            />
            <select v-model="ordem" aria-label="Ordenar poemas">
              <option value="titulo">Título (A–Z)</option>
              <option value="curtos">Mais curtos primeiro</option>
              <option value="longos">Mais longos primeiro</option>
            </select>
          </div>

          <StatePanel v-if="modo === 'autor' ? poemasLoading : tituloLoading" kind="loading" message="Buscando poemas…" />
          <StatePanel
            v-else-if="modo === 'autor' ? poemasError : tituloError"
            kind="error"
            :message="modo === 'autor' ? poemasError : tituloError"
            @retry="tentarNovamenteLista"
          />
          <StatePanel
            v-else-if="listaExibida.length === 0"
            kind="empty"
            :message="modo === 'titulo' ? 'Nenhum poema encontrado com esse título.' : 'Nenhum poema corresponde ao filtro.'"
          />
          <ul v-else class="poem-list">
            <li v-for="p in listaExibida" :key="poemaId(p.author, p.title)" class="poem-row">
              <button
                type="button"
                class="poem-btn"
                :class="{ active: poemaAberto && poemaId(poemaAberto.author, poemaAberto.title) === poemaId(p.author, p.title) }"
                @click="abrirPoema(p)"
              >
                <span class="poem-title">
                  {{ p.title }} <span v-if="estaSalvo(p)" class="saved-star" title="Na antologia">★</span>
                </span>
                <span class="poem-meta">
                  <template v-if="modo === 'titulo'">{{ p.author }} · </template>{{ contarVersos(p.lines) }} versos
                </span>
              </button>
            </li>
          </ul>
        </template>
      </section>

      <section class="reader-col" aria-label="Leitura do poema">
        <PoemReader
          v-if="poemaAberto"
          :poema="poemaAberto"
          :salvo="poemaSalvo"
          @alternar-antologia="alternarAntologia"
          @fechar="poemaAberto = null"
        />
        <div v-else class="panel reader-empty">
          <StatePanel kind="empty" message="Escolha um poema na lista para começar a leitura." />
        </div>
      </section>
    </main>

    <footer class="footer">
      Dados: <a href="https://poetrydb.org" target="_blank" rel="noopener">PoetryDB</a> · Poemas em inglês, de domínio
      público · Projeto de portfólio em Vue 3.5 + TypeScript
    </footer>
  </div>
</template>
