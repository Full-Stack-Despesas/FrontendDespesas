# FrontendDespesas

Front-end do sistema de **controle de despesas pessoais** (React 19 + Vite + Tailwind CSS).
Faz parte do projeto da **Equipe 3: Containers e Arquitetura Serverless**:

| Repositório | Papel |
| --- | --- |
| [AtividadeAPI----Despesas](https://github.com/Full-Stack-Despesas/AtividadeAPI----Despesas) | Back-end Express + Docker Compose (Parte A) |
| **FrontendDespesas** (este) | Interface web |
| [FunctionDespesas](https://github.com/LorenzoBrunoBueno/FunctionsDespesas) | Azure Function `categorias` (Parte B) |

## Funcionalidades

| Página | O que faz | Back-end usado |
| --- | --- | --- |
| Login | Autentica e guarda o JWT no `localStorage` | API Express |
| Dashboard | Total gasto, quantidade, gastos por categoria, últimas despesas | API Express |
| Despesas | Cadastro, edição, exclusão e filtros | API Express |
| Categorias | **Consulta e cadastro** | **Azure Function** (quando `VITE_FUNCTION_URL` está definida) |
| Categorias | Edição e exclusão | API Express |

## Integração com os dois modelos de arquitetura

```
src/services/api.js             axios → VITE_API_URL      (API Express em container)
src/services/serverlessApi.js   axios → VITE_FUNCTION_URL (Azure Function)
src/services/categoriesService.js  escolhe o destino: com VITE_FUNCTION_URL, GET/POST de categorias vão para a função
```

- O **mesmo JWT** obtido no login é enviado para os dois back-ends (interceptor do axios).
- Com a função ativa, a página Categorias mostra *"Consulta e cadastro via Azure Functions (serverless)"*.
- Se o container da API cair, a listagem e o cadastro de categorias **continuam funcionando** pela função.
  Isso é usado no experimento de comparação entre os modelos.

## Configuração

Copie `.env.example` para `.env` (o `.env` não vai para o Git):

```bash
cp .env.example .env
```

| Variável | Exemplo | Descrição |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:3000/api/v2` | API Express (container `api`) |
| `VITE_FUNCTION_URL` | `http://localhost:7071/api` (local) ou `https://<app>.azurewebsites.net/api` (Azure) | Vazia = tudo pela API Express |

## Executando

```bash
# 1. back-end: cd ../AtividadeAPI----Despesas && docker compose up -d --build
# 2. (opcional, local) função: cd ../FunctionDespesas && func start
npm install
npm run dev        # http://localhost:5173  (login: lorenzo@email.com / 123456)
```

Outros comandos: `npm run build` (gera `dist/`), `npm run preview`, `npm run lint`.

> Ao trocar o `.env`, reinicie o `npm run dev`: o Vite só lê as variáveis na inicialização.
> A origem `http://localhost:5173` precisa estar liberada no CORS da Function App (`az functionapp cors add`).
