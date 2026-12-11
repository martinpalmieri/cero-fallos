import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

// Use the image processor already installed for Next.js.
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const master = await readFile(new URL("./assets/brand-icon.svg", import.meta.url), "utf8");
const opaque = master.replace(' rx="8"', "");
// At this scale the outer stroke corners fit within the maskable 40% radius.
const maskable = opaque.replace("scale(1.38)", "scale(1.16)");
const publicDir = new URL("../public/", import.meta.url);

function rasterize(svg, size) {
  return sharp(Buffer.from(svg), { density: (72 * size) / 64 })
    .resize(size, size)
    .png({ palette: true })
    .toBuffer();
}

async function save(path, svg, size) {
  const png = await rasterize(svg, size);
  await writeFile(new URL(path, publicDir), png);
  return png;
}

const faviconFrames = [];
for (const size of [16, 32, 48, 64]) {
  const png = await save(`favicon-${size}.png`, master, size);
  if (size <= 48) faviconFrames.push({ size, png });
}

for (const size of [180, 192, 512]) {
  const png = await save(`favicon-${size}.png`, opaque, size);
  if (size === 180) {
    await writeFile(new URL("apple-touch-icon.png", publicDir), png);
  } else {
    await writeFile(new URL(`icons/icon-${size}.png`, publicDir), png);
    await save(`icons/maskable-${size}.png`, maskable, size);
  }
}

// ICO header and directory entries, followed by PNG-encoded frames.
const directory = Buffer.alloc(6 + 16 * faviconFrames.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(faviconFrames.length, 4);
let offset = directory.length;
faviconFrames.forEach(({ size, png }, index) => {
  const entry = 6 + 16 * index;
  directory[entry] = directory[entry + 1] = size;
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(png.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += png.length;
});
await writeFile(
  new URL("favicon.ico", publicDir),
  Buffer.concat([directory, ...faviconFrames.map(({ png }) => png)]),
);
