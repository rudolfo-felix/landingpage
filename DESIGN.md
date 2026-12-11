# SIMBIOSE — Design da landing

**Âmbito:** registo do layout e comportamento atuais de `index.html`.

## Estrutura

1. Documento HTML simples, sem framework ou sistema de componentes.
2. Viewport ocupa a janela e centra o logótipo na horizontal e na vertical.
3. O logótipo é um link para o formulário Google de contacto/candidatura.
4. A página usa fundo preto, alinhamento centrado e tipografia Arial.

## Tokens observados

| Token | Valor atual |
|---|---|
| Fundo | `#000000` |
| Tipografia | `Arial, sans-serif` |
| Largura máxima do logótipo | `300px` |
| Transição do hover | `transform 0.3s ease` |
| Ampliação do hover | `scale(1.05)` |

## Acessibilidade e comportamento

- Preservar `lang`, charset e viewport no documento.
- Manter texto alternativo significativo no logótipo.
- Links externos abertos em novo separador devem manter `rel="noopener noreferrer"`.
- Garantir foco de teclado visível para o link.
- Respeitar preferência de movimento reduzido; remover ou reduzir a animação de hover quando `prefers-reduced-motion: reduce` estiver ativo.
- Em futuras alterações, confirmar que o logótipo continua legível em ecrãs estreitos sem ultrapassar o viewport.

## Estado do produto

Este é um ecrã de presença mínima, não uma landing comercial completa. Não contém navegação, descrição da proposta, prova social, métricas, secções de produto ou localização PT/EN. Qualquer expansão desses elementos requer conteúdo aprovado e validação do fluxo de conversão.
