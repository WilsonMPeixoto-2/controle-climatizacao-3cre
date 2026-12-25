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

## Continuação: Firebase CLI 16.0.1 / Java 25

Base publicada bf13bd8e9b65bef17cfa619061e7c5ef238cb9b1. O pacote `firebase-tools` 16.0.1 é a versão estável mais recente consultada no npm. Esta migração separada atualiza as seis invocações fixadas apenas de emulador (15.40.0 → 16.0.1) e as duas instalações de Java nos jobs CI de Firestore (21 → 25). Node 24 foi preservado; documentação de desenvolvimento atualizada. Nenhum lockfile ou pacote de runtime mudou. O deploy de regras de produção por REST não foi alterado.

Ganhos upstream: [Firebase CLI 16.0.0](https://github.com/firebase/firebase-tools/releases/tag/v16.0.0) atualiza o Firestore Emulator 1.23.0, com novos recursos de consulta, e as dependências `ws` e `tar` para tratar advisories. [16.0.1](https://github.com/firebase/firebase-tools/releases/tag/v16.0.1) traz correção de autenticação ADC do binário standalone. A exigência Java >=25 justifica a mudança dos jobs, não uma alteração de Java global. Os campos removidos do `firebase.json` não estão presentes na configuração do projeto.

Validação independente local: Temurin JRE 25.0.5.1+2 LTS Linux x64 portátil oficial, hash SHA256 2edef9e4f81ec5ee426d023336d4cfbd7b4644e99884e7a73a6a867b70b17acf conferido com metadados Adoptium. Node 24 e npm ci, lint, 25 scripts de testes e build aprovados na base; lockfile preservado e audit do projeto zero. Com CLI 16.0.1 e Firestore Emulator 1.23.0, `npm run test:firestore`, `npm run test:finance:cloud-rules` e `npm run test:finance:backend` concluíram com código 0, incluindo concorrência, CAS, arquivamento, regras negativas, escopos, atomicidade e duas sessões. Somente emuladores demo, nenhum acesso ao Firebase de produção.

Gate de CI: validar Java 25 nos dois jobs Linux e toda a suíte de navegador (geral e financeira) antes de solicitar integração. O upgrade de Fontsource 6 segue fora do lote.

Evidência adicional: auditorias de árvores separadamente resolvidas da CLI, `firebase-tools@15.40.0` → `16.0.1`, reduziram 15 alertas (14 moderados + 1 alto em tar) para 7 moderados, 0 altos/críticos (cadeia glob/minimatch → archiver/exegesis). Não confundir esses alertas da CLI npx com o audit zero do lockfile do aplicativo. npm run build reaprovado após a alteração e os SHA256 dos 85/85 arquivos de dist foram comparados com o build baseline; resultado byte a byte idêntico. Não há necessidade de novo deploy Vercel, porque este lote só afeta o ambiente de emuladores.
