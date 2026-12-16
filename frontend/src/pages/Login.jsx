import { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import {
  VialaContext,
  VialaDispatchContext,
  formatPriceBRL,
  formatShortDate,
  nomeCidadeCurto,
} from '../context/VialaContext';
import { MessageBanner } from '../components/MessageBanner';
import { ApiError, autenticarUsuario, cadastrarUsuario, criarReserva } from '../services/api';

// Obtém a localização do navegador (API de Geolocalização).
// Se o usuário negar a permissão, o navegador não suportar ou demorar demais,
// resolve com null e o login continua normalmente.
function obterLocalizacao() {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => resolve(null),
      { timeout: 8000, maximumAge: 60000 }
    );
  });
}

export default function Login() {
  const { busca, viagemSelecionada } = useContext(VialaContext);
  const dispatch = useContext(VialaDispatchContext);
  const navigate = useNavigate();
  const location = useLocation();

  const destinoAposLogin = location.state?.from || '/';
  const confirmarReserva = Boolean(location.state?.confirmarReserva);

  const [modo, setModo] = useState('entrar');
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  function trocarModo(novoModo) {
    setModo(novoModo);
    setErro('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    setEnviando(true);

    try {
      const emailLimpo = email.trim().toLowerCase();
      const localizacao = await obterLocalizacao();

      const resposta =
        modo === 'cadastrar'
          ? await cadastrarUsuario({
              nome: nome.trim(),
              cpf: cpf.trim(),
              email: emailLimpo,
              senha,
              localizacao,
            })
          : await autenticarUsuario({
              email: emailLimpo,
              senha,
              localizacao,
            });

      // Separa o token (com a localização) dos dados do usuário
      const { token, localizacao: localizacaoToken, ...usuarioLogado } = resposta;
      const sessao = { token, localizacao: localizacaoToken };

      if (confirmarReserva && viagemSelecionada) {
        const pagantes = Math.max(1, busca.adults + busca.children);
        const total = viagemSelecionada.precoNum * pagantes;

        await criarReserva({
          userId: usuarioLogado.id,
          tripId: viagemSelecionada.id,
          dateISO: busca.dateISO,
          icon: viagemSelecionada.icon,
          titulo: `${viagemSelecionada.subtitulo} · ${viagemSelecionada.titulo}`,
          assento: viagemSelecionada.possuiAssento ? '08' : '-',
          origem: nomeCidadeCurto(busca.origin),
          destino: nomeCidadeCurto(busca.destination),
          dataHora: `${formatShortDate(busca.dateISO)} · ${viagemSelecionada.partida}`,
          preco: formatPriceBRL(total),
        });

        dispatch({ type: 'fazerLogin', usuario: usuarioLogado, sessao });
        navigate('/minhas-viagens', {
          state: { mensagemSucesso: 'Passagem confirmada com sucesso! Confira seu bilhete abaixo.' },
        });
        return;
      }

      dispatch({ type: 'fazerLogin', usuario: usuarioLogado, sessao });
      navigate(destinoAposLogin);
    } catch (err) {
      if (err instanceof ApiError) {
        setErro(err.message);
      } else {
        console.log('Error: ' + err);
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
        <header className="text-center flex flex-col items-center gap-1.5">
          <div className="flex items-center justify-center gap-1.5 text-slate-900 font-extrabold text-2xl tracking-tight">
            <span className="material-icons text-sky-700 text-3xl">location_on</span>
            <span>Vialá</span>
          </div>
          <p className="text-sm text-slate-500">
            {confirmarReserva
              ? 'Faça login ou cadastre-se para finalizar sua reserva.'
              : modo === 'entrar'
                ? 'Acesse sua conta para acompanhar suas viagens.'
                : 'Crie sua conta para reservar passagens.'}
          </p>
        </header>

        {/* Alternador Entrar / Cadastrar */}
        <div className="flex bg-slate-100 rounded-full p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => trocarModo('entrar')}
            className={`flex-1 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer md:text-sm ${
              modo === 'entrar' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => trocarModo('cadastrar')}
            className={`flex-1 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer md:text-sm ${
              modo === 'cadastrar' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Cadastrar
          </button>
        </div>

        <MessageBanner tipo="erro" mensagem={erro} />

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {modo === 'cadastrar' && (
            <>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 focus-within:border-sky-700 focus-within:bg-white transition-all">
                <label
                  htmlFor="login-nome"
                  className="block text-[11px] font-bold text-slate-400 tracking-wider"
                >
                  NOME
                </label>
                <input
                  id="login-nome"
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full bg-transparent outline-none text-sm font-semibold text-slate-900 mt-0.5"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 focus-within:border-sky-700 focus-within:bg-white transition-all">
                <label
                  htmlFor="login-cpf"
                  className="block text-[11px] font-bold text-slate-400 tracking-wider"
                >
                  CPF
                </label>
                <input
                  id="login-cpf"
                  type="text"
                  required
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  className="w-full bg-transparent outline-none text-sm font-semibold text-slate-900 mt-0.5"
                />
              </div>
            </>
          )}

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 focus-within:border-sky-700 focus-within:bg-white transition-all">
            <label
              htmlFor="login-email"
              className="block text-[11px] font-bold text-slate-400 tracking-wider"
            >
              E-MAIL
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent outline-none text-sm font-semibold text-slate-900 mt-0.5"
            />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 focus-within:border-sky-700 focus-within:bg-white transition-all">
            <label
              htmlFor="login-senha"
              className="block text-[11px] font-bold text-slate-400 tracking-wider"
            >
              SENHA
            </label>
            <input
              id="login-senha"
              type="password"
              required
              minLength={4}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full bg-transparent outline-none text-sm font-semibold text-slate-900 mt-0.5"
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full mt-2 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-bold py-3 px-6 rounded-xl shadow-md transition-colors cursor-pointer"
          >
            {enviando
              ? 'Processando...'
              : modo === 'entrar'
                ? 'Entrar'
                : 'Criar conta'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500">
          <Link to="/" className="font-semibold text-sky-700 hover:text-sky-800">
            Voltar para passagens
          </Link>
        </div>
      </div>
    </main>
  );
}
