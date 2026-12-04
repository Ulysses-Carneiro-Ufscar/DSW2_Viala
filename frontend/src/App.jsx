import { BrowserRouter, Routes, Route } from 'react-router';
import Layout from './pages/Layout';
import Passagens from './pages/Passagens';
import Rotas from './pages/Rotas';
import MinhasViagens from './pages/MinhasViagens';
import Login from './pages/Login';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Passagens />} />
          <Route path="rotas" element={<Rotas />} />
          <Route path="minhas-viagens" element={<MinhasViagens />} />
          <Route path="login" element={<Login />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
