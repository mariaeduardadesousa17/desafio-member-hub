# Desafio de Estágio — Member Hub

Bem-vindo! Este repositório é uma versão pequena do **Member Hub**, a plataforma
interna da Enjoy para a comunidade de membros. Aqui ficou só a parte de
**eventos**: listar, ver o detalhe e reservar vaga.

O código segue o mesmo padrão de arquitetura do sistema real. O seu trabalho é
o que um dev faz no dia a dia: entender código que já existe, corrigir bugs
reportados por usuários e entregar uma funcionalidade pequena.

**Prazo:** 2 dias corridos a partir do recebimento.

---

## Como rodar

Requisitos: **Node 22+** e **pnpm 10+** (`npm i -g pnpm`).

```bash
pnpm run install:all   # instala API e front

pnpm run dev:api       # API em http://localhost:3340
pnpm run dev:web       # front em http://localhost:3000 (em outro terminal)

pnpm run test:api      # testes da API
```

Não há banco de dados: os eventos e reservas ficam em memória e são carregados
de `apps/api/src/infra/database/in-memory/seed.ts`. Reiniciar a API volta tudo
para o estado inicial.

Endpoints da API:

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/events?search=` | Lista eventos, com busca opcional pelo nome |
| GET | `/events/:id` | Detalhe de um evento |
| POST | `/events/:id/reservations` | Reserva uma vaga (`{ memberName, memberEmail }`) |

Toda resposta usa o envelope `{ success, data, error }`.

---

## Arquitetura

### API (`apps/api`) — NestJS, Clean Architecture

```
src/
├── core/                         # Either, Entity, UniqueEntityID, UseCaseError
├── domain/
│   ├── enterprise/entities/      # Entidades de domínio (Event, Reservation)
│   └── application/
│       ├── repositories/         # Interfaces (classes abstratas) dos repositórios
│       └── use-cases/            # Regras de negócio + testes em __tests__/
└── infra/
    ├── database/                 # Implementação dos repositórios (aqui: em memória)
    ├── filters/                  # Tratamento global de erros
    └── http/
        ├── controllers/          # Rotas, validação com Zod
        ├── presenters/           # Formato da resposta (toHTTP)
        └── pipes/                # ZodValidationPipe
