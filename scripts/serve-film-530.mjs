// Serve the static export for phone checks on the local network.
// Usage: node scripts/serve-film-530.mjs [port] [directory]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { networkInterfaces } from "node:os";

const root = resolve(process.argv[3] ?? "out");
const port = Number(process.argv[2] ?? 8530);
const types = new Map([
  [".html", "text/html; charset=utf-8"], [".js", "text/javascript; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"], [".css", "text/css; charset=utf-8"],
  [".json", "application/json; charset=utf-8"], [".svg", "image/svg+xml"],
  [".png", "image/png"], [".jpg", "image/jpeg"], [".jpeg", "image/jpeg"],
  [".webp", "image/webp"], [".ico", "image/x-icon"], [".woff2", "font/woff2"],
]);

createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
    const relative = pathname.replace(/^\/+/, "");
    let target = resolve(root, relative || "index.html");
    if (target !== root && !target.startsWith(root + sep)) throw new Error("outside root");
    try {
      if ((await stat(target)).isDirectory()) target = resolve(target, "index.html");
    } catch { /* return the original 404 below */ }
    const body = await readFile(target);
    response.writeHead(200, { "content-type": types.get(extname(target).toLowerCase()) ?? "application/octet-stream", "cache-control": "no-cache" });
    if (request.method === "HEAD") response.end(); else response.end(body);
  } catch (error) {
    const status = error?.code === "ENOENT" || error?.code === "ENOTDIR" ? 404 : 400;
    response.writeHead(status, { "content-type": "text/plain; charset=utf-8" });
    response.end(status === 404 ? "Not found" : "Bad request");
  }
}).listen(port, "0.0.0.0", () => {
  console.log(`Serving ${root} at http://0.0.0.0:${port}/`);
  const addresses = Object.values(networkInterfaces()).flatMap((items) => items ?? [])
    .filter((item) => !item.internal && (item.family === "IPv4" || item.family === 4))
    .map((item) => item.address);
  for (const address of new Set(addresses)) console.log(`Phone preview: http://${address}:${port}/ar/?film=530`);
  if (!addresses.length) console.log(`Phone preview: find this computer's LAN IP and open http://<LAN-IP>:${port}/ar/?film=530`);
});
