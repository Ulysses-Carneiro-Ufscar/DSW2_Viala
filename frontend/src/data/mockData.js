export const CIDADES_SUDESTE = [
  'São Paulo (Terminal Tietê)',
  'Rio de Janeiro (Rodoviária Novo Rio)',
  'Belo Horizonte (Terminal Rodoviário)',
  'Vitória (Terminal Rodoviário)',
  'São Carlos (Terminal Rodoviário)',
];

export const MODALIDADES = ['Todos', 'Ônibus', 'Avião', 'Caronas', 'Multimodal'];

export const POLTRONAS_OCUPADAS = [
  '02', '05', '06', '09', '12', '15', '18', '21', '24', '27', '30', '33', '36',
];

export const INFO_CIDADES = {
  'São Paulo': {
    coords: [-23.5165, -46.6247],
    terminal: 'Terminal Rodoviário do Tietê (SP)',
    aeroporto: 'Aeroporto de Congonhas (CGH)',
    sigla: 'CGH',
  },
  'Rio de Janeiro': {
    coords: [-22.8996, -43.2093],
    terminal: 'Terminal Rodoviário Novo Rio (RJ)',
    aeroporto: 'Aeroporto Santos Dumont (SDU)',
    sigla: 'SDU',
  },
  'Belo Horizonte': {
    coords: [-19.9129, -43.9409],
    terminal: 'Terminal Rodoviário de Belo Horizonte (MG)',
    aeroporto: 'Aeroporto de Confins (CNF)',
    sigla: 'CNF',
  },
  Vitória: {
    coords: [-20.3222, -40.3519],
    terminal: 'Terminal Rodoviário de Vitória (ES)',
    aeroporto: 'Aeroporto de Vitória (VIX)',
    sigla: 'VIX',
  },
  'São Carlos': {
    coords: [-22.0174, -47.8908],
    terminal: 'Terminal Rodoviário de São Carlos (SP)',
    aeroporto: null,
    sigla: null,
  },
};

const PONTOS_CONEXAO = {
  Aparecida: {
    coords: [-22.8466, -45.2307],
    terminal: 'Terminal Rodoviário de Aparecida (SP)',
  },
  Campinas: {
    coords: [-22.9056, -47.0608],
    terminal: 'Terminal Rodoviário de Campinas (SP)',
  },
  'Pouso Alegre': {
    coords: [-22.23, -45.9364],
    terminal: 'Terminal Rodoviário de Pouso Alegre (MG)',
  },
  'Juiz de Fora': {
    coords: [-21.7642, -43.3503],
    terminal: 'Terminal Rodoviário de Juiz de Fora (MG)',
  },
  'Campos dos Goytacazes': {
    coords: [-21.7545, -41.3244],
    terminal: 'Terminal Rodoviário de Campos (RJ)',
  },
  'Governador Valadares': {
    coords: [-18.8511, -41.9494],
    terminal: 'Terminal Rodoviário de Gov. Valadares (MG)',
  },
};

function limparCidade(texto) {
  return (texto || '').split('(')[0].trim();
}

