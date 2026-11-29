# GOP Clima · Atualização conservadora de dependências — 2026-11-29

Origem: npm Registry consultado em GitHub Actions, Node.js 24. Versões principais preservadas; nenhuma alteração de código funcional, regras Firebase ou dados.

## Dependências atualizadas
| Pacote | Origem | Destino | Âmbito |
|---|---|---|---|
| firebase | ^13.1.0 | ^13.4.0 | dependencies |
| lucide-react | ^1.61.0 | ^1.83.0 | dependencies |
| @axe-core/playwright | ^4.14.0 | ^4.14.1 | devDependencies |
| @playwright/test | ^1.64.1 | ^1.65.1 | devDependencies |
| @types/react | ^19.3.0 | ^19.3.3 | devDependencies |
| @vitejs/plugin-react | ^6.1.2 | ^6.3.0 | devDependencies |
| eslint | ^10.13.0 | ^10.16.0 | devDependencies |
| eslint-config-prettier | ^10.1.8 | ^10.1.9 | devDependencies |
| eslint-plugin-react-refresh | ^0.5.3 | ^0.5.8 | devDependencies |
| globals | ^17.13.0 | ^17.14.0 | devDependencies |
| prettier | ^3.9.10 | ^3.10.1 | devDependencies |
| vite | ^8.3.5 | ^8.4.0 | devDependencies |
| firebase-tools (CLI dos emuladores) | 15.26.0 | 15.37.0 | scripts |
| @grpc/grpc-js | ^1.14.6 | ^1.14.7 | overrides |

## Vulnerabilidades informadas pelo npm audit
| Severidade | Antes | Depois |
|---|---:|---:|
| critical | 0 | 0 |
| high | 0 | 0 |
| moderate | 3 | 0 |
| low | 0 | 0 |
| total | 3 | 0 |

## Atualizações de versão principal não aplicadas automaticamente
- vite-plugin-checker: atual ^0.14.5, nova major 1.1.0 (avaliação separada).

## Verificações executadas
- npm ci com lock atualizado
- npm audit antes/depois, sem aumento de alertas graves
- npm ls --depth=0
- lint, testes unitários/domínio e build Vite
- Os testes de Firestore e Playwright completos devem ser aprovados pelo CI do pull request.

