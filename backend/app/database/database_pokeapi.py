import aiosqlite

DB_FILE = "pokemon_stats.db"

async def init_db():
    async with aiosqlite.connect(DB_FILE) as db:
        await db.execute('''
            CREATE TABLE IF NOT EXISTS general_stats (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                average_weight REAL,
                average_height REAL,
                total_pokemons INTEGER
            )
        ''')

        await db.execute('''
            CREATE TABLE IF NOT EXISTS type_stats (
                type_name TEXT PRIMARY KEY,
                count INTEGER
            )
        ''')
        await db.commit()