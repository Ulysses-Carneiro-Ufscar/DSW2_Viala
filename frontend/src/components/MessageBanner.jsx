export function MessageBanner({ tipo = 'info', mensagem, onClose }) {
  if (!mensagem) return null;

  const estilos = {
    erro: 'bg-red-50 border-red-200 text-red-700',
    sucesso: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    info: 'bg-sky-50 border-sky-200 text-sky-800',
  };

  const icones = {
    erro: 'error_outline',
    sucesso: 'check_circle',
    info: 'info',
  };

  return (
    <div
      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm font-semibold ${
        estilos[tipo] || estilos.info
      }`}
      role="alert"
    >
      <div className="flex items-center gap-2">
        <span className="material-icons text-lg">{icones[tipo] || icones.info}</span>
        <span>{mensagem}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="material-icons text-base opacity-70 hover:opacity-100 cursor-pointer"
          aria-label="Fechar aviso"
        >
          close
        </button>
      )}
    </div>
  );
}
