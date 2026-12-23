// Sort TSV rows by the second field, numeric-aware: digit runs
// compare by value at any length (leading zeros equal), other
// characters by code, a key that runs out first comes first,
// equal keys keep input order (Array.sort is stable).
import * as fs from "node:fs";
import * as path from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = fs.readdirSync(inDir).sort()[0];
const text = fs.readFileSync(path.join(inDir, name), "utf8");
const rows = text.split("\n");
if (rows.length && rows[rows.length - 1] === "") rows.pop();

function key(row: string): string {
  const first = row.indexOf("\t");
  const second = row.indexOf("\t", first + 1);
  return second < 0 ? row.slice(first + 1) : row.slice(first + 1, second);
}
const digit = (c: string) => c >= "0" && c <= "9";
function compare(a: string, b: string): number {
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (digit(a[i]) && digit(b[j])) {
      let x = i, y = j;
      while (x < a.length && digit(a[x])) x++;
      while (y < b.length && digit(b[y])) y++;
      const ra = a.slice(i, x).replace(/^0+/, "");
      const rb = b.slice(j, y).replace(/^0+/, "");
      if (ra.length !== rb.length) return ra.length - rb.length;
      if (ra !== rb) return ra < rb ? -1 : 1;
      i = x; j = y;
    } else {
      if (a[i] !== b[j]) return a.charCodeAt(i) - b.charCodeAt(j);
      i++; j++;
    }
  }
  return (a.length - i) - (b.length - j) > 0 ? 1
    : (a.length - i) - (b.length - j) < 0 ? -1 : 0;
}
const decorated = rows.map((row) => ({ row, k: key(row) }));
decorated.sort((p, q) => compare(p.k, q.k));
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, name.replace(/\.in$/, "") + ".out"),
  decorated.map((d) => d.row).join("\n") + (decorated.length ? "\n" : ""));
