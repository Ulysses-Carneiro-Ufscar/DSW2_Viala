export function TripCard({ viagem, onSelecionar }) {
  if (!viagem.disponivel) {
    return (
      <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3.5 opacity-70">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-lg ${viagem.iconBg} ${viagem.iconText} flex items-center justify-center`}>
              <span className="material-icons text-xl">{viagem.icon}</span>
            </div>
            <div className="flex flex-col">
              <h2 className="text-sm font-bold text-slate-700">{viagem.titulo}</h2>
              <span className="text-xs text-slate-400">{viagem.subtitulo}</span>
            </div>
          </div>
          <div className="text-right">
            <span className="block text-[10px] font-bold text-slate-400 tracking-wider">A PARTIR DE</span>
            <div className="text-lg font-extrabold text-slate-700">{viagem.preco}</div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-base font-bold text-slate-700">{viagem.partida}</span>
          <div className="flex-1 flex flex-col items-center gap-0.5">
            <span className="text-[11px] font-semibold text-slate-400">{viagem.duracao}</span>
            <div className="w-full h-0.5 bg-slate-200 relative flex items-center justify-between">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            </div>
          </div>
          <span className="text-base font-bold text-slate-700">{viagem.chegada}</span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <span className={`text-xs font-semibold ${viagem.vagasCor}`}>{viagem.vagasTexto}</span>
          <span className="bg-slate-100 text-slate-400 text-sm font-bold py-2 px-4 rounded-lg cursor-not-allowed border border-slate-200">
            Indisponível
          </span>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3.5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-lg ${viagem.iconBg} ${viagem.iconText} flex items-center justify-center`}>
            <span className="material-icons text-xl">{viagem.icon}</span>
          </div>
          <div className="flex flex-col">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <span>{viagem.titulo}</span>
              {viagem.avaliacao && (
                <span className="text-xs font-semibold text-amber-500">{viagem.avaliacao}</span>
              )}
            </h2>
            <span className="text-xs text-slate-500">{viagem.subtitulo}</span>
          </div>
        </div>
        <div className="text-right">
          <span className="block text-[10px] font-bold text-slate-400 tracking-wider">A PARTIR DE</span>
          <div className="text-lg font-extrabold text-slate-900">{viagem.preco}</div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-base font-extrabold text-slate-900">{viagem.partida}</span>
        <div className="flex-1 flex flex-col items-center gap-0.5">
          <span className="text-[11px] font-semibold text-slate-500">{viagem.duracao}</span>
          <div className="w-full h-0.5 bg-slate-200 relative flex items-center justify-between">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
          </div>
        </div>
        <span className="text-base font-extrabold text-slate-900">{viagem.chegada}</span>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <span className={`text-xs font-semibold ${viagem.vagasCor}`}>{viagem.vagasTexto}</span>
        <button
          type="button"
          onClick={() => onSelecionar(viagem)}
          className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold py-2 px-4 rounded-lg transition-colors cursor-pointer"
        >
          Selecionar
        </button>
      </div>
    </article>
  );
}
