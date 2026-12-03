export function TicketCard({ reserva, onCancelar }) {
  return (
    <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 min-w-0">
          <span className="material-icons text-sky-700 text-xl shrink-0">{reserva.icon}</span>
          <span className="truncate">{reserva.titulo}</span>
        </div>
        <div className="bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-md text-center shrink-0">
          <span className="block text-[9px] font-bold text-slate-400">ASSENTO</span>
          <span className="text-sm font-extrabold text-slate-900">{reserva.assento}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
        <span>{reserva.origem}</span>
        <span className="material-icons text-sky-700 text-lg">arrow_forward</span>
        <span>{reserva.destino}</span>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
        <span>{reserva.dataHora}</span>
        <div className="flex items-center gap-3">
          <span className="text-sm font-extrabold text-slate-900">{reserva.preco}</span>
          {onCancelar && (
            <button
              type="button"
              onClick={() => onCancelar(reserva.id)}
              className="text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
