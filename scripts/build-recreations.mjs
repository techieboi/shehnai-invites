import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const publicDir = join(root, "public");
const designs = JSON.parse(readFileSync(join(publicDir, "invites/recreations.json"), "utf8"));
const templatePath = join(publicDir, "invites/walk-ram-mandir/index.html");
const template = readFileSync(templatePath, "utf8");

for (const design of designs) {
  for (const asset of [design.sample, design.poster, design.videoPoster, design.video].filter(Boolean)) {
    if (/^https?:\/\//i.test(asset)) continue;
    const assetPath = join(publicDir, asset.replace(/^\//, ""));
    if (!assetPath.startsWith(publicDir) || !readFileSync(assetPath).length) {
      throw new Error(`Missing recreation asset for ${design.slug}: ${asset}`);
    }
  }
  if (!/^https?:\/\//i.test(design.sample)) {
    const samplePath = join(publicDir, design.sample.replace(/^\//, ""));
    let sampleHtml = readFileSync(samplePath, "utf8");
    if (!sampleHtml.includes("local-assets.js")) {
      sampleHtml = sampleHtml.replace("</head>", '<script src="./local-assets.js"></script></head>');
      writeFileSync(samplePath, sampleHtml);
    }
  }
  const output = join(publicDir, "invites", design.slug, "index.html");
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, template.replace('data-recreation="walk-ram-mandir"', `data-recreation="${design.slug}"`));
}

console.log(`Built ${designs.length} recreation package pages.`);
