import { BiDollarCircle } from "react-icons/bi";
import Button from "../../../Components/Ui/Button";
import { TableSkeleton } from "../../../Components/Ui/TableSkeleton";

export default function DetailSkeleton() {
  return (
    <>
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="ps-2">
            <h2 className="text-lg font-semibold text-foreground">Pricing</h2>
            <p className="text-sm text-muted-foreground">Student pricing ranges for this package.</p>
          </div>
          <Button icon={BiDollarCircle} className="animate-pulse" disabled>Manage Pricing</Button>
        </div>
        <TableSkeleton columns={3} />
      </section>

      <section className="space-y-3">
        <div className="ps-2">
          <h2 className="text-lg font-semibold text-foreground">Features</h2>
          <p className="text-sm text-muted-foreground">Available features for this package.</p>
        </div>
        <TableSkeleton columns={2} />
      </section>
    </>
  )
}