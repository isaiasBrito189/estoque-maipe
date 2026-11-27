// =====================================================================
// PythonLab Estoque — lógica do site (tudo roda no navegador)
// Os produtos novos ficam no localStorage; o login fica no sessionStorage.
// =====================================================================

const CHAVE_EXTRAS = "pythonlab_produtos_extras";
const CHAVE_LOGIN = "pythonlab_usuario";
const USUARIO_CORRETO = "aluno";
const SENHA_CORRETA = "maipe2026";
const LIMITE_BAIXO = 10;
const CATEGORIAS = ["Alimentos", "Bebidas", "Limpeza", "Higiene", "Papelaria", "Eletrônicos"];

// ---------- Dados ----------
function carregarExtras() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_EXTRAS)) || [];
  } catch (e) {
    return [];
  }
}

function salvarExtras(lista) {
  localStorage.setItem(CHAVE_EXTRAS, JSON.stringify(lista));
}

function todosProdutos() {
  return PRODUTOS_INICIAIS.concat(carregarExtras());
}

function statusDe(produto) {
  return produto.quantidade < LIMITE_BAIXO ? "Baixo" : "OK";
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function el(tag, texto, classe) {
  const e = document.createElement(tag);
  if (texto !== undefined) e.textContent = texto;
  if (classe) e.className = classe;
  return e;
}

// ---------- Login ----------
function usuarioLogado() {
  return sessionStorage.getItem(CHAVE_LOGIN);
}

function exigirLogin() {
  if (!usuarioLogado()) {
    window.location.href = "index.html";
    return false;
  }
  const span = document.getElementById("usuario-logado");
  if (span) span.textContent = "👤 " + usuarioLogado();
  const sair = document.getElementById("btn-sair");
  if (sair) {
    sair.addEventListener("click", () => {
      sessionStorage.removeItem(CHAVE_LOGIN);
      window.location.href = "index.html";
    });
  }
  return true;
}

function iniciarLogin() {
  const form = document.getElementById("form-login");
  const erro = document.getElementById("erro-login");
  const botao = document.getElementById("btn-entrar");

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const usuario = document.getElementById("usuario").value.trim();
    const senha = document.getElementById("senha").value;
    erro.classList.add("escondido");

    if (usuario === USUARIO_CORRETO && senha === SENHA_CORRETA) {
      botao.disabled = true;
      botao.textContent = "Entrando...";
      sessionStorage.setItem(CHAVE_LOGIN, usuario);
      setTimeout(() => (window.location.href = "painel.html"), 500);
    } else {
      erro.classList.remove("escondido");
    }
  });
}

// ---------- Painel ----------
function iniciarPainel() {
  const produtos = todosProdutos();
  const unidades = produtos.reduce((soma, p) => soma + p.quantidade, 0);
  const valor = produtos.reduce((soma, p) => soma + p.quantidade * p.preco, 0);
  const baixo = produtos.filter((p) => statusDe(p) === "Baixo").length;

  document.getElementById("ind-total").textContent = produtos.length;
  document.getElementById("ind-unidades").textContent = unidades.toLocaleString("pt-BR");
  document.getElementById("ind-valor").textContent = formatarMoeda(valor);
  document.getElementById("ind-baixo").textContent = baixo;

  const extras = carregarExtras().length;
  document.getElementById("info-extras").textContent =
    extras === 0
      ? "Você ainda não cadastrou produtos neste navegador."
      : `Você cadastrou ${extras} produto(s) neste navegador.`;

  const botao = document.getElementById("btn-restaurar");
  let confirmando = false;
  botao.addEventListener("click", () => {
    if (!confirmando) {
      confirmando = true;
      botao.textContent = "Clique de novo para confirmar";
      setTimeout(() => {
        confirmando = false;
        botao.textContent = "Restaurar dados originais";
      }, 4000);
      return;
    }
    localStorage.removeItem(CHAVE_EXTRAS);
    window.location.reload();
  });
}

// ---------- Cadastro ----------
function validarData(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!m) return false;
  const dia = +m[1], mes = +m[2], ano = +m[3];
  const d = new Date(ano, mes - 1, dia);
  return d.getFullYear() === ano && d.getMonth() === mes - 1 && d.getDate() === dia;
}

