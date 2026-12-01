# GOP Clima | Auditoria visual e polimento tipográfico — 29/11/2026

## Objetivo e escopo

Auditoria das interfaces do GOP Clima no endereço oficial, antes das alterações, com inspeção visual no navegador (desktop 1280 × 900 e celular 390 × 844), complementada por consulta ao CSS e ao JSX do repositório. As superfícies verificadas foram: Painel Executivo, Lista de chamados, Consulta por Escola, Registrar chamado, Gestão Financeira, Comunicações e Administração dos Dados. **Não foi realizada gravação de dados institucionais.**

Esta rodada preserva identidade cromática azul-petróleo, os tipos Outfit/Inter auto-hospedados, a arquitetura funcional de sete destinos e a separação financeira entre Visão financeira e Atendimentos.

## Achados e intervenções

| Área | Achado visual inicial | Solução implementada |
|---|---|---|
| Navegação celular | Sete destinos dispostos em várias linhas, consumindo grande área antes da informação útil | Menu compacto recolhido por padrão, com seção ativa identificada, botão de abertura acessível, destinos organizados em duas colunas quando aberto e fechamento após a escolha |
| Navegação desktop | Último destino quebrava em duas linhas pelo espaço lateral insuficiente | Redução do recuo interno e espaçamento entre ícone e texto, preservando fonte legível |
| Campos e rótulos | Escala inconsistente e rótulos de 12 px em formulários de uso frequente | Rótulos de pelo menos 13 px, campos com altura mínima de 44 px e 16 px no celular para evitar zoom involuntário em navegadores móveis |
| Hierarquia tipográfica | Títulos, descrições, metadados e instruções de diferentes etapas conviviam sem escala única | Outfit preservada nos títulos e Inter consolidada para leitura operacional, peso e entrelinha harmonizados |
| Gestão Financeira | Abas, filtros, cartões e mensagens secundárias possuíam densidade visual e legibilidade heterogêneas | Abas com estados mais evidentes, filtros com ritmo uniforme, títulos e metadados dos cartões melhor escalonados |
| Foco e acessibilidade | Foco de teclado desigual entre formulários, abas e seções expansíveis | Foco visível em campos, botões, menu e controles de abas; redução de movimento respeitada |

## Critérios técnicos de aceitação

- **Não alterar** cálculos, formulários financeiros, documentos, filtros semânticos, persistência, regras Firebase, nem estados de atestação.
- Verificar que o menu desktop permanece visível; no celular aparece botão `Abrir menu de navegação`, que expande/recolhe corretamente e informa `aria-expanded`.
- Garantir navegação para Registrar chamado e Gestão Financeira, incluindo as duas abas, com controles legíveis e sem rolagem horizontal indesejada.
- Validar o modo claro e escuro, inclusive estados do menu e das caixas de formulário.
- Validar lint, testes unitários, build, Firestore e regressões Playwright.
- Anexar capturas do menu fechado, aberto, formulário e aba financeira ao teste `e2e/visual-typography.spec.js`.

## Evidências e limitações

As capturas de referência iniciais foram inspecionadas no navegador do sandbox de design; o teste automatizado inclui capturas novas anexadas ao workflow de CI para comparação verificável. As medições locais dos sete destinos em desktop e celular não evidenciaram rolagem horizontal da página principal.

A auditoria é de **hierarquia, tipografia, layout e navegação**, não uma certificação integral WCAG, medição de desempenho real ou homologação jurídica dos serviços executados. A verificação de edição em produção permanece limitada a registros sintéticos de teste conforme o workflow cloud existente.

## Princípio visual

Aprimorar a sofisticação **sem reduzir a legibilidade**: manter a arquitetura consolidada e evoluir a apresentação por meio de ajustes seletivos, reaproveitando variáveis e componentes já existentes.
