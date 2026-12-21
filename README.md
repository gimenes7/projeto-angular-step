# projeto-angular-step

Projeto final do curso de Angular: aplicação de **gestão de produtos (CRUD)** com autenticação JWT, consumindo a API REST `https://projeto-node-step-t5i1.vercel.app`.

O código do app fica em [`projeto-angular-step/`](projeto-angular-step/).

## Funcionalidades

- **Auth:** login, registro (com perfil `admin` ou `user`), token JWT salvo no `localStorage`
- **Produtos:** listagem com tabela, criação, edição, exclusão e filtro com autocomplete
- **Layout:** header com tema claro/escuro (salvo no `localStorage`), usuário logado, logout e menu mobile
- **Segurança:** `authGuard` e `adminGuard` protegendo as rotas e interceptor que envia `Authorization: Bearer <token>`

## Tecnologias

- Angular 22 (standalone components, signals, lazy loading)
- Angular Material
- RxJS (`debounceTime`, `distinctUntilChanged`, `switchMap` no filtro)
- Reactive Forms com validação customizada

## Arquitetura

```
src/app/
├── core/       → models, services, guards, interceptors, utils (singletons)
├── shared/     → componentes, pipes e diretivas reutilizáveis
└── features/   → auth, products e layout (carregados via lazy loading)
```

## Como rodar

```bash
cd projeto-angular-step
npm install
npm start
```

Acesse `http://localhost:4200`.

## Build e deploy

```bash
npm run build
```

O deploy é feito na Vercel com **Root Directory** `projeto-angular-step`. O `vercel.json` já configura o fallback de SPA.
