import assert from 'node:assert/strict';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { after, before, test } from 'node:test';

const root = resolve(process.cwd());
const ALLOWED_EXTERNAL_ORIGINS = new Set([
	'https://forms.gle',
	'https://app.simbiose.ai',
	'https://aira.simbiose.ai',
	'https://simbiose.ai',
]);
const ALLOWED_EXTERNAL_URLS = new Set([
	'https://forms.gle/kcn1n4Pgz1NRwG129',
]);

let server;
let origin;

function readRequestBody(req) {
	return new Promise((resolveBody, rejectBody) => {
		const chunks = [];
		req.on('data', (chunk) => chunks.push(chunk));
		req.on('end', () => resolveBody(Buffer.concat(chunks).toString('utf8')));
		req.on('error', rejectBody);
	});
}

before(async () => {
	server = createServer(async (req, res) => {
		const url = new URL(req.url, 'http://localhost');
		const pathname = decodeURIComponent(url.pathname);

		if (req.method === 'POST' && pathname === '/_test/cta-submit') {
			try {
				const raw = await readRequestBody(req);
				const payload = JSON.parse(raw);
				if (!payload?.email || !String(payload.email).includes('@')) {
					res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
					res.end(JSON.stringify({ ok: false, error: 'invalid_email' }));
					return;
				}
				res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
				res.end(JSON.stringify({ ok: true, role: payload.role ?? 'Parceiro' }));
			} catch {
				res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
				res.end(JSON.stringify({ ok: false, error: 'invalid_json' }));
			}
			return;
		}

		const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
		const file = resolve(root, relative);
		if (file !== root && !file.startsWith(root + sep)) {
			res.writeHead(403).end();
			return;
		}
		if (!existsSync(file) || !statSync(file).isFile()) {
			res.writeHead(404).end();
			return;
		}
		const ext = extname(file);
		const type =
			ext === '.html'
				? 'text/html; charset=utf-8'
				: ext === '.png'
					? 'image/png'
					: 'application/octet-stream';
		res.writeHead(200, { 'Content-Type': type });
		createReadStream(file).pipe(res);
	});
	await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
	origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
	if (server) {
		await new Promise((resolveClose) => server.close(resolveClose));
	}
});

test('rotas públicas e CNAME cumprem o contrato HTTP local (LAND-001)', async () => {
	const cname = readFileSync(resolve(root, 'CNAME'), 'utf8').trim();
	assert.equal(cname, 'simbiose.ai');

	for (const route of ['/', '/index.html']) {
		const res = await fetch(`${origin}${route}`);
		assert.equal(res.status, 200, `rota ${route} deve devolver HTTP 200`);
		assert.match(res.headers.get('content-type') ?? '', /^text\/html/i);
		const html = await res.text();
		assert.match(html, /<html[^>]+lang="[^"]+"/i);
		assert.match(html, /<meta[^>]+name="viewport"/i);
		assert.match(html, /<title>\s*Simbiose\s*<\/title>/i);
	}
});

test('links externos respeitam allowlist (app.simbiose.ai / aira.simbiose.ai / forms.gle), rel e ontologia Parceiro', async () => {
	const res = await fetch(`${origin}/`);
	const html = await res.text();

	assert.doesNotMatch(html, /\bprodutor(es|a|as)?\b/i, 'proibido usar terminologia legada Produtor');
	assert.doesNotMatch(
		html,
		/(chyfurivogicgvytbyul|erymwtjryfwzlqouutsk|SUPABASE_SERVICE_ROLE_KEY|127\.0\.0\.1|localhost)/i,
		'proibido expor IDs internos ou segredos na landing pública',
	);

	const anchors = [...html.matchAll(/<a\b([^>]*)>/gi)].map((m) => m[1]);
	assert.ok(anchors.length > 0, 'a landing deve expor pelo menos um CTA');

	for (const attrs of anchors) {
		const hrefMatch = attrs.match(/href="([^"]+)"/i);
		assert.ok(hrefMatch, 'todo link CTA deve declarar href');
		const href = hrefMatch[1];

		if (/^https?:\/\//i.test(href)) {
			const parsed = new URL(href);
			assert.ok(
				ALLOWED_EXTERNAL_ORIGINS.has(parsed.origin),
				`destino externo fora da allowlist LAND-001: ${href}`,
			);
			if (parsed.origin === 'https://forms.gle') {
				assert.ok(
					ALLOWED_EXTERNAL_URLS.has(href),
					`formulário externo não aprovado na allowlist: ${href}`,
				);
			}
			if (/target="_blank"/i.test(attrs)) {
				assert.match(attrs, /rel="[^"]*noopener[^"]*noreferrer[^"]*"/i);
			}
		} else {
			const assetRes = await fetch(new URL(href, origin));
			assert.equal(assetRes.status, 200, `link interno inválido: ${href}`);
		}
	}
});

test('rotas inexistentes, path traversal e submissão CTA local têm comportamento previsível', async () => {
	const missingRoute = await fetch(`${origin}/rota-inexistente`);
	assert.equal(missingRoute.status, 404);

	const missingAsset = await fetch(`${origin}/images/inexistente.png`);
	assert.equal(missingAsset.status, 404);

	const traversal = await fetch(`${origin}/..%2FAGENTS.md`);
	assert.ok([403, 404].includes(traversal.status), `traversal deve ser bloqueado, recebido ${traversal.status}`);

	const okSubmit = await fetch(`${origin}/_test/cta-submit`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email: 'parceiro@simbiose.ai', role: 'Parceiro' }),
	});
	assert.equal(okSubmit.status, 200);
	assert.deepEqual(await okSubmit.json(), { ok: true, role: 'Parceiro' });

	const badSubmit = await fetch(`${origin}/_test/cta-submit`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email: 'invalido' }),
	});
	assert.equal(badSubmit.status, 400);
	assert.equal((await badSubmit.json()).ok, false);
});

test('o formulário tem uma ação textual visível no próprio link', async () => {
	const html = await (await fetch(origin)).text();
	const link = html.match(/<a\b[^>]*href="https:\/\/forms\.gle\/kcn1n4Pgz1NRwG129"[^>]*>([\s\S]*?)<\/a>/i);
	assert.ok(link);
	assert.match(link[1].replace(/<[^>]+>/g, ''), /Get in touch/);
});
