'use client';

export default function ImprimirButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full border border-[#c9b8a8] bg-white px-4 py-1.5 text-sm text-[#5c4a3a] transition hover:bg-[#f5efe6] active:scale-95"
    >
      Imprimir / salvar em PDF
    </button>
  );
}
