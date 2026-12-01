import Card from "../../../Components/Ui/Card";
import Skeleton from "../../../Components/Ui/Skeleton";
import { CONTRACT_INFORMATION_FIELDS } from "../libs/constants";

export default function DetailSkeleton() {
  return (
    <div className="mt-6 space-y-6">
      <Card
        title="Contract Information"
        description="Agreement details for this school."
      >
        <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {CONTRACT_INFORMATION_FIELDS.map((field) => {

            const randomWidth = Math.floor(Math.random() * 100) + 90;
            return (
              <div key={field.key} className="min-w-0 space-y-2">
                <dt className="text-xs font-medium text-muted-foreground">
                  <Skeleton className="h-2 w-24" />
                </dt>

                <dd className="break-words text-base font-semibold text-foreground">
                  <Skeleton
                    className="h-4"
                    style={{ width: `${randomWidth}px` }}
                  />
                </dd>
              </div>
            );
          })}
        </dl>
      </Card>

      <Card
        title="Contract History"
        description="Original, previous, current, and subsequent renewed contracts."
      >
        <div className="mt-5 space-y-8">
          {Array.from({ length: 2 }).map((_, index) => {
            const randomWidth = Math.floor(Math.random() * 100) + 90;
            return (
              <div className="border p-4 rounded-lg animate-pulse">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 space-y-2">
                    <Skeleton className="h-2" />

                    <div className="flex flex-wrap items-center gap-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </div>
                  </div>

                  <div className="shrink-0">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                </div>

                {/* Contract Details */}
                < dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-5" >
                  {
                    Array.from({ length: 5 }).map((_, index) => (
                      <div key={index} className="min-w-0 space-y-1">
                        <dt className="text-xs text-muted-foreground">
                          <Skeleton className="h-2" />
                        </dt>

                        <dd className="break-words text-sm font-medium text-foreground">
                          <Skeleton
                            className="h-4"
                            style={{ width: `${randomWidth - 50}px` }}
                          />
                        </dd>
                      </div>
                    ))
                  }
                </dl>
              </div>
            )
          }
          )}
        </div>
      </Card >

    </div >
  );
}