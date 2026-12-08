# Tatame Connect — Web

Front-end do Tatame Connect, plataforma que conecta **professores de jiu-jitsu** a **academias** que precisam de professores. O professor monta o perfil com faixa, especialidades, disponibilidade e valor; a academia busca professores com filtros e abre o perfil completo.

API em Spring Boot: [tatame-connect-service](https://github.com/andrematukiwa/tatame-connect-service).

## Stack

| | |
|---|---|
| Framework | Angular 20 (standalone components, signals, rotas com lazy loading) |
| Linguagem | TypeScript 5.9 |
| Formulários | Reactive Forms |
| HTTP | `HttpClient` com interceptor funcional que envia o JWT |
| Estilo | SCSS |
| Deploy | Vercel (configurado em `vercel.json`) |

## Telas

| Rota | Acesso | Tela |
|---|---|---|
| `/` | público | Página inicial |
| `/login` | público | Login |
| `/cadastro` | público | Escolha entre cadastro de professor ou de academia |
| `/cadastro/professor` | público | Cadastro de professor |
| `/cadastro/academia` | público | Cadastro de academia |
| `/professor/perfil` | professor | Edição do perfil, foto e certificado |
| `/academia/dashboard` | academia | Busca de professores com filtros por cidade, faixa, especialidade e valor |
| `/academia/professores/:id` | academia | Perfil completo de um professor |
| `/academia/perfil` | academia | Edição do perfil da academia |

## Como funciona a autenticação

- O login e o cadastro devolvem um JWT, guardado no `localStorage` pelo `AuthService`.
- O `authInterceptor` adiciona `Authorization: Bearer <token>` em todas as chamadas à API.
- O `authGuard` protege as rotas privadas e confere o perfil exigido em `data.role` (`PROFESSOR` ou `ACADEMIA`); sem login ou com o perfil errado, redireciona para `/login`.

## Como executar

Pré-requisitos: Node.js 20.19+ (ou 22.12+) e a [API](https://github.com/andrematukiwa/tatame-connect-service) rodando em `http://localhost:8081`.

```bash
npm install
npm start
```

Acesse `http://localhost:4200`.

A URL da API fica em `src/environments/environment.ts` (desenvolvimento) e `src/environments/environment.prod.ts` (produção).

### Build de produção

```bash
npm run build
```

Os arquivos saem em `dist/tatame-connect-web/browser`, que é a pasta publicada pela Vercel.

## Estrutura

```
src/app/
├── core/
│   ├── guards/         authGuard (login + perfil)
│   ├── interceptors/   authInterceptor (JWT)
│   ├── models/         tipos de auth, professor e academia
│   ├── services/       chamadas à API
│   └── utils/          tratamento de erros da API
├── features/
│   ├── home/
│   ├── auth/           login e cadastros
│   ├── professor/      edição de perfil
│   └── academia/       busca, detalhe do professor e edição de perfil
└── shared/
    └── navbar/
```
