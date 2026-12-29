# AGENTS.md — Guia para agentes de IA

Blog estático em Astro. Leia isto antes de mexer em qualquer coisa; o
[`README.md`](README.md) cobre o uso do dia a dia e o [`IA.md`](IA.md) guarda o
histórico de decisões.

## Regras do projeto

- **Português em tudo**: código, comentários, nomes de variáveis, commits e
  conteúdo. `titulo`, não `title`.
- **Conventional Commits**: `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`,
  `post:` (usado para publicação de conteúdo).
- **Identidade visual é herdada**, não inventada: o blog segue o Felixo System
  Design (tema escuro, roxo `#C084FC`/`#A855F7`, Space Grotesk). Cores e fontes
  ficam centralizadas no bloco `@theme` de `src/styles/global.css`.
- **Nada de dependência nova sem necessidade real.** O site é estático de
  propósito: sem framework de UI, sem JS no cliente. Se uma feature exigir JS,
  prefira HTML/CSS primeiro.
- **Acessibilidade é obrigatória**: contraste AA, foco visível, `aria-current` na
  navegação, link de pular para o conteúdo, `prefers-reduced-motion` respeitado.
  Animação que se repete sozinha por mais de 5 s (WCAG 2.2.2) para com "reduzir
  movimento" e com o botão "Pausar animações" do rodapé: o seletor entra nas duas
  listas no fim de `src/styles/global.css`. Não regrida nenhum desses pontos.
- **O texto do post é do Felipe.** Antes de escrever ou revisar conteúdo, leia
  [`LINGUAGEM-NATURAL.md`](LINGUAGEM-NATURAL.md): a IA corrige e pergunta, não
  reescreve com palavras "mais bonitas" nem inventa o que ele não disse.
  **Travessão (—) nunca** aparece em texto dele (post, apresentação, tradução).
- **Repositório citado vira link** (pedido do dono, 2026-11-04): em qualquer
  lugar do site (post, apresentação, tradução, interface), toda vez que o nome de
  um repositório do dono aparece, ele leva ao repositório no GitHub
  (`https://github.com/Felipe-Alcantara/<nome>`), em cada menção e não só no
  título. Só repositório público: um privado daria 404, então não se cita com
  link.

## Onde mexer

