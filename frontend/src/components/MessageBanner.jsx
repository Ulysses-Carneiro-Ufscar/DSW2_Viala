export function MessageBanner({ tipo = 'info', mensagem }) {
  if (!mensagem) return null;

  const estilos = {
    erro: 'bg-red-100 text-red-800',
    sucesso: 'bg-emerald-100 text-emerald-800',
    info: 'bg-sky-100 text-sky-800',
  };

  return (
    <div
      className={`text-center rounded-lg px-3 py-2 text-sm ${estilos[tipo] || estilos.info}`}
      role="alert"
    >
      {mensagem}
    </div>
  );
}
