/* Demonstração do Furlan Dashboard. Todos os dados são inventados e gerados no próprio navegador. */
"use strict";

const CANAIS = [
  { id: "ml", nome: "Mercado Livre", parte: 0.45, ticket: 180 },
  { id: "site", nome: "Nuvemshop", parte: 0.35, ticket: 210 },
  { id: "amz", nome: "Amazon", parte: 0.20, ticket: 165 },
];

const PEDIDOS = [
  { codigo: "DEMO-1001", canal: 0, produto: "Produto exemplo A", tamanho: "M", qtd: 1 },
  { codigo: "DEMO-1002", canal: 1, produto: "Produto exemplo B", tamanho: "G", qtd: 2 },
  { codigo: "DEMO-1003", canal: 2, produto: "Produto exemplo C", tamanho: "P", qtd: 1 },
  { codigo: "DEMO-1004", canal: 0, produto: "Produto exemplo D", tamanho: "M", qtd: 1 },
  { codigo: "DEMO-1005", canal: 1, produto: "Produto exemplo A", tamanho: "GG", qtd: 1 },
];

const ESTOQUE = [
  ["Produto exemplo A", 14, 22, 9],
  ["Produto exemplo B", 3, 11, 7],
  ["Produto exemplo C", 18, 2, 12],
  ["Produto exemplo D", 8, 16, 4],
];

const separados = new Set();
let tela = "visao";
let dias = 30;

const dinheiro = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

/* Série diária inventada, sempre igual para o mesmo período. */
const serie = (n) => Array.from({ length: n }, (_, i) =>
  Math.round(900 + 260 * Math.sin(i / 2.3) + 170 * Math.sin(i / 5.1 + 1) + (i / n) * 380));

function resumo() {
  const valores = serie(dias);
  const total = valores.reduce((a, b) => a + b, 0);
  const canais = CANAIS.map((c) => {
    const valor = Math.round(total * c.parte);
    return { ...c, valor, pedidos: Math.round(valor / c.ticket) };
  });
  return { valores, total, canais, pedidos: canais.reduce((a, c) => a + c.pedidos, 0) };
}

const nomeCanal = (c) => `<span class="${c.id}"><span class="ponto"></span>${c.nome}</span>`;

function grafico(valores) {
  const max = Math.max(...valores);
  const pontos = valores.map((v, i) => `${(i / (valores.length - 1)) * 1000},${190 - (v / max) * 175}`);
  const linha = "M" + pontos.join(" L");
  return `<svg class="grafico" viewBox="0 0 1000 190" preserveAspectRatio="none" role="img" aria-label="Gráfico fictício de faturamento diário">
    <path class="area" d="${linha} L1000,190 L0,190 Z"/><path d="${linha}"/></svg>`;
}

const TELAS = {
  visao() {
    const r = resumo();
    return `<p class="total">Faturamento fictício nos últimos ${dias} dias</p>
      <p class="total-valor numero">${dinheiro(r.total)}</p>
      <div class="canais">${r.canais.map((c) => `<div class="cartao canal ${c.id}">
        ${nomeCanal(c)}<span class="numero">${dinheiro(c.valor)}</span>
        <small>${Math.round(c.parte * 100)}% do total, ${c.pedidos} pedidos</small></div>`).join("")}</div>
      <div class="canais">
        <div class="cartao"><small>Pedidos</small><span class="numero">${r.pedidos}</span></div>
        <div class="cartao"><small>Peças vendidas</small><span class="numero">${Math.round(r.pedidos * 1.4)}</span></div>
        <div class="cartao"><small>Ticket médio</small><span class="numero">${dinheiro(r.total / r.pedidos)}</span></div>
      </div>
      ${grafico(r.valores)}`;
  },

  pedidos() {
    const faltam = PEDIDOS.length - separados.size;
    return `<p class="total">Pedidos fictícios a separar: <strong>${faltam}</strong></p>
      <div class="rolagem"><table>
      <thead><tr><th>Pedido</th><th>Canal</th><th>Produto</th><th>Tamanho</th><th>Qtd.</th><th class="direita">Separação</th></tr></thead>
      <tbody>${PEDIDOS.map((p) => `<tr><td>${p.codigo}</td><td>${nomeCanal(CANAIS[p.canal])}</td><td>${p.produto}</td>
        <td>${p.tamanho}</td><td>${p.qtd}</td><td class="direita"><button type="button" class="botao" data-pedido="${p.codigo}"
        aria-pressed="${separados.has(p.codigo)}">${separados.has(p.codigo) ? "Separado" : "Marcar"}</button></td></tr>`).join("")}</tbody>
      </table></div>
      <p class="nota">A marcação vale só nesta demonstração e some ao recarregar a página.</p>`;
  },

  relatorios() {
    const r = resumo();
    return `<p class="total">Relatório fictício por canal, últimos ${dias} dias</p>
      <div class="rolagem"><table>
      <thead><tr><th>Canal</th><th class="direita">Faturamento</th><th class="direita">Pedidos</th><th class="direita">Ticket médio</th></tr></thead>
      <tbody>${r.canais.map((c) => `<tr><td>${nomeCanal(c)}</td><td class="direita">${dinheiro(c.valor)}</td>
        <td class="direita">${c.pedidos}</td><td class="direita">${dinheiro(c.valor / c.pedidos)}</td></tr>`).join("")}</tbody>
      </table></div>`;
  },

  estoque() {
    return `<p class="total"><span class="selo planejado">Planejado</span> Maquete de como o controle de estoque poderá ficar.</p>
      <div class="rolagem"><table>
      <thead><tr><th>Produto</th><th class="direita">P</th><th class="direita">M</th><th class="direita">G</th></tr></thead>
      <tbody>${ESTOQUE.map(([nome, ...saldos]) => `<tr><td>${nome}</td>${saldos.map((s) =>
        `<td class="direita">${s}${s < 5 ? " (repor)" : ""}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>
      <p class="nota">Esta funcionalidade ainda não existe no aplicativo.</p>`;
  },
};

function desenhar() {
  document.getElementById("tela").innerHTML = TELAS[tela]();
  document.getElementById("periodos").hidden = !(tela === "visao" || tela === "relatorios");
  document.querySelectorAll("[data-tela]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tela === tela));
  document.querySelectorAll("[data-dias]").forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.dias) === dias));
}

document.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button");
  if (!botao) return;
  const { tela: novaTela, dias: novosDias, pedido } = botao.dataset;
  if (novaTela) tela = novaTela;
  if (novosDias) dias = Number(novosDias);
  if (pedido && !separados.delete(pedido)) separados.add(pedido);
  desenhar();
  if (pedido) document.querySelector(`[data-pedido="${pedido}"]`).focus();
});

desenhar();
