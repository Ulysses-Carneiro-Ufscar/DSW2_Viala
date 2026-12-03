import { createContext, useReducer } from 'react';
import { obterViagensPorRota, RESERVAS_INICIAIS } from '../data/mockData';

export const VialaContext = createContext(null);
export const VialaDispatchContext = createContext(null);

function getTodayISO() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return 'Hoje';
  const [year, month, day] = isoDate.split('-').map(Number);
  const d = new Date(year, month - 1, day, 12, 0, 0);
  const months = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
  ];
  const weekdays = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  return `${d.getDate()} de ${months[d.getMonth()]} · ${weekdays[d.getDay()]}`;
}

export function formatShortDate(isoDate) {
  if (!isoDate) return 'Hoje';
  const [year, month, day] = isoDate.split('-').map(Number);
  const d = new Date(year, month - 1, day, 12, 0, 0);
  const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  return `${d.getDate()} de ${months[d.getMonth()]}`;
}

export function formatPassengersSummary({ adults, children, babies, pets }) {
  const parts = [];
  if (adults === 1) parts.push('1 adulto');
  else if (adults > 1) parts.push(`${adults} adultos`);

  if (children === 1) parts.push('1 criança');
  else if (children > 1) parts.push(`${children} crianças`);

  if (babies === 1) parts.push('1 bebê');
  else if (babies > 1) parts.push(`${babies} bebês`);

  if (pets === 1) parts.push('1 pet');
  else if (pets > 1) parts.push(`${pets} pets`);

  return parts.length > 0 ? parts.join(', ') : '1 adulto';
}

export function formatPriceBRL(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function nomeCidadeCurto(texto) {
  return (texto || '').split('(')[0].trim() || texto;
}

function escolherViagemPadrao(viagens) {
  return (
    viagens.find((v) => v.modal === 'Multimodal' && v.disponivel) ||
    viagens.find((v) => v.disponivel) ||
    null
  );
}

const buscaInicial = {
  origin: 'São Paulo (Terminal Tietê)',
  destination: 'Rio de Janeiro (Rodoviária Novo Rio)',
  dateISO: getTodayISO(),
  adults: 1,
  children: 0,
  babies: 0,
  pets: 0,
};

const viagensIniciais = obterViagensPorRota(buscaInicial.origin, buscaInicial.destination);
const viagemInicial = escolherViagemPadrao(viagensIniciais);

const initialState = {
  busca: buscaInicial,
  viagens: viagensIniciais,
  viagemSelecionada: viagemInicial,
  assentoSelecionado: viagemInicial?.possuiAssento ? viagemInicial.assentoPadrao || '14' : '-',
  usuario: null,
  usuariosCadastrados: [],
  reservas: RESERVAS_INICIAIS,
};

function vialaReducer(state, action) {
  switch (action.type) {
    case 'atualizarBusca': {
      const novaBusca = { ...state.busca, ...action.dados };
      const mudouRota =
        novaBusca.origin !== state.busca.origin ||
        novaBusca.destination !== state.busca.destination;

      if (!mudouRota) {
        return { ...state, busca: novaBusca };
      }

      const novasViagens = obterViagensPorRota(novaBusca.origin, novaBusca.destination);
      const novaSelecionada = escolherViagemPadrao(novasViagens);

      return {
        ...state,
        busca: novaBusca,
        viagens: novasViagens,
        viagemSelecionada: novaSelecionada,
        assentoSelecionado: novaSelecionada?.possuiAssento
          ? novaSelecionada.assentoPadrao || '14'
          : '-',
      };
    }
    case 'inverterCidades': {
      const novaBusca = {
        ...state.busca,
        origin: state.busca.destination,
        destination: state.busca.origin,
      };
      const novasViagens = obterViagensPorRota(novaBusca.origin, novaBusca.destination);
      const novaSelecionada = escolherViagemPadrao(novasViagens);

      return {
        ...state,
        busca: novaBusca,
        viagens: novasViagens,
        viagemSelecionada: novaSelecionada,
        assentoSelecionado: novaSelecionada?.possuiAssento
          ? novaSelecionada.assentoPadrao || '14'
          : '-',
      };
    }
    case 'selecionarViagem': {
      return {
        ...state,
        viagemSelecionada: action.viagem,
        assentoSelecionado: action.viagem.possuiAssento ? action.viagem.assentoPadrao || '14' : '-',
      };
    }
    case 'selecionarAssento': {
      return {
        ...state,
        assentoSelecionado: action.assento,
      };
    }
    case 'fazerLogin': {
      return {
        ...state,
        usuario: action.usuario,
      };
    }
    case 'cadastrarUsuario': {
      return {
        ...state,
        usuariosCadastrados: [...state.usuariosCadastrados, action.usuario],
        usuario: {
          nome: action.usuario.nome,
          cpf: action.usuario.cpf,
          email: action.usuario.email,
        },
      };
    }
    case 'fazerLogout': {
      return {
        ...state,
        usuario: null,
      };
    }
    case 'adicionarReserva': {
      return {
        ...state,
        reservas: [action.reserva, ...state.reservas],
      };
    }
    case 'cancelarReserva': {
      return {
        ...state,
        reservas: state.reservas.filter((r) => r.id !== action.id),
      };
    }
    default: {
      throw new Error('Action não existe: ' + action.type);
    }
  }
}

export function VialaProvider({ children }) {
  const [state, dispatch] = useReducer(vialaReducer, initialState);

  return (
    <VialaContext.Provider value={state}>
      <VialaDispatchContext.Provider value={dispatch}>
        {children}
      </VialaDispatchContext.Provider>
    </VialaContext.Provider>
  );
}
