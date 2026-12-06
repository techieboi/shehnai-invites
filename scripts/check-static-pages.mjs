import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const publicFiles = new URL("../public/", import.meta.url);
const root = new URL("../", import.meta.url);
const inlineChunks = /self\.__next_f\.push\((\[1,.*?\])\)<\/script>/gs;
const header = /[0-9a-f]*:/y;
const sizedRecord = /[TAOoUSsLlGgMmV]([0-9a-f]+),/y;

function checkStream(stream) {
  // Latin-1 maps one character to one byte, even when a record contains UTF-8 text.
  const bytes = stream.toString("latin1");
  let offset = 0;
  while (offset < bytes.length) {
    header.lastIndex = offset;
    if (!header.test(bytes)) throw new Error(`invalid record header at byte ${offset}`);
    // Empty IDs are used for resource hints, but must not hide an oversized record.
    if (header.lastIndex === offset + 1 && !bytes.startsWith("HL[", header.lastIndex)) {
      throw new Error(`invalid record header at byte ${offset}`);
    }
    sizedRecord.lastIndex = header.lastIndex;
    const sized = sizedRecord.exec(bytes);
    if (sized) {
      const end = sizedRecord.lastIndex + Number.parseInt(sized[1], 16);
      if (end > bytes.length) throw new Error(`truncated record at byte ${offset}`);
      offset = end;
    } else {
      const newline = bytes.indexOf("\n", header.lastIndex);
      if (newline < 0) throw new Error(`unterminated record at byte ${offset}`);
      offset = newline + 1;
    }
  }
}

let checked = 0;
for (const file of readdirSync(publicFiles, { recursive: true, withFileTypes: true })) {
  if (!file.isFile() || !file.name.endsWith(".html")) continue;
  const path = join(file.parentPath, file.name);
  const html = readFileSync(path, "utf8");
  try {
    const chunks = Array.from(html.matchAll(inlineChunks), match => JSON.parse(match[1])[1]);
    if (!chunks.length) continue;
    checkStream(Buffer.from(chunks.join(""), "utf8"));
    checked++;
  } catch (error) {
    throw new Error(`${relative(root.pathname, path)} has invalid React data: ${error.message}`);
  }
}
if (!checked) throw new Error("No static page records were found");
console.log(`Checked React data in ${checked} pages.`);
