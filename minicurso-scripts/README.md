# Scripts do minicurso: Automação com Python

Precisa do **Python** e do **Google Chrome** instalados.

```bash
pip install -r requirements.txt
```

Em cada script, troque o endereço na linha `site = '...'` pelo link do site no GitHub Pages
(mantenha a `/` no final).

## Missões

| Script | O que faz |
|---|---|
| `01_login.py` | Abre o site, preenche usuário e senha e entra no painel |
| `02_inserir_produtos.py` | Lê a planilha `planilhas/novos_produtos.xlsx` e cadastra cada produto no formulário |
| `03_extrair_estoque.py` | Passa por todas as páginas da tabela de estoque e salva tudo em `estoque_extraido.xlsx` |

```bash
python 01_login.py
```

A planilha tem **2 erros de propósito**: o `PRD-0005` já existe no sistema e o `PRD-1009`
é perecível, mas está sem validade. O site mostra a mensagem de erro e o script segue para o próximo.
