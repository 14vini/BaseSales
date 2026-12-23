# Decisões

> Confiança: alta. Atualizado em 2026-11-29.

| ID | Data | Decisão | Motivo | Status |
|---|---|---|---|---|
| D01 | 2026-11-29 | Next 16 + Prisma 7 + `PrismaPg` | versões atuais do npm; Prisma 7 exige driver adapter | ativa |
| D02 | 2026-11-29 | Backend como biblioteca, não servidor | Server Actions já são a interface; menos processo e menos latência | ativa |
| D03 | 2026-11-29 | `revalidatePath` no frontend | é API do Next; mantém backend testável fora de request | ativa |
| D04 | 2026-11-29 | `Product.category` como `String` | white-label sem migration por loja | ativa |
| D05 | 2026-11-29 | Dinheiro em centavos inteiros | evita erro de arredondamento | ativa |
| D06 | 2026-11-29 | Confirmação de reviewer: `recentSales` só do dia | brief diz "últimas vendas do dia" | ativa |
| D07 | 2026-11-29 | Banco remoto temporário resgatado pelo usuário | sem Postgres local; dados fora do Mac | ativa |
| D08 | 2026-11-29 | Auth de operador único por env | fora do MVP: multi-usuário e permissões | ativa, temporária |
| D09 | 2026-11-29 | Clean Architecture enxuta + features | pedido do usuário; sem DI container por ser overengineering | ativa (implementada) |
| D10 | 2026-11-29 | Shims `lib/*` removidos; frontend usa barrel só em server, subpaths `shared/*` em client | barrel exporta `prisma` e quebraria o bundle do navegador | ativa |
| D11 | 2026-11-29 | Deploy: `build` roda `db:generate`; host usa `db:deploy` | cliente Prisma é gitignored; schema precisa ser reproduzível | ativa |
| D12 | 2026-11-29 | Migration inicial criada com `migrate diff` e marcada como applied | banco já existia via `db:push`, sem histórico | ativa |
| D13 | 2026-11-29 | `brandConfig.logoText` + fonte `Outfit`; login full-screen com `hazeglow` (WebGL2, halftone, flow) sobre fallback CSS | fundo fluido na GPU, identidade trocável em um arquivo, sem assets de imagem | ativa |
| D14 | 2026-11-29 | Sem moldura escura e sem painel dividido no login | direção do usuário: tela cheia e fluida | ativa |
| D15 | 2026-11-29 | Design system com tokens `@theme` + componentes em `shared/ui`; rail com labels horizontais | consistência entre POS, produtos e dashboard; usuário vetou tabs deitadas | ativa |
| D16 | 2026-11-30 | `Product.imageUrl: String?` com migration; campo opcional no form; tile com imagem ou emoji | usuário quer imagens opcionais sem infra de storage | ativa |
| D17 | 2026-11-30 | Sign-out visível em todos os breakpoints dentro do `AppShell` | revisão apontou perda de logout no mobile | ativa |
| D18 | 2026-11-30 | Sem card grande envolvendo as páginas; rail flutuante com sombra; search só quando há slot funcional | usuário quer canvas limpo e sem controles mortos | ativa |
| D19 | 2026-11-30 | Paleta monocrômica no app (preto/branco/cinza); login mantém fundo azul | usuário pediu linha luxuosa e cards pouco coloridos | ativa |
| D20 | 2026-11-30 | Nav bar superior com vidro (blur + saturação), sticky; rail flutuante; `overflow: clip` no canvas para sticky funcionar | usuário quer elegância Apple e funções sempre visíveis | ativa |
| D21 | 2026-11-30 | Imagens fictícias locais em `public/products/*.svg`; cards com 2 linhas de nome; categoria com animação curta | usuário quer imagens na venda e cards legíveis sem excesso de movimento | ativa |
| D22 | 2026-11-30 | QA visual com `puppeteer-core` + Chrome local (`scripts/visual-qa.mjs`) | browser do app indisponível; screenshots reais para avaliar layout | ativa |
| D23 | 2026-12-01 | Cadastro real de operadores com scrypt; login usa DB com fallback para env | usuário pediu função de cadastro | ativa |
| D24 | 2026-12-01 | Skeletons uniformes por rota + tela de onboarding | consistência de carregamento e apresentação das features | ativa |
| D25 | 2026-12-01 | Features não-IA em 3 waves; CSV e meta diária sem migration na wave 1 | evitar schema changes desnecessários e manter entregas validáveis | ativa |
| D26 | 2026-12-01 | Fidelidade: 10 selos = 1 recompensa, aplicada dentro da transação de venda | evitar venda sem selo e corrida entre leitura/escrita | ativa |
| D27 | 2026-12-01 | Offline: fila local com replay ao voltar online; estoque validado no servidor no replay | confiabilidade no balcão sem confiar em preços do cliente | ativa |
| D28 | 2026-12-01 | Sem botão pulsante: preenchimento verde + check mark no sucesso; verde restrito a estados de sucesso | usuário quer animação com propósito e um toque de cor sem perder a linha luxuosa | ativa |
| D29 | 2026-12-01 | Status semânticos: vermelho=problema, verde=OK, amarelo=aviso; toasts com cor sólida e sem transparência | usuário quer avisos legíveis e sem cards translúcidos | ativa |
| D30 | 2026-12-01 | Dark mode com paleta neutra projetada, não inversão literal; contraste reforçado em todas as telas | usuário achou o dark apagado e invertido demais | ativa |
| D31 | 2026-12-01 | Catálogo sem cards internos; tabela pura com edição inline de preço | usuário quer controle rápido e leitura imediata | ativa |
| D32 | 2026-12-01 | Sem top bar: busca flutuante e pagamento fixo no topo; controles na rail; fundo halftone do login com blur nas demais telas | usuário quer menos chrome e mais foco no caixa | ativa |
| D33 | 2026-12-23 | Direção final: calm light + um único acento verde; 6 tamanhos de tipo, 5 espaçamentos, 2 sombras, motion curto; dark como tema derivado | auditoria apontou linguagens visuais misturadas | ativa |
| D34 | 2026-12-23 | Primitivas compartilhadas (`Input`, `Panel`, `Row`, `Badge`, `Dialog`, `ToastHost`) e migração de todas as telas | consistência entre telas e estados explícitos | ativa |

Decisões revertidas devem ser marcadas aqui, nunca apagadas.
