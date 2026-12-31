import test from "node:test";
import assert from "node:assert/strict";
import { run, simulation, freight } from "./workflow.mjs";
import { localAgents } from "./local.mjs";
test("QA reproduz a falha no limite e devolve apenas um caso ao DEV", async () => {
  const seen = [];
  const result = await run({
    ...simulation,
    dev: (input) => {
      seen.push(input);
      return simulation.dev(input);
    },
  });
  assert.equal(result.status, "approved");
  assert.equal(result.rounds.length, 2);
  assert.deepEqual(seen[1].feedback.failures, [
    { total: 20000, expected: 0, actual: 1500, pass: false },
  ]);
  assert.equal(result.rounds[1].tests.length, 7);
  assert.ok(result.rounds[1].tests.every((t) => t.pass));
});
test("QA não pode omitir os critérios obrigatórios", async () => {
  const r = await run({ dev: () => simulation.dev({}), qa: () => [] }, 2);
  assert.equal(r.status, "review");
  assert.equal(r.rounds.length, 2);
  assert.equal(r.rounds[0].tests.length, 5);
});
test("qualquer regra correta pode passar na primeira rodada", async () => {
  const r = await run({
    dev: () => simulation.dev({ feedback: true }),
    qa: () => [50000],
  });
  assert.equal(r.status, "approved");
  assert.equal(r.rounds.length, 1);
});
test("todos os subtotais até R$ 500 respeitam a faixa corrigida", () => {
  const fixed = simulation.dev({ feedback: true });
  for (let n = 0; n <= 50000; n++)
    assert.equal(freight(fixed, n), n < 20000 ? 1500 : 0);
});
test("entradas fora do contrato interrompem o ciclo", async () => {
  for (const total of [-1, 0.9, "0", 1000001, NaN])
    assert.throws(() => freight({}, total), RangeError);
  await assert.rejects(
    run({ ...simulation, dev: () => ({ operator: "eval" }) }),
    TypeError,
  );
  await assert.rejects(
    run({ ...simulation, qa: () => Array(13).fill(1) }),
    TypeError,
  );
  await assert.rejects(run(simulation, 0), RangeError);
});
test("adaptador local separa contextos e encaminha a falha", async () => {
  const messages = [];
  const fake = async (url, options) => {
    assert.equal(url, "http://127.0.0.1:11434/api/chat");
    const {
      messages: [role, user],
    } = JSON.parse(options.body);
    const input = JSON.parse(user.content);
    messages.push(input);
    const answer = role.content.includes("QA")
      ? { totals: [10] }
      : simulation.dev(input);
    return Response.json({ message: { content: JSON.stringify(answer) } });
  };
  const result = await run(localAgents("teste", fake));
  assert.equal(result.status, "approved");
  assert.equal(messages.length, 4);
  assert.equal(messages[2].feedback.failures[0].total, 20000);
  assert.ok(!("feedback" in messages[3]));
});
test("modelo indisponível nunca gera aprovação", async () => {
  await assert.rejects(
    run(localAgents("teste", async () => new Response(null, { status: 503 }))),
    /503/,
  );
});