function renderizarRecentes() {
  const lista = document.getElementById("lista-recentes");
  lista.innerHTML = "";
  const extras = carregarExtras().slice(-5).reverse();
  if (extras.length === 0) {
    lista.appendChild(el("li", "Nenhum produto cadastrado ainda.", "sub"));
    return;
  }
  extras.forEach((p) => {
    const li = el("li");
    li.appendChild(el("strong", p.codigo));
    li.appendChild(document.createTextNode(` · ${p.nome} (${p.quantidade} ${p.unidade})`));
    lista.appendChild(li);
  });
}

function iniciarCadastro() {
  const form = document.getElementById("form-produto");
  const mensagem = document.getElementById("mensagem");
  const carregando = document.getElementById("carregando");
  const botao = document.getElementById("btn-salvar");
  renderizarRecentes();

  function mostrar(tipo, texto) {
    mensagem.className = "alerta " + tipo;
    mensagem.textContent = texto;
  }

  form.addEventListener("reset", () => mensagem.classList.add("escondido"));

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const dados = {
      codigo: document.getElementById("codigo").value.trim().toUpperCase(),
      nome: document.getElementById("nome").value.trim(),
      categoria: document.getElementById("categoria").value,
      fornecedor: document.getElementById("fornecedor").value.trim(),
      quantidadeTexto: document.getElementById("quantidade").value.trim(),
      precoTexto: document.getElementById("preco").value.trim().replace(/\s|R\$/g, ""),
      unidade: (document.querySelector("input[name='unidade']:checked") || {}).value,
      validade: document.getElementById("validade").value.trim(),
      perecivel: document.getElementById("perecivel").checked,
    };

    // Validação
    let erro = null;
    const quantidade = Number(dados.quantidadeTexto);
    let precoNormalizado = dados.precoTexto;
    if (precoNormalizado.includes(",")) precoNormalizado = precoNormalizado.replace(/\./g, "").replace(",", ".");
    const preco = Number(precoNormalizado);

    if (!/^PRD-\d{4}$/.test(dados.codigo)) erro = "Código inválido. Use o formato PRD-0000 (ex.: PRD-1001).";
    else if (todosProdutos().some((p) => p.codigo === dados.codigo)) erro = `O código ${dados.codigo} já está cadastrado.`;
    else if (dados.nome.length < 3) erro = "Informe o nome do produto (mínimo 3 letras).";
    else if (!CATEGORIAS.includes(dados.categoria)) erro = "Selecione uma categoria.";
    else if (!dados.fornecedor) erro = "Informe o fornecedor.";
    else if (dados.quantidadeTexto === "" || !Number.isInteger(quantidade) || quantidade < 0) erro = "Quantidade deve ser um número inteiro maior ou igual a 0.";
    else if (dados.precoTexto === "" || !isFinite(preco) || preco <= 0) erro = "Preço inválido. Exemplo: 12,50";
    else if (!["un", "cx", "kg"].includes(dados.unidade)) erro = "Escolha a unidade.";
    else if (dados.validade && !validarData(dados.validade)) erro = "Validade inválida. Use dd/mm/aaaa.";
    else if (dados.perecivel && !dados.validade) erro = "Produto perecível precisa de data de validade.";

    // Simula o tempo de resposta de um servidor (bom para treinar esperas!)
    mensagem.classList.add("escondido");
    carregando.classList.remove("escondido");
    botao.disabled = true;

    setTimeout(() => {
      carregando.classList.add("escondido");
      botao.disabled = false;

      if (erro) {
        mostrar("erro", erro);
        return;
      }

      const extras = carregarExtras();
      const proximoId = Math.max(...todosProdutos().map((p) => p.id)) + 1;
      extras.push({
        id: proximoId,
        codigo: dados.codigo,
        nome: dados.nome,
        categoria: dados.categoria,
        quantidade: quantidade,
        unidade: dados.unidade,
        preco: Math.round(preco * 100) / 100,
        fornecedor: dados.fornecedor,
        validade: dados.validade,
        perecivel: dados.perecivel,
        novo: true,
      });
      salvarExtras(extras);

      form.reset();
      mostrar("sucesso", `Produto ${dados.codigo} cadastrado com sucesso!`);
      renderizarRecentes();
      document.getElementById("codigo").focus();
    }, 800);
  });
}

