export default function UserDetailSkeleton({ fields }) {
  return (
    <div aria-label="Loading user details" aria-busy="true" className="grid gap-5 sm:grid-cols-2">
      {fields.map((field) => (
        <div key={field.key} className="space-y-2">
          <div className="h-3 w-24 animate-pulse rounded bg-muted" />
          <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}