function formatBRL(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function criarViagemOnibus({
  id,
  empresa,
  classe,
  precoNum,
  partida,
  chegada,
  duracao,
  duracaoMin,
  vagas,
  origem,
  destino,
  disponivel = true,
  assentoPadrao = '14',
}) {
  const infoO = INFO_CIDADES[origem] || {
    coords: [-23.5165, -46.6247],
    terminal: `Terminal de ${origem}`,
  };
  const infoD = INFO_CIDADES[destino] || {
    coords: [-22.8996, -43.2093],
    terminal: `Terminal de ${destino}`,
  };
  const preco = formatBRL(precoNum);

  return {
    id,
    modal: 'Ônibus',
    icon: 'directions_bus',
    iconBg: disponivel ? 'bg-sky-50' : 'bg-slate-100',
    iconText: disponivel ? 'text-sky-700' : 'text-slate-500',
    titulo: empresa,
    subtitulo: classe,
    preco,
    precoNum,
    partida,
    duracao,
    duracaoMin,
    chegada,
    vagasTexto: disponivel ? `${vagas} vagas restantes` : 'Esgotado',
    vagasCor: !disponivel ? 'text-slate-400' : vagas <= 3 ? 'text-red-600' : 'text-emerald-700',
    disponivel,
    possuiAssento: true,
    assentoPadrao: disponivel ? assentoPadrao : '-',
    mapa: {
      multimodal: false,
      aereo: false,
      origem: { nome: infoO.terminal, coords: infoO.coords, hora: partida, cor: '#0284C7', icone: 'directions_bus' },
      destino: { nome: infoD.terminal, coords: infoD.coords, hora: chegada, cor: '#0284C7', icone: 'flag' },
      corLinha1: '#0284C7',
      labelLinha1: `${empresa} (${classe})`,
    },
    trechos: disponivel
      ? [
          {
            tipo: `Ônibus · ${classe}`,
            icon: 'directions_bus',
            cor: 'sky',
            titulo: `${origem} ➔ ${destino}`,
            preco,
            partida,
            origemLocal: infoO.terminal,
            origemDetalhe: `${empresa} · Embarque direto`,
            chegada,
            destinoLocal: infoD.terminal,
            destinoDetalhe: `Desembarque final em ${destino}`,
            vagasTexto: `${vagas} vagas restantes`,
            vagasCor: vagas <= 3 ? 'text-red-600' : 'text-emerald-700',
            permiteEscolherAssento: true,
          },
        ]
      : [],
  };
}

function criarViagemCarona({
  id,
  motorista,
  iniciais,
  nota,
  veiculo,
  precoNum,
  partida,
  chegada,
  duracao,
  duracaoMin,
  vagas,
  origem,
  destino,
}) {
  const infoO = INFO_CIDADES[origem] || {
    coords: [-23.5165, -46.6247],
    terminal: `Ponto central de ${origem}`,
  };
  const infoD = INFO_CIDADES[destino] || {
    coords: [-22.8996, -43.2093],
    terminal: `Ponto central de ${destino}`,
  };
  const preco = formatBRL(precoNum);

  return {
    id,
    modal: 'Caronas',
    icon: 'person',
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-700',
    titulo: `Carona · ${motorista}`,
    avaliacao: `${nota} ★`,
    subtitulo: 'Carro compartilhado',
    preco,
    precoNum,
    partida,
    duracao,
    duracaoMin,
    chegada,
    vagasTexto: vagas === 1 ? '1 vaga restante' : `${vagas} vagas restantes`,
    vagasCor: vagas <= 2 ? 'text-red-600' : 'text-emerald-700',
    disponivel: true,
    possuiAssento: false,
    assentoPadrao: '-',
    mapa: {
      multimodal: false,
      aereo: false,
      origem: { nome: infoO.terminal, coords: infoO.coords, hora: partida, cor: '#059669', icone: 'directions_car' },
      destino: { nome: infoD.terminal, coords: infoD.coords, hora: chegada, cor: '#059669', icone: 'flag' },
      corLinha1: '#059669',
      labelLinha1: `Carona com ${motorista} (${veiculo})`,
    },
    trechos: [
      {
        tipo: 'Carona Direta',
        icon: 'directions_car',
        cor: 'sky',
        titulo: `${origem} ➔ ${destino}`,
        preco,
        partida,
        origemLocal: infoO.terminal,
        origemDetalhe: 'Embarque na Baia de Caronas · Ponto combinado',
        chegada,
        destinoLocal: infoD.terminal,
        destinoDetalhe: `Desembarque em ${destino}`,
        motorista: { iniciais, nome: motorista, nota, veiculo },
        vagasTexto: vagas === 1 ? '1 vaga restante' : `${vagas} vagas restantes`,
        vagasCor: vagas <= 2 ? 'text-red-600' : 'text-emerald-700',
        permiteEscolherAssento: false,
      },
    ],
  };
}

function criarViagemAviao({
  id,
  voo,
  precoNum,
  partida,
  chegada,
  duracao,
  duracaoMin,
  vagas,
  origem,
  destino,
  assentoPadrao = '10',
}) {
  const infoO = INFO_CIDADES[origem];
  const infoD = INFO_CIDADES[destino];
  const preco = formatBRL(precoNum);

  return {
    id,
    modal: 'Avião',
    icon: 'flight',
    iconBg: 'bg-orange-50',
    iconText: 'text-orange-600',
    titulo: voo,
    subtitulo: `Voo direto (${infoO.sigla} ➔ ${infoD.sigla})`,
    preco,
    precoNum,
    partida,
    duracao,
    duracaoMin,
    chegada,
    vagasTexto: `${vagas} vagas restantes`,
    vagasCor: vagas <= 3 ? 'text-red-600' : 'text-emerald-700',
    disponivel: true,
    possuiAssento: true,
    assentoPadrao,
    mapa: {
      multimodal: false,
      aereo: true,
      origem: { nome: infoO.aeroporto, coords: infoO.coords, hora: partida, cor: '#EA580C', icone: 'flight_takeoff' },
      destino: { nome: infoD.aeroporto, coords: infoD.coords, hora: chegada, cor: '#EA580C', icone: 'flight_land' },
      corLinha1: '#EA580C',
      labelLinha1: `${voo} (${infoO.sigla} ➔ ${infoD.sigla})`,
    },
    trechos: [
      {
        tipo: `Voo Direto · ${voo}`,
        icon: 'flight',
        cor: 'orange',
        titulo: `${infoO.sigla} ➔ ${infoD.sigla}`,
        preco,
        partida,
        origemLocal: infoO.aeroporto,
        origemDetalhe: `Portão de embarque doméstico · ${voo}`,
        chegada,
        destinoLocal: infoD.aeroporto,
        destinoDetalhe: `Desembarque em ${destino}`,
        vagasTexto: `${vagas} vagas restantes`,
        vagasCor: vagas <= 3 ? 'text-red-600' : 'text-emerald-700',
        permiteEscolherAssento: true,
      },
    ],
  };
}

function criarViagemMultimodal({
  id,
  conexaoNome,
  motorista,
  iniciais,
  nota,
  veiculo,
  empresaOnibus,
  precoTrecho1,
  precoTrecho2,
  partida1,
  chegada1,
  partida2,
  chegada2,
  duracao,
  duracaoMin,
  vagas1,
  vagas2,
  origem,
  destino,
}) {
  const infoO = INFO_CIDADES[origem];
  const infoD = INFO_CIDADES[destino];
  const infoC = PONTOS_CONEXAO[conexaoNome] || INFO_CIDADES[conexaoNome];
  const total = precoTrecho1 + precoTrecho2;

  return {
    id,
    modal: 'Multimodal',
    icon: 'alt_route',
    iconBg: 'bg-orange-50',
    iconText: 'text-orange-600',
    titulo: 'Carona + Ônibus',
    subtitulo: `Carona até ${conexaoNome} + Ônibus até ${destino}`,
    preco: formatBRL(total),
    precoNum: total,
    partida: partida1,
    duracao,
    duracaoMin,
    chegada: chegada2,
    vagasTexto: `${Math.min(vagas1, vagas2)} vagas restantes`,
    vagasCor: Math.min(vagas1, vagas2) <= 2 ? 'text-red-600' : 'text-emerald-700',
    disponivel: true,
    possuiAssento: true,
    assentoPadrao: '14',
    mapa: {
      multimodal: true,
      aereo: false,
      origem: { nome: infoO.terminal, coords: infoO.coords, hora: partida1, cor: '#0284C7', icone: 'directions_car' },
      conexao: {
        nome: infoC.terminal,
        coords: infoC.coords,
        detalhe: `Chegada Carona: ${chegada1} | Partida Ônibus: ${partida2}`,
      },
      destino: { nome: infoD.terminal, coords: infoD.coords, hora: chegada2, cor: '#EA580C', icone: 'directions_bus' },
      corLinha1: '#0284C7',
      corLinha2: '#EA580C',
      labelLinha1: `Trecho 1: Carona (${origem} ➔ ${conexaoNome})`,
      labelLinha2: `Trecho 2: ${empresaOnibus} (${conexaoNome} ➔ ${destino})`,
    },
    trechos: [
      {
        tipo: 'Trecho 1 · Carona',
        icon: 'directions_car',
        cor: 'sky',
        titulo: `${origem} ➔ ${conexaoNome}`,
        preco: formatBRL(precoTrecho1),
        partida: partida1,
        origemLocal: infoO.terminal,
        origemDetalhe: 'Embarque na Baia de Caronas · Ponto combinado',
        chegada: chegada1,
        destinoLocal: infoC.terminal,
        destinoDetalhe: 'Desembarque principal do terminal',
        motorista: { iniciais, nome: motorista, nota, veiculo },
        vagasTexto: `${vagas1} vagas restantes`,
        vagasCor: vagas1 <= 2 ? 'text-red-600' : 'text-emerald-700',
        permiteEscolherAssento: false,
      },
      {
        tipo: 'Trecho 2 · Ônibus Executivo',
        icon: 'directions_bus',
        cor: 'orange',
        titulo: `${conexaoNome} ➔ ${destino}`,
        preco: formatBRL(precoTrecho2),
        partida: partida2,
        origemLocal: infoC.terminal,
        origemDetalhe: `${empresaOnibus} · Conexão no terminal`,
        chegada: chegada2,
        destinoLocal: infoD.terminal,
        destinoDetalhe: `Desembarque final em ${destino}`,
        vagasTexto: `${vagas2} vagas restantes`,
        vagasCor: vagas2 <= 2 ? 'text-red-600' : 'text-emerald-700',
        permiteEscolherAssento: true,
      },
    ],
  };
}

// Catálogo específico por par de cidades (bidirecional: funciona nos dois sentidos)
const CONFIG_PARES = {
  'Rio de Janeiro|São Paulo': {
    onibus1: { empresa: 'Viação Cometa', classe: 'Ônibus leito', precoNum: 89.9, partida: '22:30', chegada: '04:45', duracao: '6h15', duracaoMin: 375, vagas: 12 },
    onibus2: { empresa: '1001 Expresso', classe: 'Leito Cama', precoNum: 110.0, partida: '21:15', chegada: '03:45', duracao: '6h30', duracaoMin: 390, vagas: 8, assentoPadrao: '08' },
    onibus3: { empresa: 'Viação Útil', classe: 'Semi-leito', precoNum: 68.0, partida: '23:45', chegada: '05:50', duracao: '6h05', duracaoMin: 365, vagas: 0, disponivel: false },
    carona1: { motorista: 'Marcos S.', iniciais: 'MS', nota: '4.9', veiculo: 'Toyota Corolla · Prata', precoNum: 55.0, partida: '07:15', chegada: '12:30', duracao: '5h15', duracaoMin: 315, vagas: 2 },
    carona2: { motorista: 'Beatriz M.', iniciais: 'BM', nota: '5.0', veiculo: 'Honda Civic · Branco', precoNum: 60.0, partida: '14:00', chegada: '19:40', duracao: '5h40', duracaoMin: 340, vagas: 1 },
    aviao: { voo: 'Latam LA3312', precoNum: 249.9, partida: '09:40', chegada: '10:45', duracao: '1h05', duracaoMin: 65, vagas: 6 },
    multimodal: { conexaoNome: 'Aparecida', motorista: 'Marcos S.', iniciais: 'MS', nota: '4.9', veiculo: 'Toyota Corolla · Prata', empresaOnibus: 'Viação 1001', precoTrecho1: 38.5, precoTrecho2: 40.0, partida1: '08:30', chegada1: '11:15', partida2: '11:45', chegada2: '15:10', duracao: '6h40', duracaoMin: 400, vagas1: 2, vagas2: 8 },
  },
  'São Carlos|São Paulo': {
    onibus1: { empresa: 'Viação Paraty', classe: 'Executivo', precoNum: 64.9, partida: '06:30', chegada: '09:50', duracao: '3h20', duracaoMin: 200, vagas: 15 },
    onibus2: { empresa: 'Empresa Cruz', classe: 'Convencional', precoNum: 54.5, partida: '13:15', chegada: '16:50', duracao: '3h35', duracaoMin: 215, vagas: 9, assentoPadrao: '11' },
    onibus3: { empresa: 'Viação Cometa', classe: 'Semi-leito', precoNum: 72.0, partida: '18:00', chegada: '21:15', duracao: '3h15', duracaoMin: 195, vagas: 0, disponivel: false },
    carona1: { motorista: 'Lucas R. (UFSCar)', iniciais: 'LR', nota: '5.0', veiculo: 'VW Polo · Cinza', precoNum: 42.0, partida: '07:00', chegada: '09:45', duracao: '2h45', duracaoMin: 165, vagas: 3 },
    carona2: { motorista: 'Camila F.', iniciais: 'CF', nota: '4.8', veiculo: 'Chevrolet Onix · Preto', precoNum: 45.0, partida: '17:30', chegada: '20:20', duracao: '2h50', duracaoMin: 170, vagas: 1 },
    aviao: null,
    multimodal: { conexaoNome: 'Campinas', motorista: 'Lucas R.', iniciais: 'LR', nota: '5.0', veiculo: 'VW Polo · Cinza', empresaOnibus: 'Viação Cometa', precoTrecho1: 26.0, precoTrecho2: 24.5, partida1: '08:00', chegada1: '09:40', partida2: '10:15', chegada2: '11:35', duracao: '3h35', duracaoMin: 215, vagas1: 3, vagas2: 14 },
  },
  'Belo Horizonte|São Paulo': {
    onibus1: { empresa: 'Viação Cometa', classe: 'Ônibus leito', precoNum: 129.9, partida: '21:00', chegada: '05:30', duracao: '8h30', duracaoMin: 510, vagas: 10 },
    onibus2: { empresa: 'Gontijo Express', classe: 'Semi-leito', precoNum: 104.0, partida: '10:00', chegada: '18:50', duracao: '8h50', duracaoMin: 530, vagas: 6, assentoPadrao: '04' },
    carona1: { motorista: 'Thiago P.', iniciais: 'TP', nota: '4.9', veiculo: 'Hyundai HB20 · Prata', precoNum: 85.0, partida: '06:45', chegada: '14:15', duracao: '7h30', duracaoMin: 450, vagas: 2 },
    aviao: { voo: 'Azul AD4210', precoNum: 289.9, partida: '11:20', chegada: '12:35', duracao: '1h15', duracaoMin: 75, vagas: 5 },
    multimodal: { conexaoNome: 'Pouso Alegre', motorista: 'Thiago P.', iniciais: 'TP', nota: '4.9', veiculo: 'Hyundai HB20 · Prata', empresaOnibus: 'Gontijo', precoTrecho1: 45.0, precoTrecho2: 52.0, partida1: '07:30', chegada1: '10:30', partida2: '11:00', chegada2: '16:10', duracao: '8h40', duracaoMin: 520, vagas1: 2, vagas2: 11 },
  },
  'São Paulo|Vitória': {
    onibus1: { empresa: 'Viação Águia Branca', classe: 'Leito Cama', precoNum: 198.0, partida: '19:30', chegada: '09:45', duracao: '14h15', duracaoMin: 855, vagas: 7 },
    onibus2: { empresa: 'Kaissara', classe: 'Semi-leito', precoNum: 162.5, partida: '17:00', chegada: '07:40', duracao: '14h40', duracaoMin: 880, vagas: 4, assentoPadrao: '16' },
    carona1: { motorista: 'Diego A.', iniciais: 'DA', nota: '4.8', veiculo: 'Jeep Compass · Azul', precoNum: 130.0, partida: '06:00', chegada: '18:30', duracao: '12h30', duracaoMin: 750, vagas: 2 },
    aviao: { voo: 'Latam LA3820', precoNum: 349.0, partida: '13:10', chegada: '14:50', duracao: '1h40', duracaoMin: 100, vagas: 9 },
    multimodal: { conexaoNome: 'Rio de Janeiro', motorista: 'Diego A.', iniciais: 'DA', nota: '4.8', veiculo: 'Jeep Compass · Azul', empresaOnibus: 'Viação Águia Branca', precoTrecho1: 65.0, precoTrecho2: 95.0, partida1: '07:00', chegada1: '12:30', partida2: '13:30', chegada2: '21:15', duracao: '14h15', duracaoMin: 855, vagas1: 2, vagas2: 9 },
  },
  'Belo Horizonte|Rio de Janeiro': {
    onibus1: { empresa: 'Viação Útil', classe: 'Ônibus leito', precoNum: 112.0, partida: '22:00', chegada: '05:00', duracao: '7h00', duracaoMin: 420, vagas: 11 },
    onibus2: { empresa: 'Viação Cometa', classe: 'Executivo', precoNum: 94.5, partida: '08:30', chegada: '15:45', duracao: '7h15', duracaoMin: 435, vagas: 5, assentoPadrao: '19' },
    carona1: { motorista: 'Juliana C.', iniciais: 'JC', nota: '5.0', veiculo: 'Renault Kardian · Branco', precoNum: 75.0, partida: '07:30', chegada: '13:30', duracao: '6h00', duracaoMin: 360, vagas: 3 },
    aviao: { voo: 'Azul AD2750', precoNum: 239.0, partida: '10:15', chegada: '11:20', duracao: '1h05', duracaoMin: 65, vagas: 7 },
    multimodal: { conexaoNome: 'Juiz de Fora', motorista: 'Juliana C.', iniciais: 'JC', nota: '5.0', veiculo: 'Renault Kardian · Branco', empresaOnibus: 'Viação Útil', precoTrecho1: 36.0, precoTrecho2: 49.0, partida1: '08:00', chegada1: '10:40', partida2: '11:15', chegada2: '14:55', duracao: '6h55', duracaoMin: 415, vagas1: 3, vagas2: 10 },
  },
  'Rio de Janeiro|Vitória': {
    onibus1: { empresa: 'Viação Águia Branca', classe: 'Ônibus leito', precoNum: 138.0, partida: '21:30', chegada: '05:45', duracao: '8h15', duracaoMin: 495, vagas: 9 },
    onibus2: { empresa: 'Viação Itapemirim', classe: 'Semi-leito', precoNum: 109.9, partida: '09:00', chegada: '17:30', duracao: '8h30', duracaoMin: 510, vagas: 6, assentoPadrao: '07' },
    carona1: { motorista: 'Bruno M.', iniciais: 'BM', nota: '4.9', veiculo: 'Nissan Kicks · Vermelho', precoNum: 88.0, partida: '06:30', chegada: '13:45', duracao: '7h15', duracaoMin: 435, vagas: 2 },
    aviao: { voo: 'Gol G31905', precoNum: 265.0, partida: '15:00', chegada: '16:10', duracao: '1h10', duracaoMin: 70, vagas: 4 },
    multimodal: { conexaoNome: 'Campos dos Goytacazes', motorista: 'Bruno M.', iniciais: 'BM', nota: '4.9', veiculo: 'Nissan Kicks · Vermelho', empresaOnibus: 'Viação Águia Branca', precoTrecho1: 48.0, precoTrecho2: 56.0, partida1: '07:45', chegada1: '11:30', partida2: '12:00', chegada2: '16:10', duracao: '8h25', duracaoMin: 505, vagas1: 2, vagas2: 7 },
  },
  'Belo Horizonte|Vitória': {
    onibus1: { empresa: 'Viação Águia Branca', classe: 'Ônibus leito', precoNum: 142.0, partida: '20:45', chegada: '05:30', duracao: '8h45', duracaoMin: 525, vagas: 13 },
    onibus2: { empresa: 'Gontijo Express', classe: 'Executivo', precoNum: 118.0, partida: '08:00', chegada: '17:10', duracao: '9h10', duracaoMin: 550, vagas: 5, assentoPadrao: '22' },
    carona1: { motorista: 'Mariana V.', iniciais: 'MV', nota: '4.9', veiculo: 'Fiat Pulse · Prata', precoNum: 92.0, partida: '07:00', chegada: '14:40', duracao: '7h40', duracaoMin: 460, vagas: 2 },
    aviao: { voo: 'Azul AD4102', precoNum: 279.0, partida: '12:40', chegada: '13:55', duracao: '1h15', duracaoMin: 75, vagas: 8 },
    multimodal: { conexaoNome: 'Governador Valadares', motorista: 'Mariana V.', iniciais: 'MV', nota: '4.9', veiculo: 'Fiat Pulse · Prata', empresaOnibus: 'Viação Águia Branca', precoTrecho1: 49.0, precoTrecho2: 58.0, partida1: '07:15', chegada1: '11:30', partida2: '12:00', chegada2: '16:45', duracao: '9h30', duracaoMin: 570, vagas1: 2, vagas2: 12 },
  },
  'Rio de Janeiro|São Carlos': {
    onibus1: { empresa: 'Viação Cometa', classe: 'Semi-leito', precoNum: 149.9, partida: '20:00', chegada: '05:40', duracao: '9h40', duracaoMin: 580, vagas: 7 },
    carona1: { motorista: 'Rafael T.', iniciais: 'RT', nota: '4.9', veiculo: 'Honda HR-V · Cinza', precoNum: 105.0, partida: '06:30', chegada: '14:45', duracao: '8h15', duracaoMin: 495, vagas: 2 },
    aviao: null,
    multimodal: { conexaoNome: 'São Paulo', motorista: 'Rafael T.', iniciais: 'RT', nota: '4.9', veiculo: 'Honda HR-V · Cinza', empresaOnibus: 'Viação 1001', precoTrecho1: 44.0, precoTrecho2: 86.0, partida1: '07:30', chegada1: '10:30', partida2: '11:15', chegada2: '17:30', duracao: '10h00', duracaoMin: 600, vagas1: 2, vagas2: 9 },
  },
  'Belo Horizonte|São Carlos': {
    onibus1: { empresa: 'Gontijo Express', classe: 'Semi-leito', precoNum: 136.0, partida: '21:15', chegada: '06:15', duracao: '9h00', duracaoMin: 540, vagas: 9 },
    carona1: { motorista: 'Fernanda L.', iniciais: 'FL', nota: '5.0', veiculo: 'VW T-Cross · Branco', precoNum: 95.0, partida: '07:00', chegada: '14:30', duracao: '7h30', duracaoMin: 450, vagas: 2 },
    aviao: null,
    multimodal: { conexaoNome: 'Campinas', motorista: 'Fernanda L.', iniciais: 'FL', nota: '5.0', veiculo: 'VW T-Cross · Branco', empresaOnibus: 'Viação Cometa', precoTrecho1: 32.0, precoTrecho2: 92.0, partida1: '08:00', chegada1: '09:50', partida2: '10:30', chegada2: '17:45', duracao: '9h45', duracaoMin: 585, vagas1: 2, vagas2: 11 },
  },
  'São Carlos|Vitória': {
    onibus1: { empresa: 'Viação Águia Branca', classe: 'Semi-leito', precoNum: 218.0, partida: '17:30', chegada: '10:15', duracao: '16h45', duracaoMin: 1005, vagas: 5 },
    carona1: { motorista: 'Eduardo G.', iniciais: 'EG', nota: '4.8', veiculo: 'Toyota Yaris · Prata', precoNum: 155.0, partida: '05:30', chegada: '19:45', duracao: '14h15', duracaoMin: 855, vagas: 1 },
    aviao: null,
    multimodal: { conexaoNome: 'São Paulo', motorista: 'Eduardo G.', iniciais: 'EG', nota: '4.8', veiculo: 'Toyota Yaris · Prata', empresaOnibus: 'Viação Águia Branca', precoTrecho1: 45.0, precoTrecho2: 165.0, partida1: '08:00', chegada1: '11:00', partida2: '12:00', chegada2: '02:00', duracao: '18h00', duracaoMin: 1080, vagas1: 1, vagas2: 8 },
  },
};

export function obterViagensPorRota(origemCompleta, destinoCompleto) {
  const origem = limparCidade(origemCompleta) || 'São Paulo';
  const destino = limparCidade(destinoCompleto) || 'Rio de Janeiro';

  if (origem.toLowerCase() === destino.toLowerCase()) {
    return [];
  }

  const chave = [origem, destino].sort().join('|');
  const config = CONFIG_PARES[chave];

  if (config) {
    const lista = [];
    if (config.onibus1) {
      lista.push(criarViagemOnibus({ id: `${chave}-bus1`, ...config.onibus1, origem, destino }));
    }
    if (config.carona1) {
      lista.push(criarViagemCarona({ id: `${chave}-car1`, ...config.carona1, origem, destino }));
    }
    if (config.aviao && INFO_CIDADES[origem]?.aeroporto && INFO_CIDADES[destino]?.aeroporto) {
      lista.push(criarViagemAviao({ id: `${chave}-air1`, ...config.aviao, origem, destino }));
    }
    if (config.carona2) {
      lista.push(criarViagemCarona({ id: `${chave}-car2`, ...config.carona2, origem, destino }));
    }
    if (config.onibus2) {
      lista.push(criarViagemOnibus({ id: `${chave}-bus2`, ...config.onibus2, origem, destino }));
    }
    if (config.multimodal) {
      lista.push(criarViagemMultimodal({ id: `${chave}-multi`, ...config.multimodal, origem, destino }));
    }
    if (config.onibus3) {
      lista.push(criarViagemOnibus({ id: `${chave}-bus3`, ...config.onibus3, origem, destino }));
    }
    return lista;
  }

  // Fallback para qualquer cidade digitada livremente fora da lista padrão
  return [
    criarViagemOnibus({
      id: `${origem}-${destino}-bus`,
      empresa: 'Viação Regional',
      classe: 'Executivo',
      precoNum: 95.0,
      partida: '08:00',
      chegada: '14:30',
      duracao: '6h30',
      duracaoMin: 390,
      vagas: 10,
      origem,
      destino,
    }),
    criarViagemCarona({
      id: `${origem}-${destino}-car`,
      motorista: 'Carlos E.',
      iniciais: 'CE',
      nota: '4.9',
      veiculo: 'Fiat Argo · Prata',
      precoNum: 65.0,
      partida: '09:30',
      chegada: '15:10',
      duracao: '5h40',
      duracaoMin: 340,
      vagas: 2,
      origem,
      destino,
    }),
  ];
}

export const RESERVAS_INICIAIS = [
  {
    id: 'reserva-1',
    icon: 'directions_bus',
    titulo: 'Ônibus leito · Viação Cometa',
    assento: '14',
    origem: 'São Paulo',
    destino: 'Rio de Janeiro',
    dataHora: '24 de set · 22:30',
    preco: 'R$ 89,90',
  },
  {
    id: 'reserva-2',
    icon: 'flight',
    titulo: 'Avião · Latam LA3312',
    assento: '7C',
    origem: 'Rio de Janeiro',
    destino: 'Belo Horizonte',
    dataHora: '30 de set · 09:40',
    preco: 'R$ 249,90',
  },
  {
    id: 'reserva-3',
    icon: 'person',
    titulo: 'Carona · Marcos S.',
    assento: '-',
    origem: 'São Carlos',
    destino: 'São Paulo',
    dataHora: '2 de set · 18:20',
    preco: 'R$ 35,00',
  },
];
