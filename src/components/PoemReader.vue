<script setup lang="ts">
import { computed, ref } from "vue";
import type { Poema, Tema } from "../types/poetry";
import { contarEstrofes, contarPalavras, contarVersos, tempoLeituraMin, versoHtml } from "../utils/poetry";

const props = defineProps<{ poema: Poema; salvo: boolean }>();
const emit = defineEmits<{ alternarAntologia: []; fechar: [] }>();

const tamanho = ref(20);
const tema = ref<Tema>("papel");
const copiado = ref(false);

const versos = computed(() => contarVersos(props.poema.lines));
const estrofes = computed(() => contarEstrofes(props.poema.lines));
const palavras = computed(() => contarPalavras(props.poema.lines));
const minutos = computed(() => tempoLeituraMin(props.poema.lines));

function ajustar(delta: number) {
  tamanho.value = Math.min(34, Math.max(14, tamanho.value + delta));
}

async function copiar() {
  const texto = `${props.poema.title}\n${props.poema.author}\n\n${props.poema.lines.join("\n")}`;
  try {
    await navigator.clipboard.writeText(texto);
    copiado.value = true;
    setTimeout(() => (copiado.value = false), 1800);
  } catch {
    copiado.value = false;
  }
}
</script>

<template>
  <article class="reader" :class="`tema-${tema}`" aria-labelledby="titulo-poema">
    <div class="reader-toolbar" role="toolbar" aria-label="Opções de leitura">
      <div class="tool-group">
        <button type="button" class="tool-btn" aria-label="Diminuir fonte" @click="ajustar(-2)">A−</button>
        <span class="tool-value">{{ tamanho }}px</span>
        <button type="button" class="tool-btn" aria-label="Aumentar fonte" @click="ajustar(2)">A+</button>
      </div>
      <div class="tool-group" aria-label="Tema de leitura">
        <button
          v-for="t in (['papel', 'sepia', 'noite'] as Tema[])"
          :key="t"
          type="button"
          class="theme-dot"
          :class="[`dot-${t}`, { active: tema === t }]"
          :aria-label="`Tema ${t}`"
          :aria-pressed="tema === t"
          @click="tema = t"
        ></button>
      </div>
      <div class="tool-group">
        <button type="button" class="tool-btn" @click="copiar">{{ copiado ? "Copiado!" : "Copiar" }}</button>
        <button type="button" class="tool-btn anthology-btn" :class="{ saved: salvo }" @click="emit('alternarAntologia')">
          {{ salvo ? "★ Na antologia" : "☆ Salvar na antologia" }}
        </button>
        <button type="button" class="tool-btn close-btn" aria-label="Fechar leitura" @click="emit('fechar')">✕</button>
      </div>
    </div>

    <header class="poem-head">
      <h2 id="titulo-poema">{{ poema.title }}</h2>
      <p class="poem-author">{{ poema.author }}</p>
    </header>

    <div class="poem-stats">
      <span><strong>{{ versos }}</strong> versos</span>
      <span><strong>{{ estrofes }}</strong> {{ estrofes === 1 ? "estrofe" : "estrofes" }}</span>
      <span><strong>{{ palavras }}</strong> palavras</span>
      <span>~{{ minutos }} min de leitura</span>
    </div>

    <div class="poem-body" :style="{ fontSize: `${tamanho}px` }">
      <p v-for="(linha, i) in poema.lines" :key="i" class="verse" :class="{ blank: !linha.trim() }">
        {{ linha.trim() ? versoHtml(linha) : "\u00a0" }}
      </p>
    </div>
  </article>
</template>
