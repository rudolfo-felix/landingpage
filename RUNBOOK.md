# Runbook Operacional — `simbiose-landingpage`

## 1. Pré-visualização Local
```bash
python3 -m http.server 8080
```
Verificar em `http://localhost:8080` que `index.html` e os ficheiros em `images/` carregam sem erros `404` nem erros na consola do browser.

## 2. Checklist Pré-Deploy
1. Confirmar que `index.html` e `CNAME` existem na raiz e não foram corrompidos.
2. Confirmar ausência de segredos ou chaves hardcoded (`git diff`).
3. Correr `git diff --check` para garantir ausência de espaços/conflitos residuais.
4. Garantir conformidade visual e editorial com [`DESIGN.md`](./DESIGN.md) e [`BRANDBOOK.md`](./BRANDBOOK.md).

## 3. Deploy & Rollback
- **Deploy:** Publicação estática via branch `main` (GitHub Pages / DNS associado ao `CNAME`).
- **Rollback:** Em caso de regressão visual ou link partido em produção, reverter imediatamente o commit problemático na branch `main`:
  ```bash
  git revert <commit-sha>
  ```
  e confirmar a reposição do `index.html` anterior.

## Confirmação de contactos

O teste local de submissão usa exclusivamente um servidor de teste. Verificar separadamente que “Get in touch” abre o formulário “Gratitude for the connection”. Uma abertura não conta como conversão. Para comprovar a entrega, seguir FUNIL.md de simbiose_capture e confirmar a mesma referência na resposta e no CRM.