// ---------- Estoque ----------
function iniciarEstoque() {
  const corpo = document.getElementById("corpo-tabela");
  const busca = document.getElementById("busca");
  const filtroCategoria = document.getElementById("filtro-categoria");
  const filtroStatus = document.getElementById("filtro-status");
  const porPagina = document.getElementById("itens-por-pagina");
  const info = document.getElementById("info-pagina");
  const anterior = document.getElementById("btn-anterior");
  const proxima = document.getElementById("btn-proxima");
  let pagina = 1;

  function filtrados() {
    const termo = busca.value.trim().toLowerCase();
    return todosProdutos().filter((p) => {
      const texto = `${p.codigo} ${p.nome} ${p.fornecedor}`.toLowerCase();
      return (
        (!termo || texto.includes(termo)) &&
        (!filtroCategoria.value || p.categoria === filtroCategoria.value) &&
        (!filtroStatus.value || statusDe(p) === filtroStatus.value)
      );
    });
  }

  function renderizar() {
    const lista = filtrados();
    const tamanho = Number(porPagina.value);
    const totalPaginas = Math.max(1, Math.ceil(lista.length / tamanho));
    if (pagina > totalPaginas) pagina = totalPaginas;
    const inicio = (pagina - 1) * tamanho;
    const fatia = lista.slice(inicio, inicio + tamanho);

    corpo.innerHTML = "";
    if (fatia.length === 0) {
      const tr = el("tr");
      const td = el("td", "Nenhum produto encontrado.", "vazio");
      td.colSpan = 10;
      tr.appendChild(td);
      corpo.appendChild(tr);
    }

    fatia.forEach((p) => {
      const tr = el("tr", undefined, "linha-produto" + (p.novo ? " novo" : ""));
      tr.dataset.id = p.id;
      const status = statusDe(p);
      const celulas = [
        ["id", p.id], ["codigo", p.codigo], ["nome", p.nome], ["categoria", p.categoria],
        ["quantidade", p.quantidade], ["unidade", p.unidade], ["preco", formatarMoeda(p.preco)],
        ["fornecedor", p.fornecedor], ["validade", p.validade || "-"],
      ];
      celulas.forEach(([classe, valor]) => tr.appendChild(el("td", String(valor), classe)));
      const tdStatus = el("td", undefined, "status");
      tdStatus.appendChild(el("span", status, "tag tag-" + status.toLowerCase()));
      tr.appendChild(tdStatus);
      corpo.appendChild(tr);
    });

    info.textContent = `Página ${pagina} de ${totalPaginas} · ${lista.length} produto(s)`;
    anterior.disabled = pagina <= 1;
    proxima.disabled = pagina >= totalPaginas;
  }

  [busca, filtroCategoria, filtroStatus, porPagina].forEach((campo) =>
    campo.addEventListener("input", () => { pagina = 1; renderizar(); })
  );
  anterior.addEventListener("click", () => { pagina--; renderizar(); });
  proxima.addEventListener("click", () => { pagina++; renderizar(); });

  document.getElementById("btn-exportar").addEventListener("click", () => {
    const cabecalho = ["id", "codigo", "nome", "categoria", "quantidade", "unidade", "preco", "fornecedor", "validade", "status"];
    const linhas = filtrados().map((p) =>
      [p.id, p.codigo, p.nome, p.categoria, p.quantidade, p.unidade, p.preco.toFixed(2).replace(".", ","), p.fornecedor, p.validade, statusDe(p)]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";")
    );
    const csv = "﻿" + [cabecalho.join(";")].concat(linhas).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "estoque.csv";
    link.click();
  });

  renderizar();
}

// ---------- Inicialização ----------
document.addEventListener("DOMContentLoaded", () => {
  const pagina = document.body.dataset.pagina;
  if (pagina === "login") {
    if (usuarioLogado()) window.location.href = "painel.html";
    else iniciarLogin();
    return;
  }
  if (!exigirLogin()) return;
  if (pagina === "painel") iniciarPainel();
  if (pagina === "cadastro") iniciarCadastro();
  if (pagina === "estoque") iniciarEstoque();
});
