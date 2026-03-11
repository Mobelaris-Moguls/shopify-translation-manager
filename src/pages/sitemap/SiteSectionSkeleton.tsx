export function SiteSectionSkeleton() {
  return (
    <div className="space-y-px">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-2.5">
          <div className="h-4 w-40 bg-muted/40 rounded animate-pulse" />
          <div className="h-4 w-48 bg-muted/30 rounded animate-pulse" />
          <div className="ml-auto h-4 w-16 bg-muted/40 rounded animate-pulse" />
        </div>
      ))}
    </div>
  );
}
