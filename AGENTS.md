# Regras Operacionais para Agentes de IA: `simbiose-landingpage`

**Workspace:** `/Users/rudy/Documents/simbiose/simbiose-landingpage`  
**Control Plane Canónico:** [`simbiose_os`](/Users/rudy/Documents/simbiose_os/AGENTS.md)  
**Superfície:** Landing Page Pública Estática (`simbiose.ai`)

---

## 1. Controlo Editorial, Marca & Ontologia
1. Respeitar integralmente [`BRANDBOOK.md`](./BRANDBOOK.md) e [`DESIGN.md`](./DESIGN.md) antes de editar copy, layout ou ativos visuais.
2. **Terminologia Canónica (`ADR-0010`):** Usar sempre **Parceiro** (NUNCA `"Produtor"`) ao referir organizações e aderentes.
3. Não alterar `CNAME` nem o diretório `legacy/` sem aprovação explícita do **Rudy** (Rudolfo).

## 2. Disciplina de Código (Ponytail & Zero Bloat)
1. **APIs Web Nativas Primeiro:** Manter HTML/CSS/JS estático sem frameworks ou dependências desnecessárias (`package.json` proibido sem autorização).
2. **Zero Segredos:** Nunca incluir tokens, chaves de API ou URLs internas privadas em `index.html`, scripts ou assets públicos.
3. **Fronteira 2-Supabases (`ADR-0028`):** Esta superfície pública não se liga diretamente às bases `aira-mvp` (`chyfurivogicgvytbyul`) nem `regenera` (`erymwtjryfwzlqouutsk`).

## 3. Verificação Obrigatória (`LAND-002` / `ORG-023`)
Antes de submeter qualquer PR, validar localmente conforme [`RUNBOOK.md`](./RUNBOOK.md) (`git diff --check`, smoke check HTTP local e validação CI).
