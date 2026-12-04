import { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  VialaContext,
  VialaDispatchContext,
  formatDisplayDate,
  formatPassengersSummary,
  nomeCidadeCurto,
} from '../context/VialaContext';
import { MessageBanner } from '../components/MessageBanner';

function normalizarTexto(texto) {
  return (texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function Passagens() {
  const { busca, cidades } = useContext(VialaContext);
  const dispatch = useContext(VialaDispatchContext);
  const navigate = useNavigate();

  const [form, setForm] = useState(busca);
  const [menuAberto, setMenuAberto] = useState(null);
  const [filtroCidade, setFiltroCidade] = useState('');
  const [erro, setErro] = useState('');
  const dateInputRef = useRef(null);

  function abrirCalendario() {
    setMenuAberto(null);
    if (!dateInputRef.current) return;
    try {
      dateInputRef.current.showPicker();
    } catch {
      dateInputRef.current.focus();
    }
  }

  useEffect(() => {
    function fecharMenus() {
      setMenuAberto(null);
    }
    document.addEventListener('click', fecharMenus);
    return () => document.removeEventListener('click', fecharMenus);
  }, []);

  function cidadesFiltradas() {
    const q = normalizarTexto(filtroCidade);
    return cidades.filter((cidade) => !q || normalizarTexto(cidade).includes(q));
  }

  function atualizarCampo(dados) {
    setErro('');
    setForm((prev) => ({ ...prev, ...dados }));
  }

  function inverterCidades() {
    setErro('');
    setForm((prev) => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin,
    }));
  }

  function handleBuscarPassagens() {
    setMenuAberto(null);

    if (form.origin.trim().length === 0) {
      setErro('Informe a cidade de origem.');
      return;
    }

    if (form.destination.trim().length === 0) {
      setErro('Informe a cidade de destino.');
      return;
    }

    if (
      nomeCidadeCurto(form.origin).toLowerCase() ===
      nomeCidadeCurto(form.destination).toLowerCase()
    ) {
      setErro('Selecione cidades diferentes para origem e destino.');
      return;
    }

    if (!form.dateISO) {
      setErro('Selecione a data da viagem.');
      return;
    }

    setErro('');
    dispatch({ type: 'atualizarBusca', dados: form });
    navigate('/rotas');
  }

  function alterarContador(chave, delta, minimo) {
    const novoValor = form[chave] + delta;
    if (novoValor >= minimo && novoValor <= 9) {
      atualizarCampo({ [chave]: novoValor });
    }
  }

  const listaCidades = cidadesFiltradas();

  return (
    <main className="flex-1 flex flex-col p-4 md:p-0">
      {/* Banner Hero (telas média e grande) + Título */}
      <div className="relative w-full mb-6 md:mb-0">
        <div className="hidden md:block relative w-full h-80 overflow-hidden">
          <img
            src="/assets/Salvador_Bahia.jpg"
            alt="Pelourinho em Salvador, Bahia"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent"></div>
        </div>

        <section className="text-center md:absolute md:bottom-5 md:left-1/2 md:-translate-x-1/2 md:z-10 md:w-max md:max-w-[calc(100%-3rem)] md:bg-white/90 md:backdrop-blur-md md:border md:border-white/70 md:rounded-2xl md:px-8 md:py-4 md:shadow-lg">
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight mb-1">
            Para onde vamos?
          </h1>
          <p className="text-sm md:text-base text-slate-500 md:text-slate-600">
            Compare horários e preços em todo o Brasil.
          </p>
        </section>
      </div>

      <div className="w-full md:p-6 lg:max-w-5xl lg:mx-auto lg:p-8">
        {/* Formulário de Busca */}
        <section
          className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3.5 md:bg-transparent md:border-0 md:rounded-none md:shadow-none md:p-0 lg:bg-white lg:border lg:border-slate-200 lg:rounded-2xl lg:shadow-sm lg:p-6"
          aria-label="Formulário de busca"
        >
          {/* Origem e Destino */}
          <div
            className={`relative flex flex-col items-stretch gap-2.5 md:flex-row md:items-center md:gap-2 lg:gap-4 ${
              menuAberto === 'origin' || menuAberto === 'destination' ? 'z-40' : 'z-30'
            }`}
          >
            {/* Origem */}
            <div
              className={`relative flex-1 ${menuAberto === 'origin' ? 'z-40' : ''}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                onClick={() => {
                  setFiltroCidade('');
                  setMenuAberto(menuAberto === 'origin' ? null : 'origin');
                }}
                className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between hover:border-sky-700 hover:bg-white focus-within:border-sky-700 focus-within:bg-white transition-all cursor-pointer"
              >
                <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                  <label htmlFor="input-origin" className="text-[11px] font-bold text-slate-400 tracking-wider cursor-pointer">
                    ORIGEM
                  </label>
                  <input
                    type="text"
                    id="input-origin"
                    name="origem"
                    value={form.origin}
                    onClick={(e) => e.stopPropagation()}
                    onFocus={() => {
                      setFiltroCidade('');
                      setMenuAberto('origin');
                    }}
                    onChange={(e) => {
                      atualizarCampo({ origin: e.target.value });
                      setFiltroCidade(e.target.value);
                      setMenuAberto('origin');
                    }}
                    className="text-sm font-bold text-slate-900 bg-transparent outline-none w-full cursor-text"
                    placeholder="Digite ou escolha a origem..."
                    autoComplete="off"
                  />
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFiltroCidade('');
                    setMenuAberto(menuAberto === 'origin' ? null : 'origin');
                  }}
                  className="text-slate-400 hover:text-slate-600 transition-colors p-0.5 flex items-center justify-center cursor-pointer"
                  aria-label="Abrir lista de cidades"
                >
                  <span
                    className={`material-icons transition-transform duration-200 pointer-events-none ${
                      menuAberto === 'origin' ? 'rotate-180' : ''
                    }`}
                  >
                    keyboard_arrow_down
                  </span>
                </button>
              </div>

              {menuAberto === 'origin' && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-1.5 flex flex-col gap-1 max-h-64 overflow-y-auto">
                  {listaCidades.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400 select-none">
                      Nenhuma cidade encontrada
                    </div>
                  ) : (
                    listaCidades.map((cidade) => (
                      <button
                        key={cidade}
                        type="button"
                        onClick={() => {
                          atualizarCampo({ origin: cidade });
                          setMenuAberto(null);
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-sky-50 hover:text-sky-700 transition-colors cursor-pointer truncate"
                      >
                        {cidade}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Botão Inverter */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuAberto(null);
                inverterCidades();
              }}
              className="self-center w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-sky-700 shadow-sm hover:bg-sky-50 transition-all z-20 cursor-pointer md:flex-none"
              title="Inverter cidades"
              aria-label="Inverter cidades"
            >
              <span className="material-icons text-lg">swap_horiz</span>
            </button>

            {/* Destino */}
            <div
              className={`relative flex-1 ${menuAberto === 'destination' ? 'z-40' : ''}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                onClick={() => {
                  setFiltroCidade('');
                  setMenuAberto(menuAberto === 'destination' ? null : 'destination');
                }}
                className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between hover:border-sky-700 hover:bg-white focus-within:border-sky-700 focus-within:bg-white transition-all cursor-pointer"
              >
                <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                  <label htmlFor="input-destination" className="text-[11px] font-bold text-slate-400 tracking-wider cursor-pointer">
                    DESTINO
                  </label>
                  <input
                    type="text"
                    id="input-destination"
                    name="destino"
                    value={form.destination}
                    onClick={(e) => e.stopPropagation()}
                    onFocus={() => {
                      setFiltroCidade('');
                      setMenuAberto('destination');
                    }}
                    onChange={(e) => {
                      atualizarCampo({ destination: e.target.value });
                      setFiltroCidade(e.target.value);
                      setMenuAberto('destination');
                    }}
                    className="text-sm font-bold text-slate-900 bg-transparent outline-none w-full cursor-text"
                    placeholder="Digite ou escolha o destino..."
                    autoComplete="off"
                  />
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFiltroCidade('');
                    setMenuAberto(menuAberto === 'destination' ? null : 'destination');
                  }}
                  className="text-slate-400 hover:text-slate-600 transition-colors p-0.5 flex items-center justify-center cursor-pointer"
                  aria-label="Abrir lista de cidades"
                >
                  <span
                    className={`material-icons transition-transform duration-200 pointer-events-none ${
                      menuAberto === 'destination' ? 'rotate-180' : ''
                    }`}
                  >
                    keyboard_arrow_down
                  </span>
                </button>
              </div>

              {menuAberto === 'destination' && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-1.5 flex flex-col gap-1 max-h-64 overflow-y-auto">
                  {listaCidades.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400 select-none">
                      Nenhuma cidade encontrada
                    </div>
                  ) : (
                    listaCidades.map((cidade) => (
                      <button
                        key={cidade}
                        type="button"
                        onClick={() => {
                          atualizarCampo({ destination: cidade });
                          setMenuAberto(null);
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-sky-50 hover:text-sky-700 transition-colors cursor-pointer truncate"
                      >
                        {cidade}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Data e Passageiros */}
          <div
            className={`relative grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-4 ${
              menuAberto === 'passengers' ? 'z-40' : 'z-20'
            }`}
          >
            {/* Seletor de Data */}
            <div className="relative">
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  abrirCalendario();
                }}
                className="relative bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:border-sky-700 hover:bg-white transition-all select-none"
              >
                <div className="flex items-center gap-2.5 pointer-events-none">
                  <span className="material-icons text-slate-500">calendar_today</span>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-slate-400">DIA</span>
                    <span className="text-sm font-semibold text-slate-900">
                      {formatDisplayDate(form.dateISO)}
                    </span>
                  </div>
                </div>
                <span className="material-icons text-slate-400 pointer-events-none">keyboard_arrow_down</span>

                <input
                  ref={dateInputRef}
                  type="date"
                  name="data"
                  value={form.dateISO}
                  onClick={(e) => {
                    e.stopPropagation();
                    abrirCalendario();
                  }}
                  onChange={(e) => atualizarCampo({ dateISO: e.target.value })}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
              </div>
            </div>

            {/* Seletor de Passageiros */}
            <div
              className={`relative ${menuAberto === 'passengers' ? 'z-40' : ''}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                onClick={() => setMenuAberto(menuAberto === 'passengers' ? null : 'passengers')}
                className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:border-sky-700 hover:bg-white transition-all select-none"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-icons text-slate-500">person</span>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-slate-400">PASSAGEIROS</span>
                    <span className="text-sm font-semibold text-slate-900">
                      {formatPassengersSummary(form)}
                    </span>
                  </div>
                </div>
                <span
                  className={`material-icons text-slate-400 transition-transform duration-200 ${
                    menuAberto === 'passengers' ? 'rotate-180' : ''
                  }`}
                >
                  keyboard_arrow_down
                </span>
              </div>

              {menuAberto === 'passengers' && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 p-4 flex flex-col gap-3">
                  <div className="flex flex-col gap-2">
                    {[
                      { key: 'adults', titulo: 'Adultos', desc: '12 anos ou mais', min: 1 },
                      { key: 'children', titulo: 'Crianças', desc: '2 a 11 anos', min: 0 },
                      { key: 'babies', titulo: 'Bebês', desc: '0 a 2 anos (colo)', min: 0 },
                      { key: 'pets', titulo: 'Pets', desc: 'Cão / Gato', min: 0 },
                    ].map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100"
                      >
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800 text-sm">{item.titulo}</span>
                          <span className="text-xs text-slate-400">{item.desc}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => alterarContador(item.key, -1, item.min)}
                            className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 font-bold text-xs shadow-sm transition-colors cursor-pointer"
                          >
                            -
                          </button>
                          <span className="text-sm font-bold w-6 text-center text-slate-800">
                            {form[item.key]}
                          </span>
                          <button
                            type="button"
                            onClick={() => alterarContador(item.key, 1, item.min)}
                            className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 font-bold text-xs shadow-sm transition-colors cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setMenuAberto(null)}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold py-2.5 rounded-xl transition-colors mt-1 shadow-sm cursor-pointer"
                  >
                    Confirmar
                  </button>
                </div>
              )}
            </div>
          </div>

          <MessageBanner tipo="erro" mensagem={erro} />

          <button
            type="button"
            onClick={handleBuscarPassagens}
            className="w-full mt-2 bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 px-6 rounded-full flex items-center justify-center gap-2 shadow-lg shadow-orange-600/25 transition-all text-base cursor-pointer md:max-w-sm md:mx-auto"
          >
            <span className="material-icons">search</span>
            Buscar passagens
          </button>
        </section>
      </div>
    </main>
  );
}
