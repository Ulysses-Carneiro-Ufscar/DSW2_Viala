import { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { VialaContext, VialaDispatchContext } from '../context/VialaContext';

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { usuario } = useContext(VialaContext);
  const dispatch = useContext(VialaDispatchContext);
  const [menuAberto, setMenuAberto] = useState(false);

  function getTabClass(path) {
    const isActive = location.pathname === path;
    if (isActive) {
      return 'pb-2.5 text-sm font-bold text-sky-700 border-b-2 border-sky-700';
    }
    return 'pb-2.5 text-sm font-medium text-slate-500 border-b-2 border-transparent hover:text-slate-900';
  }

  function handleSair() {
    dispatch({ type: 'fazerLogout' });
    setMenuAberto(false);
    if (location.pathname === '/minhas-viagens') {
      navigate('/');
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 md:rounded-t-2xl lg:rounded-t-none">
      <div className="flex items-center justify-between py-3 px-4 md:px-7">
        <Link
          to="/"
          onClick={() => setMenuAberto(false)}
          className="flex items-center gap-1.5 text-slate-900 font-extrabold text-xl tracking-tight"
          title="Página Inicial Vialá"
        >
          <span className="material-icons text-sky-700 text-2xl">location_on</span>
          <span>Vialá</span>
        </Link>

        <div className="relative flex items-center gap-2 md:gap-3">
          {usuario ? (
            <strong className="text-xs font-semibold text-slate-900 max-w-[140px] truncate sm:max-w-none">
              {usuario.nome}
            </strong>
          ) : (
            <Link
              to="/login"
              className="text-sm font-semibold text-slate-700 px-3 py-1.5 rounded-md hover:bg-slate-100 transition-colors"
            >
              Entrar
            </Link>
          )}

          <button
            className="flex items-center justify-center p-1.5 text-slate-700 hover:text-slate-900 cursor-pointer"
            type="button"
            onClick={() => usuario && setMenuAberto(!menuAberto)}
            aria-label="Menu principal"
          >
            <span className="material-icons">menu</span>
          </button>

          {usuario && menuAberto && (
            <div className="absolute right-0 top-full mt-2 w-36 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-50">
              <button
                type="button"
                onClick={handleSair}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                Sair
              </button>
            </div>
          )}
        </div>
      </div>

      <nav className="flex gap-4 px-4 border-t border-transparent md:gap-6 md:px-7" aria-label="Navegação de seções">
        <Link to="/" onClick={() => setMenuAberto(false)} className={getTabClass('/')}>
          Passagens
        </Link>
        <Link to="/rotas" onClick={() => setMenuAberto(false)} className={getTabClass('/rotas')}>
          Rotas
        </Link>
        {usuario && (
          <Link
            to="/minhas-viagens"
            onClick={() => setMenuAberto(false)}
            className={getTabClass('/minhas-viagens')}
          >
            Minhas viagens
          </Link>
        )}
      </nav>
    </header>
  );
}
