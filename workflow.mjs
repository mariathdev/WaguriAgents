// All amounts are integer cents. Agents propose data, never executable code.
export const ticket =
  "Frete grátis a partir de R$ 200,00. Abaixo disso, cobrar R$ 15,00.";
const valid = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 1_000_000;
function validate(rule) {
  if (
    !rule ||
    ![">", ">="].includes(rule.operator) ||
    !valid(rule.threshold) ||
    !valid(rule.fee)
  )
    throw new TypeError("Proposta inválida");
  const { operator, threshold, fee } = rule;
  return Object.freeze({ operator, threshold, fee });
}
export function freight(rule, total) {
  if (!valid(total)) throw new RangeError("Subtotal inválido");
  const free =
    rule.operator === ">" ? total > rule.threshold : total >= rule.threshold;
  return free ? 0 : rule.fee;
}
// The acceptance criteria are independent of both agents.
const examples = new Map([
  [0, 1500],
  [19999, 1500],
  [20000, 0],
  [20001, 0],
  [1000000, 0],
]);
function verify(rule, extra) {
  if (!Array.isArray(extra) || extra.length > 12 || !extra.every(valid))
    throw new TypeError("Casos inválidos");
  return [...new Set([...examples.keys(), ...extra])].map((total) => {
    const expected = examples.get(total) ?? (total < 20000 ? 1500 : 0);
    const actual = freight(rule, total);
    return { total, expected, actual, pass: expected === actual };
  });
}
export async function run({ dev, qa }, limit = 3) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 5)
    throw new RangeError("Limite inválido");
  const rounds = [];
  let feedback = null;
  for (let attempt = 1; attempt <= limit; attempt++) {
    const rule = validate(
      await dev({ ticket, feedback: structuredClone(feedback) }),
    );
    const extra = await qa({ ticket, rule });
    const tests = verify(rule, extra);
    const failures = tests.filter((t) => !t.pass);
    rounds.push({ attempt, rule, tests });
    if (!failures.length) return { status: "approved", rounds };
    feedback = { rule, failures };
  }
  return { status: "review", rounds };
}
// Reproducible teaching example. No model or network required.
export const simulation = {
  dev: ({ feedback }) => ({
    operator: feedback ? ">=" : ">",
    threshold: 20000,
    fee: 1500,
  }),
  qa: ({ rule }) => [
    rule.threshold - 1,
    rule.threshold,
    rule.threshold + 1,
    5000,
    35000,
  ],
};
