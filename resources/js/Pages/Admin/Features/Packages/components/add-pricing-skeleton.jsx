import { TableSkeleton } from "../../../Components/Ui/TableSkeleton";

export default function AddPricingSkeleton() {
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="ps-2 space-y-2">
          <h2 className="h-5 w-24 rounded bg-muted animate-pulse"></h2>
          <p className="h-3 w-3/12 rounded bg-muted animate-pulse"></p>
        </div>
        <TableSkeleton columns={4} rows={3} />
      </section>

      <section id="pricing-form" className="space-y-4 rounded-lg border border-border bg-card p-5">
        <div className="space-y-2">
          <h2 className="h-5 w-24 rounded bg-muted animate-pulse"></h2>
          <p className="h-3 w-3/12 rounded bg-muted animate-pulse"></p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <p className="h-2 w-12 bg-muted rounded animate-pulse"></p>
              <div className="h-12 w-full bg-muted rounded animate-pulse"></div>
            </div>
          ))}

          <div className="h-10 w-32 bg-muted rounded-lg animate-pulse">

          </div>

        </div>
      </section>

      <section className="space-y-3">
        <div className="ps-2 space-y-2">
          <h2 className="h-5 w-24 rounded bg-muted"></h2>
          <p className="h-3 w-3/12 rounded bg-muted"></p>
        </div>
        <TableSkeleton columns={4} rows={3} />
      </section>

    </div>
  )
}