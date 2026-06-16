import { TableRow, TableCell } from '@workspace/ui/components/table';
import { CircleAlertIcon } from 'lucide-react';

export function EmptyTableRow({ columnCount }: { columnCount: number }) {
  return (
    <TableRow>
      <TableCell colSpan={columnCount}>
        <label className='flex items-center gap-1 justify-center h-24'>
          <CircleAlertIcon className='size-4' />
          No Records Found.
        </label>
      </TableCell>
    </TableRow>
  );
}
