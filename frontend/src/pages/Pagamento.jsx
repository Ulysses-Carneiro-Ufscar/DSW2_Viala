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
import { MessageBanner } from '../components/MessageBanner';

export default function Pagamento() {
  const { busca, viagemSelecionada, assentoSelecionado, usuario } = useContext(VialaContext);
  const dispatch = useContext(VialaDispatchContext);
  const navigate = useNavigate();

  const [metodo, setMetodo] = useState('pix');
  const [numeroCartao, setNumeroCartao] = useState('');
  const [nomeTitular, setNomeTitular] = useState(usuario?.nome || '');
  const [validade, setValidade] = useState('');
  const [cvv, setCvv] = useState('');
  const [erro, setErro] = useState('');

  if (!viagemSelecionada) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-4">
        <p className="text-slate-600 text-sm">Nenhuma viagem selecionada para pagamento.</p>
        <Link
          to="/rotas"
          className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold py-2.5 px-5 rounded-xl"
        >
          Escolher uma rota
        </Link>
      </main>
    );
  }

  const origemCurta = nomeCidadeCurto(busca.origin) || 'São Paulo';
  const destinoCurto = nomeCidadeCurto(busca.destination) || 'Rio de Janeiro';
  const pagantes = Math.max(1, busca.adults + busca.children);
  const total = viagemSelecionada.precoNum * pagantes;

  function handleFinalizarPagamento(e) {
    e.preventDefault();
    setErro('');

    if (metodo !== 'pix') {
      if (numeroCartao.replace(/\D/g, '').length < 12) {
        setErro('Informe um número de cartão válido (simulado).');
        return;
      }
      if (!nomeTitular.trim() || !validade.trim() || cvv.trim().length < 3) {
        setErro('Preencha nome do titular, validade e CVV.');
        return;
      }
    }

    const novaReserva = {
      id: 'reserva-' + Date.now(),
      icon: viagemSelecionada.icon,
      titulo: `${viagemSelecionada.subtitulo} · ${viagemSelecionada.titulo}`,
      assento: viagemSelecionada.possuiAssento ? assentoSelecionado : '-',
      origem: origemCurta,
      destino: destinoCurto,
      dataHora: `${formatShortDate(busca.dateISO)} · ${viagemSelecionada.partida}`,
      preco: formatPriceBRL(total),
    };

    dispatch({ type: 'adicionarReserva', reserva: novaReserva });
    navigate('/minhas-viagens', {
      state: { mensagemSucesso: 'Passagem confirmada com sucesso! Confira seu bilhete abaixo.' },
    });
  }

  return (
    <main className="flex-1 flex flex-col p-4 md:p-8">
      <div className="w-full lg:max-w-5xl lg:mx-auto flex flex-col gap-5">
        <header>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Pagamento</h1>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-slate-500">
              Confira os dados da sua viagem e escolha como pagar.
            </p>
            <Link to="/rotas" className="text-sm font-semibold text-sky-700 hover:text-sky-800 shrink-0">
              Voltar para rotas
            </Link>
          </div>
        </header>

        <MessageBanner tipo="erro" mensagem={erro} onClose={() => setErro('')} />

        <div className="flex flex-col gap-5 lg:grid lg:grid-cols-12 lg:items-start">
          {/* Formulário de Pagamento */}
          <form
            onSubmit={handleFinalizarPagamento}
            className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col gap-4"
          >
            <h2 className="text-base font-bold text-slate-900">Forma de pagamento</h2>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'pix', label: 'Pix', icon: 'qr_code_2' },
                { id: 'credito', label: 'Crédito', icon: 'credit_card' },
                { id: 'debito', label: 'Débito', icon: 'account_balance_wallet' },
              ].map((op) => {
                const ativo = metodo === op.id;
                return (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => {
                      setMetodo(op.id);
                      setErro('');
                    }}
                    className={`flex flex-col items-center justify-center gap-1 p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      ativo
                        ? 'bg-sky-50 border-sky-700 text-sky-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white'
                    }`}
                  >
                    <span className="material-icons text-xl">{op.icon}</span>
                    <span>{op.label}</span>
                  </button>
                );
              })}
            </div>

            {metodo === 'pix' ? (
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 flex flex-col gap-2 text-sm text-emerald-900">
                <div className="flex items-center gap-2 font-bold">
                  <span className="material-icons text-emerald-700">bolt</span>
                  <span>Aprovação imediata via Pix</span>
                </div>
                <p className="text-xs text-emerald-800">
                  Ao clicar em finalizar, o pagamento simulado será confirmado na hora e sua passagem aparecerá em Minhas viagens.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 focus-within:border-sky-700 focus-within:bg-white">
                  <label htmlFor="card-num" className="block text-[11px] font-bold text-slate-400">
                    NÚMERO DO CARTÃO
                  </label>
                  <input
                    id="card-num"
                    type="text"
                    value={numeroCartao}
                    onChange={(e) => setNumeroCartao(e.target.value)}
                    placeholder="0000 0000 0000 0000"
                    className="w-full bg-transparent outline-none text-sm font-semibold text-slate-900 mt-0.5"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 focus-within:border-sky-700 focus-within:bg-white">
                  <label htmlFor="card-name" className="block text-[11px] font-bold text-slate-400">
                    NOME NO CARTÃO
                  </label>
                  <input
                    id="card-name"
                    type="text"
                    value={nomeTitular}
                    onChange={(e) => setNomeTitular(e.target.value)}
                    placeholder="Como impresso no cartão"
                    className="w-full bg-transparent outline-none text-sm font-semibold text-slate-900 mt-0.5"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 focus-within:border-sky-700 focus-within:bg-white">
                    <label htmlFor="card-exp" className="block text-[11px] font-bold text-slate-400">
                      VALIDADE
                    </label>
                    <input
                      id="card-exp"
                      type="text"
                      value={validade}
                      onChange={(e) => setValidade(e.target.value)}
                      placeholder="MM/AA"
                      className="w-full bg-transparent outline-none text-sm font-semibold text-slate-900 mt-0.5"
                    />
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 focus-within:border-sky-700 focus-within:bg-white">
                    <label htmlFor="card-cvv" className="block text-[11px] font-bold text-slate-400">
                      CVV
                    </label>
                    <input
                      id="card-cvv"
                      type="text"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      placeholder="123"
                      maxLength={4}
                      className="w-full bg-transparent outline-none text-sm font-semibold text-slate-900 mt-0.5"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full mt-2 bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Finalizar pagamento · {formatPriceBRL(total)}
            </button>
          </form>

          {/* Resumo da Reserva */}
          <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col gap-3.5">
            <h2 className="text-base font-bold text-slate-900">Resumo da viagem</h2>

            <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <span>{origemCurta}</span>
              <span className="material-icons text-sky-700 text-lg">arrow_forward</span>
              <span>{destinoCurto}</span>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 flex flex-col gap-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Serviço</span>
                <span className="font-bold text-slate-900">{viagemSelecionada.titulo}</span>
              </div>
              <div className="flex justify-between">
                <span>Data</span>
                <span className="font-bold text-slate-900">{formatDisplayDate(busca.dateISO)}</span>
              </div>
              <div className="flex justify-between">
                <span>Horário</span>
                <span className="font-bold text-slate-900">
                  {viagemSelecionada.partida} ➔ {viagemSelecionada.chegada}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Passageiros</span>
                <span className="font-bold text-slate-900">{formatPassengersSummary(busca)}</span>
              </div>
              {viagemSelecionada.possuiAssento && (
                <div className="flex justify-between">
                  <span>Assento</span>
                  <span className="font-bold text-slate-900">{assentoSelecionado}</span>
                </div>
              )}
              {usuario && (
                <div className="flex justify-between">
                  <span>Passageiro titular</span>
                  <span className="font-bold text-slate-900">{usuario.nome}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <span className="text-sm font-semibold text-slate-500">Total</span>
              <span className="text-2xl font-black text-slate-900">{formatPriceBRL(total)}</span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
