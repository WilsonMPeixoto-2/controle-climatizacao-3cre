# GOP Clima · Polimento visual e tipográfico — 01/12/2026

Incremento do PR #51 sobre a branch visual existente. Referência de linguagem: painéis analíticos da Fundação João Goulart fornecidos pelo responsável (agrupamento por pergunta, valores visíveis, cores semânticas e hierarquia); sem copiar marcas, imagens ou a escala fixa dos painéis Power BI.

- Outfit e Inter auto-hospedadas: somente subconjuntos Latin e Latin Extended, com fallback de sistema para outros alfabetos. Build local: 72 → 32 arquivos WOFF/WOFF2; 1.082.064 → 747.320 bytes distribuídos. Não equivale a redução medida de downloads.
- Ajustes compartilhados de títulos, campos, tabelas, superfícies, espaçamento e alinhamento de números. 4K UHD: 3840 × 2160.
- Gestão Financeira: valores compactos visíveis nas barras preventivas e na série de estimativas, mantendo o valor exato nos rótulos acessíveis; distribuição dos chamados com/sem estimativa; porcentagem de cobertura informada no centro do gráfico circular. Valores de referência e cobertura continuam sem equivaler a faturamento, atesto ou pagamento.
- Mock: 8 escolas fictícias, 32 chamados e 39 estimativas em 6 competências, somente no emulador de desenvolvimento; seed exige endereço local e projeto demo. A captura utiliza o aplicativo real; dados de planejamento/histórico já existentes permanecem fontes separadas, sem alteração. Nenhuma gravação no Firestore institucional.
- Teste RED/GREEN: valor explícito nas barras em 4K (0→6 rótulos). Lint, unitários, build e cenário sintético local passaram. A suíte sintética verifica totais independentemente, navega pelas sete áreas em desktop/mobile e anexa as capturas.
- Referências de imagem da home precisam ser revistas com as novas capturas e o CI completo antes de qualquer merge. Não aumentar tolerâncias nem desabilitar testes.
