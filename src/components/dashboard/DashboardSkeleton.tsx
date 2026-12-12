export default function DashboardSkeleton() {
  const block = { background: 'var(--border)' };
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="md:col-span-1 h-48 rounded-2xl" style={block} />
      <div className="md:col-span-2 h-48 rounded-2xl" style={block} />
      <div className="md:col-span-3 h-80 rounded-2xl" style={block} />
    </div>
  );
}
