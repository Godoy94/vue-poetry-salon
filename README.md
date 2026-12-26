# Poetry Salon

Salão de poesia clássica construído com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **PoetryDB API** (pública e sem chave de API). A interface é em português (pt-BR); os poemas são exibidos no inglês original.

![Captura de tela do Poetry Salon](docs/screenshot.png)

## Funcionalidades

- **129 autores clássicos** listados com filtro por nome (ignora acentos e maiúsculas).
- **Poemas do autor** com contagem de versos, filtro por título ou trecho de verso e ordenação por título, mais curtos ou mais longos.
- **Busca por título** em todo o acervo da PoetryDB.
- **Modo leitura tipográfico** com fonte serifada, preservação da indentação dos versos, ajuste de tamanho da fonte (A−/A+), três temas (papel, sépia e noite) e botão para copiar o poema.
- **Estatísticas do poema**: número de versos, estrofes, palavras e tempo estimado de leitura.
- **Antologia pessoal** salva no `localStorage`: salve poemas durante a leitura, veja a lista com total de versos e remova itens.
- **Estados de carregamento, erro com nova tentativa e resultados vazios**.
- Layout responsivo em três colunas (autores, lista de poemas e leitura).

## API utilizada

- `GET https://poetrydb.org/author`
- `GET https://poetrydb.org/author/{author}/title,lines,linecount`
- `GET https://poetrydb.org/title/{title}/title,author,lines,linecount`

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint 10** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (PoemReader, StatePanel)
├── composables/ (useLocalStorage)
├── services/ (poetryApi)
├── types/ (poetry)
├── utils/ (poetry: contagens, filtros, ordenação, antologia)
├── test/ (fixtures)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```

Nenhuma chave de API é necessária.
