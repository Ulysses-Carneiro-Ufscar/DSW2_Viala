import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  VialaContext,
  VialaDispatchContext,
  formatDisplayDate,
  formatPassengersSummary,
  formatPriceBRL,
  formatShortDate,
  nomeCidadeCurto,
} from '../context/VialaContext';
import { TripCard } from '../components/TripCard';
import { MultimodalMap } from '../components/MultimodalMap';
import { SeatModal } from '../components/SeatModal';
import { MessageBanner } from '../components/MessageBanner';
import { ApiError, criarReserva } from '../services/api';

export default function Rotas() {
  const {
    busca,
    modalidades,
    viagens,
    viagemSelecionada,
    carregandoViagens,
    usuario,
  } = useContext(VialaContext);
  const dispatch = useContext(VialaDispatchContext);
  const navigate = useNavigate();

  const [visao, setVisao] = useState('lista');
  const [filtroModal, setFiltroModal] = useState('Todos');
  const [modalAssentoAberto, setModalAssentoAberto] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [erroReserva, setErroReserva] = useState('');

  const viagensFiltradas =
    filtroModal === 'Todos'
      ? viagens
      : viagens.filter((v) => v.modal === filtroModal);

  const origemCurta = nomeCidadeCurto(busca.origin);
  const destinoCurto = nomeCidadeCurto(busca.destination);
  const rotaIncompleta = !origemCurta || !destinoCurto;
  const pagantes = Math.max(1, busca.adults + busca.children);
  const totalPagar = (viagemSelecionada?.precoNum || 0) * pagantes;

  function handleSelecionarViagem(viagem) {
    dispatch({ type: 'selecionarViagem', viagem });
    setVisao('mapa');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleConfirmarViagem() {
    setErroReserva('');

    if (!usuario) {
      navigate('/login', {
        state: { from: '/minhas-viagens', confirmarReserva: true },
      });
      return;
    }

    if (!viagemSelecionada) return;

    setConfirmando(true);
    try {
      const novaReserva = await criarReserva({
        userId: usuario.id,
        tripId: viagemSelecionada.id,
        dateISO: busca.dateISO,
        icon: viagemSelecionada.icon,
        titulo: `${viagemSelecionada.subtitulo} · ${viagemSelecionada.titulo}`,
        assento: viagemSelecionada.possuiAssento ? '08' : '-',
        origem: origemCurta,
        destino: destinoCurto,
        dataHora: `${formatShortDate(busca.dateISO)} · ${viagemSelecionada.partida}`,
        preco: formatPriceBRL(totalPagar),
      });

      dispatch({ type: 'adicionarReserva', reserva: novaReserva });
      navigate('/minhas-viagens', {
        state: { mensagemSucesso: 'Passagem confirmada com sucesso! Confira seu bilhete abaixo.' },
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setErroReserva(err.message);
      } else {
        console.log('Error: ' + err);
      }
    } finally {
      setConfirmando(false);
    }
  }

  return (
    <main className="flex-1 flex flex-col p-4 md:p-8">
      <div className="flex-1 flex flex-col w-full">
        {/* Resumo da Rota Pesquisada */}
        <header className="mb-5 w-full lg:max-w-5xl lg:mx-auto">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {rotaIncompleta ? 'Selecione sua rota' : `${origemCurta} ➔ ${destinoCurto}`}
          </h1>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-slate-500">
              {formatDisplayDate(busca.dateISO)} · {formatPassengersSummary(busca)}
            </p>
            <Link to="/" className="text-sm font-semibold text-sky-700 hover:text-sky-800 shrink-0">
              Editar busca
            </Link>
          </div>
        </header>

        {/* Alternador de Visão (Lista / Mapa) */}
        <section
          className="flex w-full lg:max-w-5xl lg:mx-auto bg-slate-100 rounded-full p-1 mb-3 border border-slate-200 flex-shrink-0"
          aria-label="Modo de visualização da rota"
        >
          <button
            type="button"
            onClick={() => setVisao('lista')}
            className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2 px-2 rounded-full transition-all cursor-pointer select-none md:text-sm md:px-3 ${
              visao === 'lista' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            <span className="material-icons text-base">view_list</span>
            <span>Lista de passagens</span>
          </button>
          <button
            type="button"
            onClick={() => setVisao('mapa')}
            className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2 px-2 rounded-full transition-all cursor-pointer select-none md:text-sm md:px-3 ${
              visao === 'mapa' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            <span className="material-icons text-base">map</span>
            <span>Ver rotas no mapa</span>
          </button>
        </section>

        {/* Seção: Lista de Passagens */}
        {visao === 'lista' && (
          <div className="flex flex-col flex-1 w-full lg:max-w-5xl lg:mx-auto">
            {/* Filtros de Modalidade */}
            <section className="flex flex-wrap gap-2 py-1.5 md:flex-nowrap" aria-label="Filtro por transporte">
              {modalidades.map((modal) => {
                const ativo = filtroModal === modal;
                return (
                  <button
                    key={modal}
                    type="button"
                    onClick={() => setFiltroModal(modal)}
                    className={`whitespace-nowrap px-3 py-1.5 text-xs font-semibold rounded-full border cursor-pointer select-none transition-all md:px-4 md:text-sm ${
                      ativo
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    {modal}
                  </button>
                );
              })}
            </section>

            <div className="flex items-center justify-between py-2 text-xs text-slate-500">
              <span>
                {viagensFiltradas.length}{' '}
                {viagensFiltradas.length === 1 ? 'opção disponível' : 'opções disponíveis'}
              </span>
            </div>

            <div className="pb-2 flex flex-col gap-3">
              {carregandoViagens ? (
                <p className="text-sm text-slate-500">Carregando...</p>
              ) : viagensFiltradas.length === 0 ? (
                <MessageBanner
                  tipo="info"
                  mensagem={
                    rotaIncompleta
                      ? 'Informe origem e destino na tela de Passagens para ver as rotas.'
                      : origemCurta.toLowerCase() === destinoCurto.toLowerCase()
                        ? 'Selecione cidades diferentes de origem e destino para ver as rotas.'
                        : `Nenhuma opção de ${filtroModal} disponível para ${origemCurta} ➔ ${destinoCurto}.`
                  }
                />
              ) : (
                viagensFiltradas.map((viagem) => (
                  <TripCard
                    key={viagem.id}
                    viagem={viagem}
                    onSelecionar={handleSelecionarViagem}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* Seção: Visualização no Mapa */}
        {visao === 'mapa' && viagemSelecionada && (
          <div className="flex flex-col flex-1 w-full lg:max-w-[1440px] lg:mx-auto pt-2 gap-5">
            <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[1.35fr_1fr] lg:items-start lg:gap-6">
              {/* Coluna Esquerda (fixa no desktop): Mapa */}
              <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3.5 md:p-5 lg:sticky lg:top-28">
                <div className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between lg:flex-col lg:items-start xl:flex-row xl:items-center xl:justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <span className="material-icons text-sky-700 text-lg">map</span>
                      <span>
                        {origemCurta} ➔ {destinoCurto}
                      </span>
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] md:flex-nowrap md:gap-3 md:text-xs lg:flex-wrap lg:gap-2 xl:flex-nowrap">
                    {viagemSelecionada.mapa?.multimodal ? (
                      <>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-sky-800 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
                          <span className="w-2.5 h-2.5 rounded-full bg-sky-600"></span>
                          <span>Trecho 1: Carona</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-orange-800 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
                          <span className="w-2.5 h-2.5 rounded-full bg-orange-600"></span>
                          <span>Trecho 2: Ônibus</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                          <span>Conexão</span>
                        </span>
                      </>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-sky-800 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            viagemSelecionada.modal === 'Avião'
                              ? 'bg-orange-600'
                              : viagemSelecionada.modal === 'Caronas'
                                ? 'bg-emerald-600'
                                : 'bg-sky-600'
                          }`}
                        ></span>
                        <span>
                          {viagemSelecionada.modal} · {viagemSelecionada.titulo}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="relative w-full h-64 rounded-xl overflow-hidden border border-slate-200 shadow-inner md:h-96 lg:h-[calc(100vh-14.5rem)] lg:min-h-[460px]">
                  <MultimodalMap viagem={viagemSelecionada} />
                </div>
              </section>

              {/* Coluna Direita: Trechos e Confirmação */}
              <div className="flex flex-col gap-5">
                <section className="flex flex-col gap-4">
                  {viagemSelecionada.trechos.map((trecho, idx) => {
                    const isOrange = trecho.cor === 'orange';
                    return (
                      <article
                        key={idx}
                        className={`bg-white border-2 ${
                          isOrange ? 'border-orange-100' : 'border-sky-100'
                        } rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-4 md:p-5`}
                      >
                        <div className="flex flex-col gap-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                  isOrange
                                    ? 'bg-orange-100 text-orange-600'
                                    : 'bg-sky-100 text-sky-700'
                                }`}
                              >
                                <span className="material-icons text-2xl">{trecho.icon}</span>
                              </div>
                              <div>
                                <span
                                  className={`text-[11px] font-bold uppercase tracking-wider ${
                                    isOrange ? 'text-orange-600' : 'text-sky-700'
                                  }`}
                                >
                                  {trecho.tipo}
                                </span>
                                <h4 className="text-sm font-bold text-slate-900">{trecho.titulo}</h4>
                              </div>
                            </div>
                            <span
                              className={`text-sm font-black px-2.5 py-1 rounded-lg border ${
                                isOrange
                                  ? 'text-orange-800 bg-orange-50 border-orange-200'
                                  : 'text-sky-800 bg-sky-50 border-sky-200'
                              }`}
                            >
                              {trecho.preco}
                            </span>
                          </div>

                          <div className="bg-slate-50 rounded-xl p-3 flex flex-col gap-2 text-xs border border-slate-200/70">
                            <div className="flex items-start gap-2">
                              <span className="font-extrabold text-slate-900 min-w-[42px]">
                                {trecho.partida}
                              </span>
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-900">{trecho.origemLocal}</span>
                                <span className="text-slate-500">{trecho.origemDetalhe}</span>
                              </div>
                            </div>
                            <div
                              className={`border-l-2 ml-5 h-5 my-0.5 ${
                                isOrange ? 'border-orange-400' : 'border-sky-400'
                              }`}
                            ></div>
                            <div className="flex items-start gap-2">
                              <span className="font-extrabold text-slate-900 min-w-[42px]">
                                {trecho.chegada}
                              </span>
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-900">{trecho.destinoLocal}</span>
                                <span className="text-slate-500">{trecho.destinoDetalhe}</span>
                              </div>
                            </div>
                          </div>

                          {trecho.motorista && (
                            <div className="flex items-center justify-between text-xs text-slate-700 px-1">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs">
                                  {trecho.motorista.iniciais}
                                </div>
                                <div>
                                  <span className="font-bold">{trecho.motorista.nome}</span>
                                  <span className="text-amber-600 text-[11px] font-bold ml-1">
                                    ★ {trecho.motorista.nota}
                                  </span>
                                </div>
                              </div>
                              <span className="text-slate-500">{trecho.motorista.veiculo}</span>
                            </div>
                          )}

                          {trecho.permiteEscolherAssento && (
                            <div className="flex items-center justify-between bg-orange-50/70 border border-orange-200 rounded-xl p-3">
                              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <span className="material-icons text-base text-orange-600">
                                  airline_seat_recline_normal
                                </span>
                                <span>Assento: 08</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => setModalAssentoAberto(true)}
                                className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold py-2 px-4 rounded-lg transition-colors cursor-pointer"
                              >
                                Escolher assento
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center text-xs">
                          <span className={`font-semibold ${trecho.vagasCor}`}>
                            {trecho.vagasTexto}
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </section>

                {/* Confirmação e Pagamento */}
                <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-md flex flex-col items-stretch gap-4 md:flex-row md:items-center md:justify-between md:p-6 lg:flex-col lg:items-stretch lg:p-5">
                  <MessageBanner tipo="erro" mensagem={erroReserva} />
                  <div className="flex flex-col">
                    <h4 className="text-lg font-bold text-slate-900">
                      {origemCurta} ➔ {destinoCurto}
                    </h4>
                    <span className="text-xs text-slate-500">
                      {viagemSelecionada.titulo} · {pagantes}{' '}
                      {pagantes === 1 ? 'passageiro' : 'passageiros'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 w-full md:w-auto md:justify-end lg:w-full lg:justify-between">
                    <div className="text-right lg:text-left">
                      <span className="text-[11px] text-slate-400 block font-semibold uppercase">
                        Total a pagar
                      </span>
                      <span className="text-2xl font-black text-slate-900">
                        {formatPriceBRL(totalPagar)}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={confirmando}
                      onClick={handleConfirmarViagem}
                      className="flex-1 md:flex-initial bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white text-sm font-bold py-3 px-4 md:px-6 rounded-xl transition-colors shadow-md text-center cursor-pointer"
                    >
                      {confirmando ? 'Confirmando...' : 'Confirmar e ir para pagamento'}
                    </button>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}

        {visao === 'mapa' && !viagemSelecionada && (
          <div className="w-full lg:max-w-5xl lg:mx-auto pt-2">
            {carregandoViagens ? (
              <p className="text-sm text-slate-500">Carregando...</p>
            ) : (
              <MessageBanner tipo="info" mensagem="Nenhuma rota selecionada para exibição no mapa." />
            )}
          </div>
        )}

        {modalAssentoAberto && (
          <SeatModal onClose={() => setModalAssentoAberto(false)} />
        )}
      </div>
    </main>
  );
}
