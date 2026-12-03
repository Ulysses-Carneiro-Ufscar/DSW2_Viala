import { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { VialaContext, VialaDispatchContext } from '../context/VialaContext';
import { MessageBanner } from '../components/MessageBanner';

export default function Login() {
  const { usuariosCadastrados } = useContext(VialaContext);
  const dispatch = useContext(VialaDispatchContext);
  const navigate = useNavigate();
  const location = useLocation();

  const destinoAposLogin = location.state?.from || '/';

  const [modo, setModo] = useState('entrar');
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  function trocarModo(novoModo) {
    setModo(novoModo);
    setErro('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    setErro('');

    const emailLimpo = email.trim().toLowerCase();

    if (modo === 'cadastrar') {
      dispatch({
        type: 'cadastrarUsuario',
        usuario: {
          nome: nome.trim() || 'Viajante',
          cpf: cpf.trim(),
          email: emailLimpo,
          senha,
        },
      });

      navigate(destinoAposLogin);
      return;
    }

    const conta = usuariosCadastrados.find((u) => u.email === emailLimpo);
    if (!conta) {
      setErro('Conta não encontrada. Cadastre-se primeiro para continuar.');
      return;
    }

    if (conta.senha !== senha) {
      setErro('E-mail ou senha incorretos.');
      return;
    }

    dispatch({
      type: 'fazerLogin',
      usuario: {
        nome: conta.nome,
        cpf: conta.cpf,
        email: conta.email,
      },
    });

    navigate(destinoAposLogin);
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
            {destinoAposLogin === '/pagamento'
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

        <MessageBanner tipo="erro" mensagem={erro} onClose={() => setErro('')} />

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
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
              type="text"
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
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full bg-transparent outline-none text-sm font-semibold text-slate-900 mt-0.5"
            />
          </div>

          <button
            type="submit"
            className="w-full mt-2 bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-6 rounded-xl shadow-md transition-colors cursor-pointer"
          >
            {modo === 'entrar' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500">
          <Link to="/rotas" className="font-semibold text-sky-700 hover:text-sky-800">
            Voltar para rotas
          </Link>
        </div>
      </div>
    </main>
  );
}
