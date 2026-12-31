// Two independent, stateless calls per round. Only the ticket, rule and
// failing examples cross the boundary between the orchestrator and the model.
export function localAgents(model, request = fetch) {
  async function ask(system, input) {
    const response = await request("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(90000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        format: "json",
        options: { temperature: 0 },
        messages: [
          { role: "system", content: system },
          { role: "user", content: JSON.stringify(input) },
        ],
      }),
    });
    if (!response.ok)
      throw new Error("Modelo local indisponível (" + response.status + ")");
    const data = await response.json();
    return JSON.parse(data.message.content);
  }
  return {
    dev: (input) =>
      ask(
        'Implemente a regra de frete. Responda em JSON com operator (">" ou ">="), threshold (limite em centavos) e fee (frete em centavos). Use inteiros. Se houver feedback, corrija a regra.',
        input,
      ),
    qa: async (input) =>
      (
        await ask(
          "Revise como QA. Proponha casos de fronteira e valores comuns para testar a regra. Retorne JSON com totals, uma lista de até 12 subtotais inteiros em centavos entre 0 e 1000000.",
          input,
        )
      ).totals,
  };
}
