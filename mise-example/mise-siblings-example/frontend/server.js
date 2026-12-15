import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const PORT = Number(process.env.PORT ?? 3000);
const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:8000";
const PUBLIC_DIR = join(import.meta.dirname, "public");

const MIME = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json; charset=utf-8",
};

function proxy(req, res) {
	const target = new URL(req.url, API_ORIGIN);
	const upstream = http.request(
		target,
		{ method: req.method, headers: { ...req.headers, host: target.host } },
		(upRes) => {
			res.writeHead(upRes.statusCode, upRes.headers);
			upRes.pipe(res);
		},
	);
	upstream.on("error", (e) => {
		res.writeHead(502, { "content-type": "text/plain" });
		res.end(`Bad Gateway: ${e.message}`);
	});
	req.pipe(upstream);
}

async function serveStatic(req, res) {
	let pathname = decodeURIComponent(new URL(req.url, "http://x").pathname);
	if (pathname.endsWith("/")) pathname += "index.html";
	const file = normalize(join(PUBLIC_DIR, pathname));
	if (!file.startsWith(PUBLIC_DIR)) {
		res.writeHead(403).end("Forbidden");
		return;
	}
	try {
		const body = await readFile(file);
		res.writeHead(200, {
			"content-type": MIME[extname(file)] ?? "application/octet-stream",
		});
		res.end(body);
	} catch {
		res.writeHead(404, { "content-type": "text/plain" }).end("Not Found");
	}
}

http
	.createServer((req, res) => {
		if (req.url === "/api" || req.url.startsWith("/api/"))
			return proxy(req, res);
		serveStatic(req, res);
	})
	.listen(PORT, () => {
		console.log(`http://localhost:${PORT}  (/api -> ${API_ORIGIN}/api)`);
	});
