import { useContext, useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { VialaContext, VialaDispatchContext } from '../context/VialaContext';
import { TicketCard } from '../components/TicketCard';
import { MessageBanner } from '../components/MessageBanner';
import { ApiError, cancelarReserva } from '../services/api';

export default function MinhasViagens() {
  const { usuario, reservas, carregandoReservas } = useContext(VialaContext);
  const dispatch = useContext(VialaDispatchContext);
  const location = useLocation();

  const [mensagem, setMensagem] = useState(location.state?.mensagemSucesso || '');
  const [erro, setErro] = useState('');

  if (!usuario) {
    return <Navigate to="/login" state={{ from: '/minhas-viagens' }} replace />;
  }

  async function handleCancelar(id) {
    setErro('');
    try {
      await cancelarReserva(id);
      dispatch({ type: 'cancelarReserva', id });
      setMensagem('Reserva cancelada.');
    } catch (err) {
      if (err instanceof ApiError) {
        setErro(err.message);
      } else {
        console.log('Error: ' + err);
      }
    }
  }

  return (
    <main className="flex-1 flex flex-col p-4 md:p-8">
      <div className="w-full lg:max-w-[1440px] lg:mx-auto flex flex-col gap-5">
        <header>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Minhas viagens</h1>
          <p className="text-sm text-slate-500">Suas passagens compradas e reservas.</p>
        </header>

        <MessageBanner tipo="sucesso" mensagem={mensagem} />
        <MessageBanner tipo="erro" mensagem={erro} />

        {carregandoReservas ? (
          <p className="text-sm text-slate-500">Carregando...</p>
        ) : reservas.length === 0 ? (
          <MessageBanner tipo="info" mensagem="Nenhuma viagem reservada." />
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
