import { mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const RESULTS_DIR = path.join(ROOT, "results");

export function writeResults(name: string, json: Record<string, unknown>, markdown: string) {
  mkdirSync(RESULTS_DIR, { recursive: true });
  const stamped = { runDate: new Date().toISOString().slice(0, 10), machine: machine(), ...json };
  writeFileSync(path.join(RESULTS_DIR, `${name}.json`), JSON.stringify(stamped, null, 1));
  writeFileSync(path.join(RESULTS_DIR, `${name}.md`), markdown.trimEnd() + "\n");
  console.log(`\nWrote results/${name}.md and results/${name}.json`);
}

export function machine() {
  const cpu = os.cpus()[0]?.model ?? "unknown CPU";
  return `${cpu}, ${os.cpus().length} cores, Node ${process.version}`;
}

export function parseArgs(argv = process.argv.slice(2)): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const [k, v] = a.slice(2).split("=");
    if (v !== undefined) out[k] = v;
    else if (argv[i + 1] && !argv[i + 1].startsWith("--")) out[k] = argv[++i];
    else out[k] = "true";
  }
  return out;
}

export const fmt = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : "–");
export const pct = (x: number, d = 1) => (Number.isFinite(x) ? `${(x * 100).toFixed(d)}%` : "–");

export function mdTable(headers: string[], rows: (string | number)[][]): string {
  const line = (cells: (string | number)[]) => `| ${cells.join(" | ")} |`;
  return [line(headers), line(headers.map(() => "---")), ...rows.map(line)].join("\n");
}

export function progress(label: string, i: number, n: number, t0: number) {
  const el = (Date.now() - t0) / 1000;
  const eta = i > 0 ? (el / i) * (n - i) : NaN;
  process.stdout.write(`\r${label} ${i}/${n}  ${el.toFixed(0)} s elapsed, ~${Number.isFinite(eta) ? eta.toFixed(0) : "?"} s left   `);
  if (i === n) process.stdout.write("\n");
}
