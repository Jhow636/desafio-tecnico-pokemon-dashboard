# Dashboard de Pokémons - Desafio Técnico Full Stack Júnior

Este é um projeto Full Stack desenvolvido como Desafio Técnico, focado em exibir uma listagem de Pokémons simulando o visual de cartas TCG e um dashboard interativo com estatísticas, consumindo dados diretamente da [PokéAPI](https://pokeapi.co/).

## Tecnologias Utilizadas

**Backend (Python):**
* **[FastAPI](https://fastapi.tiangolo.com/):** Framework web assíncrono e de alto desempenho.
* **[Uvicorn](https://www.uvicorn.org/):** Servidor ASGI ultrarrápido.
* **[HTTPX](https://www.python-httpx.org/) & Asyncio:** Consumo concorrente da PokéAPI.
* **[aiosqlite](https://aiosqlite.omnilib.dev/):** Driver assíncrono para persistência e cache no banco de dados SQLite.

**Frontend (React):**
* **[Vite](https://vitejs.dev/) + React:** Construção super rápida da interface (SPA).
* **[Tailwind CSS](https://tailwindcss.com/):** Estilização utilitária para componentes responsivos e customizados (Cartas TCG).
* **[Recharts](https://recharts.org/):** Visualização de dados matemáticos dinâmicos.
* **[React Router DOM](https://reactrouter.com/):** Navegação fluida sem recarregamento da página.
* **[Axios](https://axios-http.com/):** Cliente HTTP para comunicação com o backend.

## Diferenciais Implementados

* **Gráficos Dinâmicos:** Utilização do Recharts para exibição de quantidade de Pokémons por tipo.
* **Cache e Pré-cálculo (Estatísticas):** O backend realiza o download concorrente dos dados e calcula médias ao iniciar o servidor, salvando no banco `pokemon_stats.db` para carregamento instantâneo do Dashboard.
* **Cache em Memória:** Utilizado um dicionário Python em tempo de execução para evitar chamadas repetidas à API durante a paginação.
* **Separação de Camadas (Clean Code):** O backend separa explicitamente Roteamento (`app.py`), Regras de Negócio/Integração (`pokeapi_service.py`) e Persistência (`database_pokeapi.py`).
* **UX e Tratamento de Erros:** O Frontend possui estados claros de Loading (`animate-pulse`) e mensagens amigáveis caso o servidor ou a internet falhem.
* **UI Customizada:** Listagem de Pokémons renderizada simulando cards do Pokémon TCG.

## Estrutura do Projeto

```text
desafio-tecnico-pokemon-dashboard/
├── backend/
│   ├── app/
│   │   ├── database/
│   │   │   └── database_pokeapi.py    # Configuração das tabelas do SQLite
│   │   ├── services/
│   │   │   └── pokeapi_service.py     # Lógica de consumo da PokéAPI e Cache
│   │   └── app.py                     # Rotas principais do FastAPI
│   ├── main.py                        # Ponto de entrada (Motor de inicialização Uvicorn)
│   ├── pokemon_stats.db               # Banco de Dados local gerado automaticamente
│   └── requirements.txt               # Dependências do Python
└── frontend/
    └── pokeshow/                      # Aplicação React/Vite
        ├── src/
        │   ├── components/
        │   │   ├── Dashboard.jsx      # Tela de Estatísticas e Gráficos
        │   │   └── Listagem.jsx       # Tela principal (Pokédex TCG)
        │   ├── services/
        │   │   └── api.js             # Configuração do Axios
        │   ├── App.jsx                # Rotas do React Router DOM
        │   ├── index.css              # Diretivas do Tailwind
        │   └── main.jsx               # Ponto de entrada do React
        ├── tailwind.config.js
        └── package.json               # Dependências do Node