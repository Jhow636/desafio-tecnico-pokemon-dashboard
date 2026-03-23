import { useState, useEffect } from 'react';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

function Dashboard() {
  const [stats, setStats] = useState({
    types: [],
    weight: 0,
    height: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [typesRes, weightRes, heightRes] = await Promise.all([
          api.get('/stats/types'),
          api.get('/stats/weight'),
          api.get('/stats/height')
        ]);

        const rawTypes = typesRes.data.types;
        const formattedTypes = Object.keys(rawTypes).map(key => ({
          name: key,
          quantidade: rawTypes[key]
        }));

        setStats({
          types: formattedTypes,
          weight: weightRes.data.average_weight,
          height: heightRes.data.average_height
        });

        setLoading(false);
      } catch (error) {
        console.error("Erro ao buscar estatísticas:", error);
        setError("Parece que a PokéAPI ou nosso servidor está fora do ar. Volte daqui a pouquinho!");
        setLoading(false);
      }
    };

    fetchStats();
  }, []);
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-xl text-gray-400 animate-pulse">Calculando estatísticas dos Pokémons...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="bg-red-900 text-white p-6 rounded-sm shadow-lg text-center max-w-lg">
          <h3 className="font-bold text-xl mb-2 flex items-center justify-center gap-2">
            Ops! Algo deu errado.
          </h3>
          <p className="text-red-200">{error}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="w-full text-white">
      <h2 className="text-3xl font-bold text-center text-gray-400 mb-10">
        Dashboard de Estatísticas
      </h2>

      <div className="flex flex-wrap justify-center gap-8 mb-12">

        <div className="bg-gray-800 border border-gray-700 p-6 rounded-sm text-center w-56 shadow-lg">
          <h3 className="text-gray-400 font-medium uppercase tracking-wider text-sm mb-2">Média de Peso</h3>
          <p className="text-4xl font-extrabold text-blue-400">
            {stats.weight} <span className="text-lg text-blue-700">kg</span>
          </p>
        </div>

        <div className="bg-gray-800 border border-gray-700 p-6 rounded-sm text-center w-56 shadow-lg">
          <h3 className="text-gray-400 font-medium uppercase tracking-wider text-sm mb-2">Média de Altura</h3>
          <p className="text-4xl font-extrabold text-blue-400">
            {stats.height} <span className="text-lg text-blue-700">m</span>
          </p>
        </div>

      </div>

      <div className="bg-gray-800 border border-gray-700 p-6 rounded-sm shadow-lg">
        <h3 className="text-xl font-bold text-center text-gray-200 mb-6">
          Quantidade de Pokémons por Tipo
        </h3>
        <div className="w-full h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.types} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
              <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
              <Tooltip
                cursor={{ fill: '#1F2937' }}
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '0.5rem', color: '#F3F4F6' }}
              />
              <Bar dataKey="quantidade" fill="#3B82F6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}

export default Dashboard;