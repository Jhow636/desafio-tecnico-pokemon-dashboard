import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Listagem from './components/Listagem';
import Dashboard from './components/Dashboard';

function App() {
  return (
    <Router>
      <div className="max-w-6xl mx-auto p-5">
        <nav className="flex justify-center gap-6 mb-8 pb-4 border-b-2 border-gray-700">
          <Link to="/" className="text-gray-400 text-lg font-bold hover:text-gray-600 transition-colors">
            Pokédex (Listagem)
          </Link>
          <Link to="/dashboard" className="text-gray-400 text-lg font-bold hover:text-gray-600 transition-colors">
            Dashboard (Gráficos)
          </Link>
        </nav>
        <Routes>
          <Route path="/" element={<Listagem />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>

      </div>
    </Router>
  );
}

export default App;