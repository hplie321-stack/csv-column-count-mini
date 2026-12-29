// CSV column count: per line, report how many fields it holds under the
// brief's scanner, taken literally:
//   - A double-quote toggles the in-quotes flag wherever it stands,
//     EXCEPT a double-quote immediately followed by another double-quote
//     while inside quotes consumes both as one literal quote (flag stays).
//   - A comma while the flag is off ends a field; field count per line is
//     1 + (commas outside quotes). Empty fields and empty lines count.
//   - The flag resets at every LF. Only LF ends a line; only U+0022 and
//     U+002C mean anything (no backslash escapes, no other quote chars).
// Scanning raw bytes is exact: '"' and ',' and '\n' are ASCII and never
// occur inside a multi-byte UTF-8 sequence, so BOM/NUL/emoji/other-script
// commas or quotes are naturally inert. O(n) time, O(lines) output.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const name = readdirSync("/input")[0];
const buf = readFileSync("/input/" + name);
const len = buf.length;

const counts: number[] = [];
let fields = 1;
let inQuotes = false;

for (let i = 0; i < len; i++) {
  const c = buf[i];
  if (c === 34) { // '"'
    if (inQuotes && buf[i + 1] === 34) {
      i++; // escaped quote: consume both, flag stays on
    } else {
      inQuotes = !inQuotes;
    }
  } else if (c === 44) { // ','
    if (!inQuotes) fields++;
  } else if (c === 10) { // '\n'
    counts.push(fields);
    fields = 1;
    inQuotes = false;
  }
}
// Spec guarantees a trailing LF; if the last line lacks one, it still
// counts as a line. An empty file has no lines and yields empty output.
if (len > 0 && buf[len - 1] !== 10) counts.push(fields);

writeFileSync(
  "/output/" + name.slice(0, -2) + "out",
  counts.length ? counts.join("\n") + "\n" : "",
);
