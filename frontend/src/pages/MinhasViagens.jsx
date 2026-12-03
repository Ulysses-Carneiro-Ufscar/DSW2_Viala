import { useContext, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { VialaContext, VialaDispatchContext } from '../context/VialaContext';
import { TicketCard } from '../components/TicketCard';
import { MessageBanner } from '../components/MessageBanner';

export default function MinhasViagens() {
  const { reservas } = useContext(VialaContext);
  const dispatch = useContext(VialaDispatchContext);
  const location = useLocation();

  const [mensagem, setMensagem] = useState(location.state?.mensagemSucesso || '');

  function handleCancelar(id) {
    dispatch({ type: 'cancelarReserva', id });
    setMensagem('Reserva cancelada.');
  }

  return (
    <main className="flex-1 flex flex-col p-4 md:p-8">
      <div className="w-full lg:max-w-[1440px] lg:mx-auto flex flex-col gap-5">
        <header>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Minhas viagens</h1>
          <p className="text-sm text-slate-500">Suas passagens compradas e reservas.</p>
        </header>

        <MessageBanner tipo="sucesso" mensagem={mensagem} onClose={() => setMensagem('')} />

        {reservas.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center flex flex-col items-center gap-3">
            <span className="material-icons text-4xl text-slate-400">confirmation_number</span>
            <p className="text-sm font-semibold text-slate-600">
              Você ainda não tem viagens reservadas.
            </p>
            <Link
              to="/"
              className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold py-2.5 px-5 rounded-xl transition-colors"
            >
              Buscar passagens
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {reservas.map((reserva) => (
              <TicketCard key={reserva.id} reserva={reserva} onCancelar={handleCancelar} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
