import { spawn } from "node:child_process";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const output = path.join(root, "dist-pages");
const basePath = "/Geometry-Lab";

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

const server = spawn("npm", ["run", "start"], {
  cwd: root,
  stdio: "ignore",
  env: { ...process.env, CI: "1" },
});

let html = "";
for (let attempt = 0; attempt < 60; attempt += 1) {
  await new Promise((resolve) => setTimeout(resolve, 500));
  try {
    const response = await fetch("http://127.0.0.1:8787/");
    if (response.ok) {
      html = await response.text();
      break;
    }
  } catch {
    // Wait for Wrangler to finish starting.
  }
}

if (!html) {
  server.kill("SIGTERM");
  throw new Error("The production preview did not become ready.");
}

await cp(path.join(root, "dist/client"), output, { recursive: true });
await writeFile(path.join(output, "index.html"), html
  .replaceAll('="/', `="${basePath}/`)
  .replaceAll("='/", `='${basePath}/`)
  .replaceAll('href="/', `href="${basePath}/`)
  .replaceAll('src="/', `src="${basePath}/`)
  .replaceAll('url(/', `url(${basePath}/`)
  .replaceAll('url("/', `url("${basePath}/`)
  .replaceAll('url(\'/', `url('${basePath}/`)
  .replaceAll("`/_next/", `\`${basePath}/_next/`)
  .replaceAll("\"/_next/", `"${basePath}/_next/`));

await writeFile(path.join(output, ".nojekyll"), "");

const queue = [output];
while (queue.length) {
  const directory = queue.pop();
  const { readdir } = await import("node:fs/promises");
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) queue.push(entryPath);
    if (entry.isFile() && /\.(css|js|html)$/.test(entry.name)) {
      let content = await readFile(entryPath, "utf8");
      content = content
        .replaceAll('url(/', `url(${basePath}/`)
        .replaceAll('url("/', `url("${basePath}/`)
        .replaceAll('"/_next/', `"${basePath}/_next/`)
        .replaceAll("'/_next/", `'${basePath}/_next/`);
      await writeFile(entryPath, content);
    }
  }
}

server.kill("SIGTERM");
