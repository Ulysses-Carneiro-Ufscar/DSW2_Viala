import { useContext, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { VialaContext, VialaDispatchContext } from '../context/VialaContext';

export function Header() {
  const location = useLocation();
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
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-xs font-semibold text-slate-600">
                Olá, <strong className="text-slate-900">{usuario.nome}</strong>
              </span>
              <button
                type="button"
                onClick={handleSair}
                className="text-sm font-semibold text-slate-700 px-3 py-1.5 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Sair
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              onClick={() => setMenuAberto(false)}
              className="text-sm font-semibold text-slate-700 px-3 py-1.5 rounded-md hover:bg-slate-100 transition-colors"
            >
              Entrar
            </Link>
          )}

          <button
            className="flex items-center justify-center p-1.5 text-slate-700 hover:text-slate-900 cursor-pointer"
            type="button"
            onClick={() => setMenuAberto(!menuAberto)}
            aria-label="Menu principal"
          >
            <span className="material-icons">{menuAberto ? 'close' : 'menu'}</span>
          </button>

          {menuAberto && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-xl p-2 flex flex-col gap-1 z-50">
              <Link
                to="/"
                onClick={() => setMenuAberto(false)}
                className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-700"
              >
                Buscar passagens
              </Link>
              <Link
                to="/rotas"
                onClick={() => setMenuAberto(false)}
                className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-700"
              >
                Rotas e mapa
              </Link>
              <Link
                to="/minhas-viagens"
                onClick={() => setMenuAberto(false)}
                className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-700"
              >
                Minhas viagens
              </Link>
              <div className="border-t border-slate-100 my-1"></div>
              {usuario ? (
                <button
                  type="button"
                  onClick={handleSair}
                  className="text-left px-3 py-2 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  Sair ({usuario.nome})
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMenuAberto(false)}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-sky-700 hover:bg-sky-50"
                >
                  Entrar na conta
                </Link>
              )}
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
        <Link
          to="/minhas-viagens"
          onClick={() => setMenuAberto(false)}
          className={getTabClass('/minhas-viagens')}
        >
          Minhas viagens
        </Link>
      </nav>
    </header>
  );
}
