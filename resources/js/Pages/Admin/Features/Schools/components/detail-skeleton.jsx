import Card from "../../../Components/Ui/Card";
import Skeleton from "../../../Components/Ui/Skeleton";

export default function DetailSkeleton({ fields }) {
  return (
    <Card title="School Information" description="Your school basic information." aria-label="Loading school details" aria-busy="true">
      <div className="mb-5 h-5 w-40 animate-pulse rounded bg-muted mt-6" />
      <div className="grid gap-6 sm:grid-cols-2">
        {fields.map((field) => {
          const randomWidth = Math.floor(Math.random() * 200) + 50
          return (
            <div key={field.key} className="space-y-2">
              <Skeleton className="h-2 w-24" />
              <Skeleton className="h-4" style={{ width: `${randomWidth}px` }} />
            </div>
          )
        })}
      </div>
    </Card>
  );
}