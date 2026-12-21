import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Longest palindromic substring length per line, exact bytes.
// Manacher radii (odd d1, even d2) computed straight on the raw
// bytes: no transformed string, no sentinel markers, so lines
// holding ^ # $ or spaces need no special casing at all.

let radii = new Int32Array(8192);

function longestInLine(bytes: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n < 2) return n;
  if (n > radii.length) radii = new Int32Array(n);
  let best = 1;
  let left = 0;
  let right = -1;
  for (let center = 0; center < n; center++) {
    let radius = center > right ? 1 : Math.min(radii[left + right - center], right - center + 1);
    while (
      center - radius >= 0 &&
      center + radius < n &&
      bytes[start + center - radius] === bytes[start + center + radius]
    ) radius++;
    radii[center] = radius;
    if (center + radius - 1 > right) {
      left = center - radius + 1;
      right = center + radius - 1;
    }
    const oddLength = radius * 2 - 1;
    if (oddLength > best) best = oddLength;
  }
  left = 0;
  right = -1;
  for (let center = 0; center < n; center++) {
    let radius = center > right ? 0 : Math.min(radii[left + right - center + 1], right - center + 1);
    while (
      center - radius - 1 >= 0 &&
      center + radius < n &&
      bytes[start + center - radius - 1] === bytes[start + center + radius]
    ) radius++;
    radii[center] = radius;
    if (center + radius - 1 > right) {
      left = center - radius;
      right = center + radius - 1;
    }
    const evenLength = radius * 2;
    if (evenLength > best) best = evenLength;
  }
  return best;
}

const inputDir = process.env.PALINDROME_INPUT_DIR ?? "/input";
const outputDir = process.env.PALINDROME_OUTPUT_DIR ?? "/output";
const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputName) throw new Error("no .in file in input directory");
const data = readFileSync(join(inputDir, inputName));

const answers: string[] = [];
let lineStart = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) {
    answers.push(String(longestInLine(data, lineStart, i)));
    lineStart = i + 1;
  }
}
if (lineStart < data.length) {
  answers.push(String(longestInLine(data, lineStart, data.length)));
}

mkdirSync(outputDir, { recursive: true });
const outputName = inputName.slice(0, -3) + ".out";
writeFileSync(join(outputDir, outputName), answers.join("\n") + "\n");
