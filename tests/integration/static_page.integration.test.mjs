import assert from 'node:assert/strict';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { after, before, test } from 'node:test';

const root = resolve(process.cwd());
let server;
let origin;

before(async () => {
	server = createServer((req, res) => {
		const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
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
		const type = extname(file) === '.html' ? 'text/html; charset=utf-8' : extname(file) === '.png' ? 'image/png' : 'application/octet-stream';
		res.writeHead(200, { 'Content-Type': type });
		createReadStream(file).pipe(res);
	});
	await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
	origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
	if (server) await new Promise((resolveClose) => server.close(resolveClose));
});

test('página publicada responde por HTTP e todos os recursos locais referenciados carregam', async () => {
	const response = await fetch(origin);
	assert.equal(response.status, 200);
	const html = await response.text();
	assert.match(html, /<html[^>]+lang="[^"]+"/i);
	assert.match(html, /<title>\s*Simbiose\s*<\/title>/i);
	const localAssets = [...html.matchAll(/(?:src|href)="([^"]+)"/gi)]
		.map((match) => match[1])
		.filter((value) => !/^(?:[a-z]+:|#|\/\/)/i.test(value));
	assert.ok(localAssets.length > 0, 'a página deve referenciar ao menos um recurso local');
	for (const asset of localAssets) {
		const assetResponse = await fetch(new URL(asset, origin));
		assert.equal(assetResponse.status, 200, `recurso local inválido: ${asset}`);
		const body = await assetResponse.arrayBuffer();
		assert.ok(body.byteLength > 0, `recurso local vazio: ${asset}`);
	}
});
