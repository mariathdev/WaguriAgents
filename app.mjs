import { ticket, run, simulation } from "./workflow.mjs";
const { rounds } = await run(simulation);
const $ = (s) => document.querySelector(s);
const tabs = document.querySelectorAll("nav button");
const price = (n) =>
  (n / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
$("#ticket").textContent = ticket;
function draw(index) {
  const { rule, tests } = rounds[index];
  const failed = tests.find((t) => !t.pass);
  tabs.forEach((tab, i) =>
    tab.setAttribute("aria-pressed", String(i === index)),
  );
  $("code").textContent =
    "subtotal " +
    rule.operator +
    " " +
    price(rule.threshold) +
    "\n  ? " +
    price(0) +
    "\n  : " +
    price(rule.fee);
  $("h2").textContent = failed ? "Correção solicitada" : "Entrega aprovada";
  $("#reason").textContent = failed
    ? "Em uma compra de " +
      price(failed.total) +
      ", o cliente ainda paga " +
      price(failed.actual) +
      ". O limite precisa incluir esse valor."
    : "A nova regra inclui compras de R$ 200,00. Todos os " +
      tests.length +
      " casos passaram, inclusive o centavo abaixo do limite.";
  $("#step").textContent = failed ? "Ver correção →" : "← Rever falha";
  $("#step").onclick = () => draw(1 - index);
  $("tbody").replaceChildren();
  for (const t of [...tests].sort((a, b) => a.total - b.total)) {
    const tr = $("tbody").insertRow();
    if (!t.pass) tr.className = "error";
    for (const v of [
      price(t.total),
      price(t.expected),
      price(t.actual),
      t.pass ? "Passou" : "Falhou",
    ])
      tr.insertCell().textContent = v;
  }
}
tabs.forEach((tab, index) => (tab.onclick = () => draw(index)));
draw(0);
