import fs from 'node:fs';
import path from 'node:path';

const graderMode = process.argv.length < 3;
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const inputPath = graderMode
  ? path.join(inputDir, fs.readdirSync(inputDir).find((name) => name.endsWith('.in')) ?? 'input.in')
  : process.argv[2];
const input = fs.readFileSync(inputPath);

let output = Buffer.alloc(0);
if (input.length > 0) {
  const lines = [];
  let start = 0;
  for (let i = 0; i < input.length; i++) {
    if (input[i] === 0x0a) {
      lines.push(input.subarray(start, i));
      start = i + 1;
    }
  }
  if (start < input.length) lines.push(input.subarray(start));

  const endsWithLf = input[input.length - 1] === 0x0a;
  output = Buffer.allocUnsafe(input.length + (endsWithLf ? 0 : 1));
  let offset = 0;
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    line.copy(output, offset);
    offset += line.length;
    output[offset++] = 0x0a;
  }
}

if (graderMode) {
  const inputName = path.basename(inputPath).replace(/\.in$/, '');
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, inputName + '.out'), output);
} else {
  process.stdout.write(output);
}
