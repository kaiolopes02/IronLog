# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Praticantes de musculação que registam séries no ginásio ou em casa, quase sempre com uma mão e com o telemóvel. Usam a PWA no browser ou o APK Android. Valorizam não depender de rede, de contas ou de sincronização, e querem manter a posse dos seus dados. A interface é bilingue: pt-BR (padrão) e inglês.

## Product Purpose

O IronLog regista treinos de musculação e torna visível o progresso ao longo do tempo: séries, carga, repetições, RPE, volume, e1RM, recordes, medidas corporais e consistência. Existe para que o registo no ginásio seja rápido e para que o histórico continue disponível anos depois, sem servidor. Sucesso significa registar uma série em poucos toques, retomar um treino interrompido sem perder dados e exportar tudo quando o utilizador quiser.

## Positioning

Musculação 100% offline: sem backend, sem contas, sem telemetria e sem chamadas de rede da aplicação. Os dados vivem no IndexedDB do dispositivo e saem apenas quando o utilizador exporta um ficheiro. O mesmo código corre como PWA instalável e como APK Android; o APK acrescenta alarme nativo de descanso, vibração, wake lock e partilha nativa.

## Operating Context

- Registo durante o treino: peso, repetições, tipo de série e RPE, com steppers e pré-preenchimento da última performance.
- Descanso entre séries com cronómetro persistido por timestamp absoluto; no APK, alarme do sistema com `allowWhileIdle` e pedido de alarme exato.
- Rotinas com splits pré-definidos (ABC, ABCD, Upper/Lower, Full Body, PPL) e editor por dia.
- Recuperação de sessão após fecho ou falha: a sessão ativa, séries e timer ficam persistidos.
- Exportação e importação de backups JSON, JSON cifrado e CSV; o import valida cada linha antes de substituir os dados.
- Cofre local com PIN de 6 a 12 dígitos para notas cifradas; sem PIN não há chave.
- Biblioteca de 55 exercícios de seed, editável e arquivável, com grupos musculares, equipamento, padrão de movimento, descanso e incremento.
- Progresso: e1RM, volume semanal, heatmap anual, recordes por e1RM e por peso levantado.
- Duas línguas completas, tema escuro atual, alvos de toque grandes e suporte a movimento reduzido.

## Capabilities and Constraints

- Stack: Preact 11 + TypeScript 6, Vite 8, Tailwind CSS 3, Dexie 4/IndexedDB, uPlot, Capacitor 8, Web Crypto (PBKDF2-SHA-256 + AES-GCM 256 num Worker).
- 15 tabelas IndexedDB: meta, settings, exercises, muscleGroups, equipment, movementPatterns, setTypes, splits, metricTypes, routines, sessions, sets, bodyMetrics, vault, security.
- O domínio não importa Preact nem Dexie. As features usam os repositórios; só o fluxo de dados toca na base completa.
- Router por hash, compatível com `file://` no WebView e com o browser.
- CSP restritiva no build; `connect-src 'none'` na aplicação. Headers de hosting em `public/_headers`.
- Sem rede, analytics, crash reporting, contas ou sincronização. O Service Worker só descarrega recursos da própria origem.
- PWA e APK não partilham dados automaticamente: a migração é exportar/importar.
- O volume do ecrã Início era calculado em kg; deve ser apresentado na unidade configurada.
- A calculadora de discos assume que o stock configurado está disponível para cada lado da barra.
- A passkey é local, serve de marcador de presença e não substitui o PIN.
- Sem `LICENSE` no repositório; não declarar licença de reutilização.

## Brand Commitments

- Nome: IronLog.
- Ideia central: ferro, força e registo disciplinado; privacidade e discrição acima de espetáculo.
- A marca atual usa um haltere. O utilizador quer refiná-lo, não substituí-lo por um símbolo abstrato.
- O produto deve continuar a parecer uma ferramenta de treino, não uma rede social nem um painel corporativo.
- Tema: escuro e claro, com o escuro como identidade principal.

## Evidence on Hand

- `README.md`: funcionalidades, stack, arquitetura, publicação, segurança e limitações conhecidas.
- `src/seed/*.json`: catálogo real de exercícios, equipamentos, padrões, grupos musculares, tipos de série, splits, métricas e anilhas.
- `src/core/i18n/locales/pt-BR.json` e `en.json`: 377 chaves em cada língua.
- `src/core/crypto/keyring.ts`, `src/core/database/db.ts`, `src/features/settings/data-transfer.ts`: mecanismos reais de criptografia, persistência e backup.
- Não existem testemunhos, clientes, benchmarks, preços ou provas sociais. Não inventar.

## Product Principles

1. Offline é uma promessa, não um modo degradado: o registo não pode depender de rede.
2. O histórico pertence ao utilizador: exportar, importar e apagar têm de ser completos e explícitos.
3. Registar uma série custa poucos toques; o ecrã ativo é a superfície mais importante.
4. Números honestos: quando não há dados suficientes, dizer isso em vez de desenhar uma curva enganosa.
5. Privacidade por omissão: sem contas, sem telemetria, sem chamadas de rede da aplicação.

## Accessibility & Inclusion

- Alvos de toque de pelo menos 44 px, com 48 px no código atual.
- Respeitar `prefers-reduced-motion`.
- Interface bilingue pt-BR/en, com rótulos curtos e legíveis.
- O contraste deve cumprir WCAG 2.2 AA; o botão de perigo foi corrigido para texto claro sobre vermelho profundo.
