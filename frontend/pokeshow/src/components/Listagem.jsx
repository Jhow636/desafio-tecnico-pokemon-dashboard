import { useState, useEffect } from 'react';
import api from '../services/api';

function Listagem() {
  const [pokemons, setPokemons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [offset, setOffset] = useState(0);
  const limit = 20;

  const [selectedType, setSelectedType] = useState("");

  useEffect(() => {
    setLoading(true);
    setError(null);

    if (selectedType !== "") {
      api.get(`/pokemons/type/${selectedType}`)
        .then((response) => {
          setPokemons(response.data.results);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Erro ao filtrar por tipo:", err);
          setError("Não foi possível carregar os Pokémons desse tipo. Tente novamente mais tarde.");
          setLoading(false);
        });
    } else {
      api.get(`/pokemons?limit=${limit}&offset=${offset}`)
        .then((response) => {
          setPokemons(response.data.results);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Erro ao buscar pokémons:", err);
          setError("Parece que a PokéAPI ou nosso servidor está fora do ar. Volte daqui a pouquinho!");
          setLoading(false);
        });
    }
  }, [offset, selectedType]);

  const nextPage = () => setOffset(offset + limit);
  const prevPage = () => setOffset(offset > 0 ? offset - limit : 0);

  return (
    <div className="w-full">
      <h2 className="text-3xl font-bold text-center text-gray-100 mb-8">
        Lista de Pokémons
      </h2>

      <div className="flex flex-wrap justify-center items-center gap-4 mb-10">

        <select
          value={selectedType}
          onChange={(e) => {
            setSelectedType(e.target.value);
            setOffset(0);
          }}
          className="bg-gray-800 text-white border border-gray-600 rounded-sm px-4 py-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
        >
          <option value="">Todos os Tipos</option>
          <option value="fire">Fire (Fogo)</option>
          <option value="water">Water (Água)</option>
          <option value="grass">Grass (Planta)</option>
          <option value="electric">Electric (Elétrico)</option>
          <option value="bug">Bug (Inseto)</option>
          <option value="poison">Poison (Venenoso)</option>
          <option value="normal">Normal</option>
        </select>

        {selectedType === "" && (
          <div className="flex gap-3">
            <button
              onClick={prevPage}
              disabled={offset === 0}
              className="px-5 py-2 rounded-sm font-semibold text-white bg-gray-600 hover:bg-gray-800 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
            >
              Página Anterior
            </button>
            <button
              onClick={nextPage}
              className="px-5 py-2 rounded-sm font-semibold text-white bg-gray-600 hover:bg-gray-800 transition-colors"
            >
              Próxima Página
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-40">
          <p className="text-xl text-gray-400 animate-pulse">Carregando Pokémons...</p>
        </div>
      ) : error ? (
        <div className="flex justify-center items-center h-40">
          <div className="bg-red-900 text-white p-6 rounded-sm shadow-lg text-center max-w-lg">
            <h3 className="font-bold text-xl mb-2 flex items-center justify-center gap-2">
               Ops! Algo deu errado.
            </h3>
            <p className="text-red-200">{error}</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-8">
          {pokemons.map((poke) => {
            if (!poke.url) return null;
            const urlParts = poke.url.split('/');
            const id = urlParts[urlParts.length - 2];
            const imageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

            return (
              <div
                key={poke.name}
                className="w-60 h-[24rem] bg-gradient-to-br from-yellow-300 via-yellow-400 to-orange-400 rounded-sm p-3 shadow-lg border-[6px] border-yellow-200 hover:shadow-2xl hover:-translate-y-4 transition-all duration-300 flex flex-col cursor-pointer"
              >
                <div className="flex justify-between items-end px-2 mb-2">
                  <h3 className="capitalize text-xl font-extrabold text-gray-900 tracking-tight drop-shadow-sm">
                    {poke.name}
                  </h3>
                  <span className="text-red-700 font-bold text-sm drop-shadow-sm">
                    50 HP
                  </span>
                </div>
                <div className="bg-gray-100 rounded-sm border-[3px] border-gray-400 h-44 flex items-center justify-center shadow-inner relative">
                  <img
                    src={imageUrl}
                    alt={poke.name}
                    className="w-32 h-32 object-contain drop-shadow-xl hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <div className="bg-gray-800 rounded-lg mt-3 p-3 flex-grow border-2 border-gray-600 flex flex-col justify-center items-center text-center">
                  <p className="text-yellow-400 font-bold text-[10px] tracking-widest uppercase mb-1">
                    Nº {String(id).padStart(3, '0')}
                  </p>
                  <p className="text-gray-300 text-xs italic">
                    Who is That Pokemon It's Pikachuuu!
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Listagem;