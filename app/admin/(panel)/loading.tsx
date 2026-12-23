export default function Cargando() {
  return (
    <div role="status" aria-label="Cargando" className="animate-pulse space-y-4 motion-reduce:animate-none">
      <div className="h-8 w-48 rounded-[8px] bg-[#e3eaf0]" />
      <div className="h-32 rounded-[14px] bg-[#e9eff4]" />
      <div className="h-72 rounded-[14px] bg-[#e9eff4]" />
    </div>
  );
}
