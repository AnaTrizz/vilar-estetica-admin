export default function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <div>
      <p
        className={`font-serif text-2xl tracking-widest ${
          claro ? 'text-[#f5efe6]' : 'text-[#2a1a12]'
        }`}
      >
        VV VILLAR
      </p>
      <p
        className={`text-[10px] uppercase tracking-widest ${
          claro ? 'text-[#c9b8a8]' : 'text-[#8a7460]'
        }`}
      >
        Estética Facial &amp; Harmonização
      </p>
    </div>
  );
}
