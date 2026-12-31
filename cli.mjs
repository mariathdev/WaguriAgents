import { run, simulation } from "./workflow.mjs";
import { localAgents } from "./local.mjs";

const model = process.argv[2];
const result = await run(model ? localAgents(model) : simulation);
console.log(
  JSON.stringify({ mode: model ? "local" : "simulation", ...result }, null, 2),
);
if (result.status !== "approved") process.exitCode = 1;
