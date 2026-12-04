export function SeatModal({ onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      onClick={onClose}
    >
      <div
        className="relative bg-white p-3 rounded-2xl max-w-md shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-2 right-2 material-icons text-slate-500 hover:text-slate-900 cursor-pointer"
          aria-label="Fechar"
        >
          close
        </button>

        <img
          src="/assets/Mapa_de_poltronas.png"
          alt="Mapa de poltronas"
          className="max-w-full max-h-[80vh] rounded-lg"
        />
      </div>
    </div>
  );
}
