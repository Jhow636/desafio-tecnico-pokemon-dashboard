import httpx
import asyncio
from fastapi import HTTPException
import aiosqlite
from app.database.database_pokeapi import DB_FILE

POKEAPI_BASE_URL = "https://pokeapi.co/api/v2/"

pokemon_cache = {}

async def fetch_pokemons(limit: int = 20, offset: int = 0):
    cache_key = f"pokemons_{limit}_{offset}"

    if cache_key in pokemon_cache:
        return pokemon_cache[cache_key]

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{POKEAPI_BASE_URL}/pokemon?limit={limit}&offset={offset}")
            response.raise_for_status()
            data = response.json()

            pokemon_cache[cache_key] = data
            return data

    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Erro ao comunicar com a PokéAPI: {str(e)}")


async def fetch_pokemon_by_id(pokemon_id: str):
    cache_key = f"pokemon_{pokemon_id}"

    if cache_key in pokemon_cache:
        return pokemon_cache[cache_key]

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{POKEAPI_BASE_URL}/pokemon/{pokemon_id}")
            response.raise_for_status()
            data = response.json()

            pokemon_cache[cache_key] = data
            return data

    except httpx.HTTPStatusError as e:
        if e.response.status_code == 404:
            raise HTTPException(status_code=404, detail="Pokémon não encontrado.")
        raise HTTPException(status_code=502, detail="Erro na PokéAPI.")


async def seed_database_if_empty():
    async with aiosqlite.connect(DB_FILE) as db:
        cursor = await db.execute("SELECT COUNT(*) FROM general_stats")
        row = await cursor.fetchone()

        if row[0] > 0:
            return

        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(f"{POKEAPI_BASE_URL}/pokemon?limit=150")
                response.raise_for_status()
                basic_list = response.json()["results"]

                tasks = [client.get(poke["url"]) for poke in basic_list]
                responses = await asyncio.gather(*tasks)

                total_weight = 0
                total_height = 0
                types_count = {}
                valid_pokemons = 0

                for res in responses:
                    if res.status_code == 200:
                        data = res.json()
                        valid_pokemons += 1
                        total_weight += data["weight"]
                        total_height += data["height"]

                        for t in data["types"]:
                            type_name = t["type"]["name"]
                            types_count[type_name] = types_count.get(type_name, 0) + 1

                avg_weight = round(total_weight / valid_pokemons, 2) if valid_pokemons > 0 else 0
                avg_height = round(total_height / valid_pokemons, 2) if valid_pokemons > 0 else 0


                await db.execute(
                    "INSERT INTO general_stats (id, average_weight, average_height, total_pokemons) VALUES (1, ?, ?, ?)",
                    (avg_weight, avg_height, valid_pokemons)
                )

                for t_name, count in types_count.items():
                    await db.execute(
                        "INSERT INTO type_stats (type_name, count) VALUES (?, ?)",
                        (t_name, count)
                    )

                await db.commit()

        except Exception as e:
            print(f"Erro ao popular banco de dados: {e}")



async def get_stats_from_db():
    async with aiosqlite.connect(DB_FILE) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute("SELECT average_weight, average_height FROM general_stats WHERE id = 1")
        general = await cursor.fetchone()

        cursor_types = await db.execute("SELECT type_name, count FROM type_stats")
        types_rows = await cursor_types.fetchall()

        types_dict = {row["type_name"]: row["count"] for row in types_rows}

        return {
            "average_weight": general["average_weight"] if general else 0,
            "average_height": general["average_height"] if general else 0,
            "types": types_dict
        }

async def fetch_pokemons_by_type(type_name: str):
    cache_key = f"type_{type_name}"

    if cache_key in pokemon_cache:
        return pokemon_cache[cache_key]

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{POKEAPI_BASE_URL}/type/{type_name}")
            response.raise_for_status()
            data = response.json()

            results = [{"name": p["pokemon"]["name"], "url": p["pokemon"]["url"]} for p in data["pokemon"]]

            formatted_data = {"results": results}
            pokemon_cache[cache_key] = formatted_data
            return formatted_data

    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Erro ao buscar tipo: {str(e)}")