import { createContext, useEffect, useReducer } from 'react';
import { buscarViagens, listarCidades, listarReservas } from '../services/api';

export const VialaContext = createContext(null);
export const VialaDispatchContext = createContext(null);

const MODALIDADES_PADRAO = ['Todos', 'Ônibus', 'Avião', 'Caronas', 'Multimodal'];
const STORAGE_KEYS = {
  usuario: 'viala:usuario',
  busca: 'viala:busca',
  sessao: 'viala:sessao', // { token, localizacao } devolvidos pelo back-end no login
};

function lerStorage(chave, fallback) {
  try {
    const raw = window.sessionStorage.getItem(chave);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function salvarStorage(chave, valor) {
  try {
    if (valor === null || valor === undefined) {
      window.sessionStorage.removeItem(chave);
    } else {
      window.sessionStorage.setItem(chave, JSON.stringify(valor));
    }
  } catch {
    // Ignora falhas de quota/privacidade no sessionStorage
  }
}

function getTodayISO() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return 'Selecione uma data';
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
  if (!isoDate) return '';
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

function escolherViagemPadrao(viagens, viagemAtualId) {
  if (viagemAtualId) {
    const mantida = viagens.find((v) => v.id === viagemAtualId && v.disponivel);
    if (mantida) return mantida;
  }
  return (
    viagens.find((v) => v.modal === 'Multimodal' && v.disponivel) ||
    viagens.find((v) => v.disponivel) ||
    null
  );
}

const buscaPadrao = {
  origin: 'São Paulo (Terminal Tietê)',
  destination: 'Rio de Janeiro (Rodoviária Novo Rio)',
  dateISO: getTodayISO(),
  adults: 1,
  children: 0,
  babies: 0,
  pets: 0,
};

function criarEstadoInicial() {
  const buscaSalva = lerStorage(STORAGE_KEYS.busca, null);
  const usuarioSalvo = lerStorage(STORAGE_KEYS.usuario, null);

  const busca =
    buscaSalva && typeof buscaSalva === 'object'
      ? {
          ...buscaPadrao,
          ...buscaSalva,
          dateISO: buscaSalva.dateISO || getTodayISO(),
        }
      : buscaPadrao;

  const usuario =
    usuarioSalvo && typeof usuarioSalvo === 'object' && usuarioSalvo.id
      ? usuarioSalvo
      : null;

  const sessaoSalva = lerStorage(STORAGE_KEYS.sessao, null);
  const sessao = usuario && sessaoSalva?.token ? sessaoSalva : null;

  return {
    busca,
    cidades: [],
    modalidades: MODALIDADES_PADRAO,
    viagens: [],
    viagemSelecionada: null,
    carregandoViagens: true,
    usuario,
    sessao,
    reservas: [],
    carregandoReservas: true,
  };
}

function vialaReducer(state, action) {
  switch (action.type) {
    case 'definirCidades': {
      return {
        ...state,
        cidades: action.cidades || [],
        modalidades: action.modalidades?.length ? action.modalidades : state.modalidades,
      };
    }
    case 'atualizarBusca': {
      return {
        ...state,
        busca: { ...state.busca, ...action.dados },
      };
    }
    case 'iniciarCarregamentoViagens': {
      return {
        ...state,
        carregandoViagens: true,
      };
    }
    case 'definirViagens': {
      const novaSelecionada = escolherViagemPadrao(action.viagens, state.viagemSelecionada?.id);

      return {
        ...state,
        viagens: action.viagens,
        viagemSelecionada: novaSelecionada,
        carregandoViagens: false,
      };
    }
    case 'finalizarCarregamentoViagensComFalha': {
      return {
        ...state,
        viagens: [],
        viagemSelecionada: null,
        carregandoViagens: false,
      };
    }
    case 'selecionarViagem': {
      return {
        ...state,
        viagemSelecionada: action.viagem,
      };
    }
    case 'fazerLogin': {
      return {
        ...state,
        usuario: action.usuario,
        sessao: action.sessao || null,
      };
    }
    case 'fazerLogout': {
      return {
        ...state,
        usuario: null,
        sessao: null,
      };
    }
    case 'iniciarCarregamentoReservas': {
      return {
        ...state,
        carregandoReservas: true,
      };
    }
    case 'definirReservas': {
      return {
        ...state,
        reservas: action.reservas,
        carregandoReservas: false,
      };
    }
    case 'finalizarCarregamentoReservasComFalha': {
      return {
        ...state,
        reservas: [],
        carregandoReservas: false,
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
  const [state, dispatch] = useReducer(vialaReducer, undefined, criarEstadoInicial);

  useEffect(() => {
    salvarStorage(STORAGE_KEYS.busca, state.busca);
  }, [state.busca]);

  useEffect(() => {
    salvarStorage(STORAGE_KEYS.usuario, state.usuario);
  }, [state.usuario]);

  useEffect(() => {
    salvarStorage(STORAGE_KEYS.sessao, state.sessao);
  }, [state.sessao]);

  useEffect(() => {
    let ativo = true;
    async function carregarCidades() {
      try {
        const dados = await listarCidades();
        if (ativo) {
          dispatch({
            type: 'definirCidades',
            cidades: dados.cidades,
            modalidades: dados.modalidades,
          });
        }
      } catch (err) {
        console.log('Error: ' + err);
      }
    }
    carregarCidades();
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    let ativo = true;
    async function carregarViagens() {
      if (!state.busca.origin.trim() || !state.busca.destination.trim()) {
        dispatch({ type: 'definirViagens', viagens: [] });
        return;
      }

      dispatch({ type: 'iniciarCarregamentoViagens' });
      try {
        const viagens = await buscarViagens({
          origin: state.busca.origin,
          destination: state.busca.destination,
        });
        if (ativo) {
          dispatch({ type: 'definirViagens', viagens });
        }
      } catch (err) {
        console.log('Error: ' + err);
        if (ativo) {
          dispatch({ type: 'finalizarCarregamentoViagensComFalha' });
        }
      }
    }
    carregarViagens();
    return () => {
      ativo = false;
    };
  }, [state.busca.origin, state.busca.destination]);

  useEffect(() => {
    let ativo = true;
    async function carregarReservas() {
      if (!state.usuario?.id) {
        dispatch({ type: 'definirReservas', reservas: [] });
        return;
      }

      dispatch({ type: 'iniciarCarregamentoReservas' });
      try {
        const reservas = await listarReservas(state.usuario.id);
        if (ativo) {
          dispatch({ type: 'definirReservas', reservas });
        }
      } catch (err) {
        console.log('Error: ' + err);
        if (ativo) {
          dispatch({ type: 'finalizarCarregamentoReservasComFalha' });
        }
      }
    }
    carregarReservas();
    return () => {
      ativo = false;
    };
  }, [state.usuario?.id]);

  return (
    <VialaContext.Provider value={state}>
      <VialaDispatchContext.Provider value={dispatch}>
        {children}
      </VialaDispatchContext.Provider>
    </VialaContext.Provider>
  );
}
