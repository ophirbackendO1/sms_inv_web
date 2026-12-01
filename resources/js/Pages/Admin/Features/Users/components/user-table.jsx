import { BiPencil, BiTrash } from "react-icons/bi"
import { Table, TableActionButton, TableActionButtonGroup, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHeader } from "../../../Components/Ui/Table"
import { TableSkeleton } from "../../../Components/Ui/TableSkeleton"
import { LuEye } from "react-icons/lu"

export default function UserTable({
  users,
  loading,
  onView,
  onEdit,
  onDelete,
}) {
  return loading ? <TableSkeleton columns={7} /> : (

    <Table>
      <TableHeader>
        <TableRowHeader>
          <TableHead className="w-[80px] text-center">No.</TableHead>
          <TableHead>School Name</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>User Name</TableHead>
          <TableHead>Phone Number</TableHead>
          <TableHead>Email</TableHead>
          <TableHead className="text-center"> Actions </TableHead>
        </TableRowHeader>
      </TableHeader>

      <TableBody>
        {users?.length > 0 ? (
          users.map((user, index) => (
            <TableRow key={user.id}>
              <TableCell className="text-muted-foreground text-center">
                {index + 1}
              </TableCell>

              <TableCell className="font-medium">
                {user.school_name}
              </TableCell>

              <TableCell className="font-medium">
                {user.name}
              </TableCell>

              <TableCell className="font-medium text-muted-foreground">
                @{user.username}
              </TableCell>

              <TableCell className="font-medium">
                {user.phone_number}
              </TableCell>

              <TableCell className="font-medium">
                {user.email}
              </TableCell>

              <TableCell>
                <TableActionButtonGroup>
                  <TableActionButton
                    icon={LuEye}
                    onClick={() => onView(user.id)}
                    aria-label={`View ${user.name}`}
                    className="hover:bg-primary/10 hover:text-primary"
                  />

                  <TableActionButton
                    icon={BiPencil}
                    onClick={() => onEdit(user.id)}
                    className="hover:bg-primary/10 hover:text-primary"
                  />

                  <TableActionButton
                    icon={BiTrash}
                    onClick={() => onDelete(user)}
                    className="hover:bg-red-500/10 hover:text-red-500"
                  />
                </TableActionButtonGroup>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={7}
              className="h-20 text-center font-semibold text-muted-foreground"
            >
              No user found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
