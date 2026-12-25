# Manutenção de dependências — 25/12/2026

Base verificada: master 72fbe0bea9ef78521cfe5b3630e12c4af178ca76. A proposta é independente do PR visual #51; o PR Dependabot #55 tem versões anteriores e não engloba o checker nem as correções transitivas. Nada foi removido ou publicado em produção.

| Pacote | Antes | Depois |
|---|---:|---:|
| @fontsource/inter | 5.3.0 | 5.3.2 |
| @fontsource/outfit | 5.3.0 | 5.3.1 |
| firebase | 13.4.0 | 13.5.1 |
| lucide-react | 1.84.0 | 1.96.0 |
| @playwright/test | 1.65.1 | 1.66.1 |
| @types/react | 19.3.3 | 19.3.4 |
| @vitejs/plugin-react | 6.3.0 | 6.4.0 |
| eslint | 10.16.0 | 10.17.0 |
| eslint-config-prettier | 10.1.9 | 10.2.0 |
| globals | 17.14.0 | 17.15.1 |
| prettier | 3.10.1 | 3.10.3 |
| vite | 8.4.0 | 8.4.6 |
| vite-plugin-checker | 1.1.0 | 1.2.0 |
| firebase-tools (6 invocações de emulador) | 15.37.0 | 15.40.0 |

Todos os 27 pacotes diretos ficaram com sua versão máxima compatível com a geração atual, incluindo 25 na última versão estável absoluta; as duas famílias Fontsource tinham 6.0.0 disponível, mas foram mantidas na geração 5 até revisão visual de uma migração major. A CLI 16.0.1 também foi identificada e preservada fora do lote devido à mudança de geração. O GitHub Actions checkout v7 já integra a base.

## Segurança e validação

- Audit do lockfile: 4 alertas na base (1 crítico cross-spawn, 1 alto websocket-driver, 1 moderado semver, 1 baixo minimatch) → 0 após atualização e remediação transitiva sem --force.
- Versões transitivas corrigidas: cross-spawn 7.1.2, websocket-driver 0.8.3, semver 6.3.2, minimatch 11.0.24.
- npm ci, npm run lint, npm test (25 scripts de testes unitários/domínio), npx vite build: sucesso na base e na proposta após remediação.
- 29/29 entradas de plataforma no lockfile preservadas, inclusive Windows; manifesto e lockfile consistentes.
- O build emite chunk Firebase de 506,49 kB (153,23 kB gzip) ante 498,71 kB (149,92 kB gzip); index principal reduziu de 452,52 kB para 442,66 kB. Sem alegar ganho de desempenho real.
- Download do Chromium padrão do Playwright foi recusado (HTTP 403) no ambiente local. Homologação dos testes de navegador e regras/persistência no CI ainda necessária, independentemente de validação local complementar.

Nenhum arquivo funcional, regra Firestore, dado institucional, configuração de implantação ou PR anterior foi alterado. O gate de merge/deploy continua sujeito à aprovação do responsável após CI e evidências.

## CI inicial e correção do teste dependente do calendário

Run [51850628811](https://github.com/WilsonMPeixoto-2/controle-climatizacao-3cre/actions/runs/51850628811): três dos quatro jobs aprovados (lint/unit/build, Firestore, 13/13 fluxos financeiros); Playwright geral 58/59. O único teste E3 falhou na linha 473, após voltar da consulta de escola, esperando a execução de novembro de 2026 em uma tela sem registro no mês corrente de dezembro. O PR anterior #55 já reproduziu a mesma mensagem, linha e contagem 58/59 no [run 50798964774](https://github.com/WilsonMPeixoto-2/controle-climatizacao-3cre/actions/runs/50798964774) de 21/12. O código inalterado do componente inicia o seletor com `useState(monthNow)` a cada remontagem; portanto, o teste precisa selecionar novembro explicitamente após navegação e recarga. A segunda alteração corrige somente o roteiro do teste, preservando todas as asserções anteriores e acrescentando igualdade do rascunho revisado e presença da execução antes/depois do reload. Nenhuma alteração funcional.