```

Fluxo de uma requisição:

```
Request → Controller (valida com Zod) → UseCase (retorna Either) → Repository → Presenter → Response
```

Convenções:

- Casos de uso **não lançam exceção**: retornam `left(new UseCaseError(...))` no
  erro e `right({ ... })` no sucesso. O controller converte o `left` em resposta HTTP.
- Validação de entrada fica no **controller** (Zod), nunca na entidade.
- Arquivos em kebab-case, classes em PascalCase. Na API, sem ponto e vírgula.

### Front (`apps/web`) — Next.js (App Router), React, Tailwind

```
src/
├── app/                  # Rotas (/eventos e /eventos/[id])
├── features/events/      # Tudo da funcionalidade de eventos
│   ├── components/
│   ├── hooks/            # Estado e chamadas (useEvents, useEvent...)
│   ├── services/         # Funções que chamam a API
│   └── types/
├── services/             # api-client.ts e endpoints.ts
└── lib/                  # Utilitários e formatação
```

---

## Suas tarefas

### 1. Bug: evento com mais reservas do que vagas

> "A **Imersão de Vendas** tem 50 vagas e terminou com **51 reservas**. A
> reserva a mais veio do aplicativo de celular, que chama a API diretamente."
> — equipe de eventos

Você pode reproduzir pelo site ou chamando a API (curl, Insomnia, Postman…).

### 2. Bug: data errada na tela

> "A **Imersão de Vendas** é no **sábado, 5 de dezembro**, mas no app aparece
> **sexta, 4 de dezembro**. O horário, 19:00, está certo."
> — membro da comunidade

### 3. Funcionalidade: filtrar eventos por cidade

A Enjoy agora tem eventos em várias cidades, e os membros querem ver só os da
sua.

- Na lista de eventos, um seletor de cidade com a opção **"Todas as cidades"** e
  as cidades que têm eventos.
- O filtro de cidade funciona **junto** com a busca por nome.
- O filtro é feito **pela API** (parâmetro na listagem), não só no front.
- Quando não houver evento para o filtro escolhido, a tela mostra uma mensagem clara.
- Siga o padrão do projeto, nas duas pontas.

**Diferenciais (opcionais):** o filtro escolhido fica guardado na URL (recarregar
a página mantém a cidade); testes novos cobrindo o que você mudou.

---

## Entrega

1. Crie um repositório seu a partir deste e faça as mudanças lá. Prefira
   **commits pequenos**, com mensagens que expliquem o que mudou.
2. Preencha a seção **"Minhas respostas"** abaixo.
3. Envie o link do repositório (público, ou privado com acesso para nós).

Depois da entrega, marcamos uma **conversa de 30 minutos** em que você mostra o
que fez e explica suas decisões.

**Sobre IA:** pode usar o que quiser para pesquisar e escrever código. Na
conversa vamos perguntar sobre cada mudança, então entregue só o que você
entende e consegue explicar.

**O que avaliamos:** se você achou a causa de cada bug (e não só escondeu o
sintoma), se seguiu o padrão do projeto, se o código ficou simples e se você
explica bem o que fez. Fazer menos e bem feito vale mais do que fazer muito.

---

## Minhas respostas

### Bug 1 — evento com mais reservas do que vagas

- **Causa:** no `CreateReservationUseCase` a checagem de lotação era
  `reservedCount > event.capacity`. Com 50 reservas e 50 vagas, `50 > 50` é
  falso, então a 51ª reserva passava. O site não deixava isso acontecer porque o
  front desabilita o botão quando `availableSeats <= 0`, mas o app de celular
  chama a API direto, e aí só a regra do back vale (e ela estava errada).
- **Correção:** troquei para `reservedCount >= event.capacity`. A regra fica no
  caso de uso, que é a fonte da verdade para qualquer cliente (site, app, curl).
- **Como verifiquei:** escrevi primeiro o teste "409 quando o evento já está
  lotado" (evento com 10 vagas e 10 reservas) e vi ele falhar; depois da correção
  todos os testes passam. Também testei na API rodando: a Imersão de Vendas
  começa com 49/50, a 50ª reserva retorna 201 e a 51ª retorna 409 "Evento esgotado".

### Bug 2 — data errada na tela

- **Causa:** `eventDate` é um dia do calendário, sem hora. No seed ele vira
  `new Date('2026-12-05')`, e o JavaScript interpreta uma data sem hora como
  **meia-noite em UTC**, então a API devolve `2026-12-05T00:00:00.000Z`. No
  front, `formatEventDate` formatava essa data no fuso do navegador. No Brasil
  (UTC-3), meia-noite UTC do dia 5 é 21h do dia 4, ou seja, sexta, 4 de
  dezembro. O horário aparecia certo porque `startTime` é um texto separado
  ("19:00") e não passa por conversão de fuso.
- **Correção:** a raiz é tratar um dia do calendário como se fosse um instante.
  Corrigi nas duas pontas:
  - **API:** o `EventPresenter` passou a devolver `eventDate` como data pura,
    `"2026-12-05"`, sem hora nem fuso. Assim a API diz exatamente o que o campo
    é, e nenhum cliente (site, app de celular) é induzido a converter para o fuso
    local. O app de celular precisa ler esse formato novo, que é o padrão
    ISO 8601 de data.
  - **Front:** em `apps/web/src/lib/format.ts`, passei `timeZone: "UTC"` para o
    `Intl.DateTimeFormat`. Isso continua necessário mesmo com a data pura, porque
    o JavaScript lê `new Date("2026-12-05")` como meia-noite UTC (é da
    especificação da linguagem). Sem formatar em UTC, o Brasil veria sexta, 4.
- **Como verifiquei:** reproduzi com Node formatando a mesma data em vários
  fusos (São Paulo e Manaus mostravam sexta, 4; Tóquio e UTC mostravam sábado, 5).
  Escrevi um teste para o `EventPresenter`, que falhou antes da mudança
  (`2026-12-05T00:00:00.000Z`) e passa depois (`2026-12-05`). Confirmei na API
  rodando que `GET /events/imersao-de-vendas` devolve `"eventDate":"2026-12-05"`
  e que a `formatEventDate` mostra "sáb., 05 de dezembro" no fuso de São Paulo.

### Filtro por cidade

- **O que fiz:**
  - **API:** `GET /events` aceita `?city=` (validado com Zod no controller), que
    passa pelo `ListEventsUseCase` até o `findMany` do repositório. Funciona junto
    com `?search=`. Criei também `GET /events/cities`
    (`ListCitiesUseCase` + `ListCitiesController` + `EventsRepository.findCities()`),
    que devolve as cidades que têm eventos, sem repetir e em ordem alfabética.
  - **Front:** um `<select>` ao lado da busca, com "Todas as cidades" e as cidades
    vindas da API (hook `useCities`). A cidade escolhida vai para o `useEvents`,
    que manda `city` para a API. Se a lista ficar vazia, a mensagem diz qual
    filtro não teve resultado (ex.: "Nenhum evento em Manaus com "jantar" no nome.").
  - **Diferenciais:** a cidade fica na URL (`/eventos?cidade=Manaus`), então
    recarregar ou compartilhar o link mantém o filtro. Também escrevi testes novos
    para o filtro por cidade, a combinação com a busca, o resultado vazio e a lista
    de cidades.
- **Decisões que tomei e por quê:**
  - **Uma rota para as cidades, em vez de tirar do resultado da lista:** se o
    seletor fosse montado a partir dos eventos listados, as cidades sumiriam assim
    que a busca por nome filtrasse a lista. Com uma rota própria, o seletor
    sempre mostra todas as cidades que têm eventos, e o app de celular também
    pode usá-la.
  - **Ordem dos controllers no `EventsModule`:** o `ListCitiesController` está
    registrado antes do `GetEventController`. Se a ordem fosse a contrária,
    `GET /events/cities` cairia em `GET /events/:id` com `id = "cities"` e
    retornaria "Evento não encontrado". Testei as duas ordens para confirmar.
  - **O filtro de cidade funciona igual à busca por nome que já existia:** não
    diferencia maiúsculas, ignora espaços nas pontas e aceita parte do nome
    ("são" traz "São Paulo" e "São Luís"). Assim o app de celular, ou qualquer
    outro cliente da API, não precisa mandar o nome exato da cidade. No site o
    seletor já manda o nome completo, então para ele não muda nada.
  - **Só a cidade vai para a URL, não a busca:** foi o que o enunciado pediu. A
    busca muda a cada tecla, e trocar a URL a cada tecla poluiria o histórico.
  - Usei `router.replace` (e não `push`) para trocar de cidade não encher o
    botão "voltar" do navegador. Envolvi a página em `<Suspense>` porque o Next
    exige isso para componentes que usam `useSearchParams`.

### Se eu tivesse mais tempo

- **Reservas simultâneas:** a correção do Bug 1 resolve o caso do app, mas ainda
  existe uma condição de corrida. O caso de uso conta as reservas e só depois
  cria a nova; se duas requisições chegarem ao mesmo tempo para a última vaga,
  as duas podem contar 49 antes de qualquer uma salvar. Com um banco real
  (Prisma + PostgreSQL), eu resolveria isso numa transação com lock da linha do
  evento, ou com um contador de vagas atualizado de forma atômica.
- **Testes no front:** o projeto web não tem testes configurados. Eu adicionaria
  testes para `formatEventDate` (rodando com fuso UTC-3) e para o seletor de cidade.
- **Debounce na busca:** hoje cada tecla na busca dispara uma requisição.