| O pedido é sobre…                             | Arquivo                                                                                            |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Escrever ou editar um post                    | `src/content/posts/<slug>.md`                                                                      |
| Traduzir um post para inglês                  | `src/content/traducoes/en/<slug>.md` (mesmo nome), esquema em `src/content.config.ts`              |
| Tom, voz e revisão do texto de um post        | `LINGUAGEM-NATURAL.md`                                                                             |
| Adicionar imagem a um post                    | pasta `src/content/posts/<slug>/`, ver [README § Imagens em um post](README.md#imagens-em-um-post) |
| Adicionar campo ao frontmatter                | `src/content.config.ts` (schema Zod)                                                               |
| Título, descrição, autor, giscus              | `src/config/site.ts`                                                                               |
| Textos da interface, navegação, rodapé, PT/EN | `src/config/idiomas.ts`                                                                            |
| Pergunta de idioma da primeira visita         | `src/components/EscolhaDeIdioma.astro`                                                             |
| Abertura com o gatinho (a cada carregamento)  | `src/components/Abertura.astro`                                                                    |
| Gatinho do cabeçalho (hover e foco)           | `GatinhoDoCabecalho.astro` (usa os `@keyframes` do `Abertura.astro`)                               |
| Botão "Pausar animações" do rodapé            | `PausarAnimacoes.astro`, `CHAVE_ANIMACOES` em `src/config/animacoes.ts`, fim de `global.css`       |
| Home (as duas versões: `/` e `/en/`)          | `src/components/PaginaInicial.astro`                                                               |
| Tags e Sobre (as duas versões)                | `PaginaDeTags.astro`, `PaginaDaTag.astro`, `PaginaSobre.astro`; o post em inglês: `src/pages/en/`  |
| Redes do dono na home (ícones e endereços)    | `Redes.astro`, `REDES` em `src/config/site.ts`, `Icone.astro`                                      |
| Campo de texto (busca da home, e-mail)        | `.felixo-campo` em `src/styles/global.css`                                                         |
| Cores, fontes, tipografia do corpo do post    | `src/styles/global.css`                                                                            |
| `<head>`, SEO, Open Graph, canonical          | `src/layouts/BaseLayout.astro`                                                                     |
| Cabeçalho do post, tags, tempo de leitura     | `src/layouts/PostLayout.astro`                                                                     |
| Páginas de tag                                | `src/pages/tags/`                                                                                  |
| Feed RSS                                      | `src/pages/rss.xml.ts`                                                                             |
| Ordenação, filtro de rascunho, slug de tag    | `src/utils/posts.ts`                                                                               |
| Domínio, sitemap, tema de realce de código    | `astro.config.mjs`                                                                                 |
| Deploy                                        | `.github/workflows/deploy.yml`                                                                     |
| Testes do Felixo Editor no CI                 | `.github/workflows/app.yml` (não publica nada)                                                     |
| Comentários (giscus)                          | `src/components/Comentarios.astro`, `GISCUS` em `src/config/site.ts`                               |
| Contagem de acessos (GoatCounter)             | `ContagemDeAcessos.astro`, `AcessosDoPost.astro`, `GOATCOUNTER` em `src/config/site.ts`            |
| Acessos no rodapé (página e total do blog)    | `AcessosNoRodape.astro`                                                                            |
| Assinatura dos posts novos (follow.it)        | `Assinatura.astro` (janela), `BotaoAssinatura.astro`, `FOLLOWIT` em `src/config/site.ts`           |

## Gate de qualidade

Antes de commitar, rode **os dois**:

```bash
npm run check   # tipos + schema dos posts + formatação (Prettier)
npm run build   # o build precisa passar; é o mesmo do CI
```

`npm run check` falha se algum arquivo estiver fora do Prettier (ficam de fora `app/`
e `src/content/posts/`, ver `.prettierignore`); `npm run format` conserta e mantém o
diff limpo.

## Cuidados

- `post.id` é o nome do arquivo e **é a URL pública**. Renomear um post quebra
  links já compartilhados — só faça com pedido explícito.
- `rascunho: true` esconde o post apenas no build de produção; em `npm run dev`
  ele continua visível, e o arquivo commitado fica aberto no GitHub. Não use
  isso como controle de segredo: **post em rascunho, de teste ou futuro não é
  commitado**. Rascunho vive só no Notion e, no Felixo Editor, em `app/rascunhos/`
  (ignorada pelo git); o arquivo entra aqui na hora de publicar. O commit
  automático do Fetch All leva tudo o que está na árvore e já levou rascunhos
  duas vezes; ver `IA.md`, registro de 2026-09-30.
- **Nunca escreva um link interno na mão** (`href="/tags"`). Hoje o site serve na
  raiz de `blog.felixo.com.br` e caminho absoluto até funcionaria, mas basta um
  `BASE_PATH` (preview em subpasta) para tudo quebrar de uma vez — CSS e
  navegação juntos, com o sintoma "a página só tem texto, sem design". Já
  aconteceu uma vez; ver `IA.md`. Use sempre `caminho()` de
  `src/utils/rotas.ts`.
- **Dois idiomas**: português na raiz, inglês em `/en/`. Texto de interface
  não fica solto na página: vai em `TEXTOS` de `src/config/idiomas.ts`, nos
  dois idiomas. Página nova em inglês entra em `src/pages/en/` **e** em
  `paginaEquivalente` (mesmo nome com o prefixo `/en` para home, índice de tags
  e posts; nome diferente em `NOMES_EM_INGLES`; a página de uma tag não tem par,
  porque o nome da tag muda); sem isso, o seletor PT | EN leva para a home e a
  pergunta da primeira visita não troca de página. Todo post tem
  `/en/posts/<post>/`: com `src/content/traducoes/en/<post>.md` (mesmo nome do
  post; título, descrição, tags e texto em inglês) a página é a tradução e traz
  `hreflang`; sem o arquivo, é a cópia com a interface em inglês, o texto em
  português e um aviso, sem `hreflang` (`semTraducao` do `BaseLayout`). A
  tradução nasce com `revisado: false`, que mostra o aviso "traduzido por IA,
  sem revisão do autor"; só o dono vira para `true`, depois de revisar. A IA
  traduz fiel ao texto (sem "melhorar"), como no guia de linguagem natural.
- Trocar de domínio é mexer nas constantes `SITE`/`BASE` no topo de
  `astro.config.mjs` (ou nas variáveis `SITE_URL`/`BASE_PATH`), no
  `public/CNAME` e em `SITE.url` de `src/config/site.ts`. Ver a seção Deploy do
  README.
- Este repositório é **público**. Nada de token, `.env` ou dado pessoal de
  terceiros no conteúdo. Também não entram: ID ou link de página do Notion (use
  `<database_id>`), caminho absoluto da máquina (`/home/...`), título, pauta ou
  trecho de post que ainda não foi publicado, nem texto das anotações privadas
  do dono. Isso vale para código, teste, `IA.md` e mensagem de commit.
