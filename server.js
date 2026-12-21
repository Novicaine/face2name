import http from "node:http";
import { readFile } from "node:fs/promises";
import { AI_PORTRAITS } from "./portraits.js";

const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/styles.css", ["styles.css", "text/css"]],
  ["/app.js", ["app.js", "text/javascript"]],
  ["/game.js", ["game.js", "text/javascript"]],
  ["/portraits.js", ["portraits.js", "text/javascript"]],
]);
for (let id = 0; id < 50; id++) {
  files.set(`/photos/${id}.jpg`, [`photos/${id}.jpg`, "image/jpeg"]);
}
for (const portrait of AI_PORTRAITS) {
  files.set(portrait.src, [portrait.src.slice(1), "image/jpeg"]);
}
const port = Number(process.env.PORT || 3000);
http.createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (path === "/favicon.ico") {
    res.writeHead(204).end();
    return;
  }
  const file = files.get(path);
  if (!file || !["GET", "HEAD"].includes(req.method)) {
    res.writeHead(404).end("Not found");
    return;
  }
  try {
    const content = await readFile(new URL(file[0], import.meta.url));
    res.writeHead(200, { "Content-Type": file[1] === "image/jpeg" ? file[1] : `${file[1]}; charset=utf-8`, "Cache-Control": "no-store" });
    res.end(req.method === "HEAD" ? undefined : content);
  } catch (error) {
    console.error("Unable to serve", path, error);
    res.writeHead(500).end("Unable to load this file.");
  }
}).listen(port, "0.0.0.0", () => console.log(`Face to Name is listening on 0.0.0.0:${port}. Local: http://127.0.0.1:${port}. LAN: http://<your-PC-IP>:${port}`));
