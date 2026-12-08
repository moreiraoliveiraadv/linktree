# Linktree · Moreira · Oliveira Advocacia

Site do escritório em **moreiraoliveira.adv.br**:

- `/` página provisória: logomarca e botão de contato pelo WhatsApp
- `/links/` página de links
- `/privacidade/` Política de Privacidade
- `/shoppings/` Vitrine tributária para shopping centers: formulário da Nota Técnica Preliminar (Supabase) e calculadora do lojista
- `/pedidosadm/` formulário interno de pedidos de documentos (código-fonte em moreiraoliveiraadv/pedidosadm; login só para e-mails @moreiraoliveira.adv.br)

## Estrutura

```
index.html                           página provisória da raiz (logo + WhatsApp, arquivo único)
favicon.ico, icon-192.png, ...      ícones do site (múltiplos de 48 px, exigência do Google)
robots.txt, sitemap.xml              orientação para buscadores
privacidade/
  index.html                         Política de Privacidade (LGPD)
shoppings/
  index.html                         Vitrine tributária (landing, formulário e calculadora)
  vistoria-hero.js                   cena 3D da abertura
  img/                               logos, fotos e trama
links/
  index.html                         página (HTML, CSS e JS num arquivo só)
  assets/                            logo, monograma, trama, capas e PDFs dos materiais
_redirects                           /links → /links/ (Netlify)
```

## Editar links e contatos

No fim de `links/index.html`, no bloco `PERFIL`:

- `whatsapp`, `mensagemWhatsapp`: número e mensagem pronta
- `email`, `assuntoEmail`: e-mail e assunto
- `site`: site institucional
- `pdf`, `material`: PDF do material em destaque e o nome gravado na coluna `material` dos leads
- `supabaseUrl`, `supabaseKey`: projeto Supabase e chave pública (anon/publishable)
- `umamiId`: contador de cliques extra, opcional (cloud.umami.is)

## Supabase (nomes, e-mails e cliques)

1. No Supabase, abra **SQL Editor**, cole `supabase/schema.sql` e rode.
2. Em **Project Settings › API**, copie a URL do projeto e a chave pública para o bloco `PERFIL`.
3. Pronto: os contatos vão para a tabela `leads` e os cliques para `cliques`.
   Relatórios prontos: `leads_unicos`, `resumo_cliques`, `cliques_por_dia`.

A página só consegue **inserir**; ninguém lê os dados por ela.
Sem Supabase configurado, o formulário usa o Netlify Forms.

## Hospedagem

Site estático, sem comando de build: publique a raiz do repositório.

- **Vercel**: Add New › Project › importe este repositório › Deploy. O `vercel.json` só acrescenta a barra final (`/links` → `/links/`).
- **Netlify**: Add new project › Import from GitHub. O `_redirects` faz o mesmo.

A página provisória da raiz é o `index.html`. Para trocar o número do WhatsApp, edite o link `wa.me` no botão.

Depois, ligue o domínio `moreiraoliveira.adv.br` no painel da hospedagem e crie no Registro.br os registros que ela indicar
(sem mexer nos registros MX do Google, que são do e-mail).
