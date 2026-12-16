# Vialá - DSW2 (UFSCar)

Aplicação web full-stack para busca, visualização em mapa e reserva de passagens e rotas multimodais, desenvolvida para a disciplina de Desenvolvimento de Software para Web 2 (DC/UFSCar).

---

## Membros da Equipe

| Nome Completo | RA | Perfil GitHub |
| :--- | :--- | :--- |
| Pietro Bernardo Dutra Scaglione | 824375 | [PietroBscaglione](https://github.com/PietroBscaglione) |
| Samuel Gerga Martins | 821772 | [Hakirius](https://github.com/Hakirius) |
| Ulysses Santos Carneiro | 821654 | [Ulysses-Carneiro-Ufscar](https://github.com/Ulysses-Carneiro-Ufscar) |

## Protótipo no Figma

[Viajalá - Web2 (Figma)](https://www.figma.com/design/2thBTZWr0IupoZfa2dFi5u/Viajal%C3%A1---Web2?node-id=17-469&t=GpIQUuMc6FUPXARt-1)

---

## Fluxo da Aplicação

```
[1. Passagens (/)]
   │
   ▼ (Buscar passagens)
[2. Rotas: Lista de passagens (/rotas)]
   │
   ▼ (Selecionar)
[3. Rotas: Ver rotas no mapa (/rotas)]
   │
   ├── (Deslogado) ──► [4. Login / Cadastro (/login)] ──┐
   │                                                    ▼
   └── (Logado) ───────────────────────────────► [5. Minhas viagens (/minhas-viagens)]
```

### Funcionalidades Implementadas (Etapa 2)

- **Passagens (`/`):** busca de origem e destino com autocomplete, inversão de cidades, seleção de data e passageiros, com validação antes de navegar.
- **Rotas (`/rotas`):**
  - **Lista de passagens:** filtro por modalidade (`Todos`, `Ônibus`, `Avião`, `Caronas`, `Multimodal`) com dados vindos da API REST.
  - **Ver rotas no mapa:** mapa interativo com **Leaflet + OpenStreetMap** e traçado rodoviário real via API **OSRM**, visualização do mapa de poltronas e confirmação da viagem.
- **Login / Cadastro (`/login`):** autenticação e criação de conta integradas ao back-end. No envio, o front-end obtém a latitude e a longitude pela **API de Geolocalização do navegador** (`navigator.geolocation`) e as envia junto com as credenciais. O back-end gera um **token** (UUID) associado ao usuário e a essa localização e o devolve na resposta. Se o usuário negar a permissão de localização, o login continua e o token é gerado com a localização marcada como indisponível.
- **Minhas viagens (`/minhas-viagens`):** disponível apenas para usuários autenticados; lista e permite cancelar reservas salvas no back-end.
- **Persistência no navegador (`sessionStorage`):** guarda o usuário logado, o token de sessão com a localização (`viala:sessao`) e a última busca realizada. Os dados duram enquanto a aba estiver aberta e são apagados ao fechá-la.

---

## Arquitetura do Projeto

```
DSW2_Viala/
├── backend/                              # API REST em Node.js + Express (porta 5000)
│   ├── package.json
│   ├── src/
│   │   ├── data/
│   │   │   └── database.json             # Persistência em JSON (com cache em memória)
│   │   └── js/
│   │       ├── main.js                   # Servidor Express + CORS + rotas
│   │       ├── persistence/              # Acesso aos dados (database, users, trips, reservations)
│   │       ├── routes/                   # Endpoints REST (/users, /trips, /reservations)
│   │       └── utils/utils.js            # CustomError e tratamento de erros HTTP
│   └── tests/endpoints.http              # Requisições de teste (REST Client)
├── frontend/                             # SPA em React 19 + Vite + React Router 7 + Tailwind CSS v4
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/assets/                    # Imagens estáticas (Salvador_Bahia.jpg, Mapa_de_poltronas.png)
│   └── src/
│       ├── App.jsx                       # Definição de rotas
│       ├── main.jsx                      # Ponto de entrada + VialaProvider
│       ├── index.css                     # Diretiva do Tailwind CSS v4
│       ├── context/VialaContext.jsx      # Estado global (Context + useReducer + sessionStorage)
│       ├── services/api.js               # Cliente fetch para comunicação com o back-end
│       ├── components/                   # Header, MessageBanner, MultimodalMap, SeatModal, TicketCard, TripCard
│       └── pages/                        # Layout, Passagens, Rotas, Login, MinhasViagens
└── README.md
```

---

## Execução Local

Abra **dois terminais** (um para o back-end e outro para o front-end):

### 1. Back-end (porta `5000`)

```bash
cd backend
npm install
npm start
```

> Para recarga automática durante o desenvolvimento, use `npm run dev`.

### 2. Front-end (Vite + Tailwind CSS v4)

```bash
cd frontend
npm install
npm run dev
```

Acesse no navegador o endereço exibido pelo Vite (por padrão `http://localhost:5173`).

### Endpoints da API

- `GET /health` — verificação de status do servidor
- `GET /trips/cities` — lista de cidades e modalidades
- `GET /trips?origin=...&destination=...` — busca de opções de viagem
- `POST /users` — cadastro de usuário (também devolve `token` e `localizacao`)
- `POST /users/login` — autenticação de usuário; recebe `{ email, senha, localizacao: { latitude, longitude } }` e devolve os dados do usuário com `token` e `localizacao`
- `GET /users?email=...` — consulta de usuário por e-mail
- `GET /reservations?userId=...` — listagem de reservas do usuário
- `POST /reservations` — criação de reserva
- `DELETE /reservations/:id` — cancelamento de reserva
