// Local preview only: serves the static site and fakes /api/subscribe.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
const root = new URL("..", import.meta.url).pathname;
const types = { ".html":"text/html", ".css":"text/css", ".js":"text/javascript", ".png":"image/png", ".jpg":"image/jpeg", ".svg":"image/svg+xml", ".webp":"image/webp", ".woff2":"font/woff2" };
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/api/subscribe") {
    let b = ""; for await (const c of req) b += c;
    console.log("subscribe (mock):", b);
    res.writeHead(200, {"Content-Type":"application/json"}); return res.end('{"ok":true}');
  }
  let p = normalize(url.pathname).replace(/^\/+/, "") || "index.html";
  if (p.endsWith("/")) p += "index.html";
  try {
    const data = await readFile(join(root, p));
    res.writeHead(200, {"Content-Type": types[extname(p)] || "application/octet-stream"}); res.end(data);
  } catch { res.writeHead(404); res.end("not found"); }
}).listen(process.env.PORT || 4173, () => console.log("listening", process.env.PORT || 4173));
