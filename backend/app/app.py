from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.services import pokeapi_service
from app.database import database_pokeapi

@asynccontextmanager
async def lifespan(app: FastAPI):
    await database_pokeapi.init_db()
    await pokeapi_service.seed_database_if_empty()
    yield

app = FastAPI(title="Pokémon Dashboard API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "API Pokémon"}

@app.get("/pokemons")
async def get_pokemons(
    limit: int = Query(20, ge=1, description="Itens por página"),
    offset: int = Query(0, ge=0, description="Itens para pular")
):
    return await pokeapi_service.fetch_pokemons(limit, offset)

@app.get("/pokemons/{pokemon_id}")
async def get_pokemon_details(pokemon_id: str):
    return await pokeapi_service.fetch_pokemon_by_id(pokemon_id)

@app.get("/pokemons/type/{type_name}")
async def get_pokemons_by_type(type_name: str):
    return await pokeapi_service.fetch_pokemons_by_type(type_name)

@app.get("/stats/types")
async def get_stats_types():
    stats = await pokeapi_service.get_stats_from_db()
    return {"types": stats["types"]}

@app.get("/stats/weight")
async def get_stats_weight():
    stats = await pokeapi_service.get_stats_from_db()
    return {"average_weight": stats["average_weight"]}

@app.get("/stats/height")
async def get_stats_height():
    stats = await pokeapi_service.get_stats_from_db()
    return {"average_height": stats["average_height"]}