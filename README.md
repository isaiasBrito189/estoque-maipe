# 🐍 PythonLab Estoque

Sistema de estoque **fictício** para treinar automação com Python e Selenium
no minicurso do MAIPE 2026. É só HTML, CSS e JavaScript: não precisa de servidor.

## Páginas

| Página | Para que serve |
|---|---|
| `index.html` | Login (usuário `aluno`, senha `maipe2026`) |
| `painel.html` | Indicadores do estoque e missões |
| `cadastro.html` | Formulário de cadastro (inserção de dados) |
| `estoque.html` | Tabela com busca, filtros e paginação (extração de dados) |

## IDs úteis para automação

- **Login:** `usuario`, `senha`, `btn-entrar`
- **Cadastro:** `codigo`, `nome`, `categoria`, `fornecedor`, `quantidade`, `preco`,
  `unidade-un` / `unidade-cx` / `unidade-kg`, `validade`, `perecivel`, `btn-salvar`, `mensagem`
- **Estoque:** `busca`, `filtro-categoria`, `filtro-status`, `itens-por-pagina`,
  `corpo-tabela`, `btn-anterior`, `btn-proxima`

## Regras do cadastro

- Código no formato `PRD-0000` e único (de `PRD-0001` a `PRD-0057` já existem)
- Preço aceita `12,50` ou `12.50`
- Validade em `dd/mm/aaaa`; obrigatória se o produto for perecível

Os produtos cadastrados ficam salvos só no navegador de quem cadastrou, então cada aluno
tem o seu estoque. O Selenium abre um navegador limpo a cada execução.

## Publicar no GitHub Pages

1. Crie um repositório público chamado `estoque-maipe`.
2. **Add file → Upload files** e arraste todos os arquivos desta pasta.
3. **Settings → Pages** → Branch `main`, pasta `/ (root)` → **Save**.
4. Em 1 ou 2 minutos o site estará em `https://SEU-USUARIO.github.io/estoque-maipe/`.
