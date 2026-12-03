import { useState } from 'react';
import { POLTRONAS_OCUPADAS } from '../data/mockData';

const FILEIRAS = Array.from({ length: 10 }, (_, idx) => {
  const base = idx * 4;
  return [
    String(base + 1).padStart(2, '0'),
    String(base + 2).padStart(2, '0'),
    String(base + 3).padStart(2, '0'),
    String(base + 4).padStart(2, '0'),
  ];
});

export function SeatModal({ assentoAtual, onConfirmar, onClose }) {
  const [assentoTemp, setAssentoTemp] = useState(
    assentoAtual && assentoAtual !== '-' ? String(assentoAtual).padStart(2, '0') : '14'
  );

  function renderBotaoPoltrona(numero) {
    const ocupado = POLTRONAS_OCUPADAS.includes(numero);
    const selecionado = assentoTemp === numero;

    let classes =
      'w-10 h-10 rounded-lg text-xs font-bold border transition-all flex items-center justify-center ';

    if (ocupado) {
      classes += 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed';
    } else if (selecionado) {
      classes += 'bg-orange-600 border-orange-600 text-white shadow-sm cursor-pointer scale-105';
    } else {
      classes +=
        'bg-emerald-50 border-emerald-400 text-emerald-800 hover:bg-emerald-100 cursor-pointer';
    }

    return (
      <button
        key={numero}
        type="button"
        disabled={ocupado}
        onClick={() => setAssentoTemp(numero)}
        className={classes}
        aria-label={`Poltrona ${numero}${ocupado ? ' ocupada' : selecionado ? ' selecionada' : ' livre'}`}
      >
        {numero}
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Mapa de Poltronas"
    >
      <div
        className="bg-white p-5 rounded-2xl w-full max-w-sm shadow-2xl border border-slate-200 md:max-w-md max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Mapa de Poltronas</h3>
            <p className="text-xs text-slate-500">Selecionada: poltrona {assentoTemp}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="material-icons text-slate-400 hover:text-slate-700 text-xl cursor-pointer"
            aria-label="Fechar modal"
          >
            close
          </button>
        </div>

        <div className="flex items-center justify-center gap-4 text-xs py-2 bg-slate-50 rounded-lg my-3 border border-slate-200">
          <span className="flex items-center gap-1.5 font-semibold text-slate-700">
            <span className="w-3.5 h-3.5 rounded bg-emerald-100 border border-emerald-400"></span> Livre
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-slate-700">
            <span className="w-3.5 h-3.5 rounded bg-orange-600"></span> Selecionado
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-slate-500">
            <span className="w-3.5 h-3.5 rounded bg-slate-200 border border-slate-300"></span> Ocupado
          </span>
        </div>

        <div className="overflow-y-auto p-3 bg-slate-50/70 rounded-xl border border-slate-200 my-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider pb-2 mb-2 border-b border-dashed border-slate-300 px-2">
            <span className="flex items-center gap-1">
              <span className="material-icons text-sm">airline_seat_recline_normal</span>
              Motorista
            </span>
            <span>Frente</span>
          </div>

          <div className="flex flex-col gap-2 items-center">
            {FILEIRAS.map((fila, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  {renderBotaoPoltrona(fila[0])}
                  {renderBotaoPoltrona(fila[1])}
                </div>
                <div className="w-6 text-center text-[10px] font-semibold text-slate-400">
                  {idx + 1}
                </div>
                <div className="flex gap-1.5">
                  {renderBotaoPoltrona(fila[2])}
                  {renderBotaoPoltrona(fila[3])}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onConfirmar(assentoTemp)}
          className="w-full bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold py-2.5 rounded-xl cursor-pointer transition-colors mt-3"
        >
          Confirmar Assento ({assentoTemp})
        </button>
      </div>
    </div>
  );
}
