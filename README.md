# SIMBIOSE Landing Page

Landing page pública institucional da **SIMBIOSE** (`simbiose.ai` / `CNAME`), mantida como superfície estática ligeira sobre HTML/CSS/JS nativo.

## Estrutura do Repositório
- `index.html` — Página principal de entrada.
- `BRANDBOOK.md` — Diretrizes de marca, tom e narrativa institucional.
- `DESIGN.md` — Regras visuais, tipografia, paleta e tokens de design.
- `CNAME` — Domínio canónico publicado.
- `images/` — Ativos visuais públicos.
- `tests/` — Verificações de integridade e smoke tests estáticos.
- `legacy/` — Material histórico preservado apenas para referência.

## Arranque Local
```bash
python3 -m http.server 8080
```
Abrir `http://localhost:8080` no browser.

## Governação & Control Plane
A arquitetura, tickets (`LAND-*`) e decisões estratégicas são governados no Control Plane [`simbiose_os`](/Users/rudy/Documents/simbiose_os).
Consultar [`AGENTS.md`](./AGENTS.md) e [`RUNBOOK.md`](./RUNBOOK.md) antes de qualquer alteração.
