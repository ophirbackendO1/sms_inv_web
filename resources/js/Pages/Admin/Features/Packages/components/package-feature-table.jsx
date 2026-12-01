import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHeader } from "../../../Components/Ui/Table";
export default function PackageFeaturesTable({
  features,

}) {
  return (
    <>
      <Table>
        <TableHeader>
          <TableRowHeader>
            <TableHead>Feature</TableHead>
            <TableHead>Package Value</TableHead>
          </TableRowHeader>
        </TableHeader>
        <TableBody>
          {features.length > 0 ? features.map((feature) => (
            <TableRow key={feature.pivot.id}>
              <TableCell className="font-medium">{feature.name}</TableCell>
              <TableCell className={feature.pivot.value === 'Yes' ? 'text-green-500' : feature.pivot.value === 'No' ? 'text-red-500' : 'text-muted-foreground'}>{feature.pivot.value}</TableCell>
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={2} className="h-20 text-center font-semibold text-muted-foreground">No features found.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </>
  )
}