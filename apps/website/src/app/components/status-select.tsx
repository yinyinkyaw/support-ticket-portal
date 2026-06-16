'use client';

import type { ComponentProps } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import { type Status } from '@/app/components/status-badge';
import { cn } from '@workspace/ui/lib/utils';

const NULL_SELECT_VALUE = '__null__';

const STATUS_OPTIONS: Array<{ value: Status; label: string }> = [
  { value: 'open', label: 'Open' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

type StatusSelectProps = Omit<ComponentProps<typeof Select>, 'children' | 'defaultValue' | 'onValueChange' | 'value'> & {
  defaultValue?: string | null;
  id?: ComponentProps<typeof SelectTrigger>['id'];
  className?: string;
  nullOptionLabel?: string;
  onValueChange?: (value: string | null) => void;
  showNullOption?: boolean;
  value?: string | null;
};

export function StatusSelect({
  id,
  className,
  nullOptionLabel = 'All Statuses',
  onValueChange,
  showNullOption = true,
  value,
  defaultValue,
  ...other
}: StatusSelectProps) {
  const selectedValue = showNullOption && (value === null || value === undefined || value === '') ? NULL_SELECT_VALUE : value;
  const selectedDefaultValue =
    showNullOption && (defaultValue === null || defaultValue === undefined || defaultValue === '')
      ? NULL_SELECT_VALUE
      : defaultValue;
  const selectedLabel =
    selectedValue === NULL_SELECT_VALUE
      ? nullOptionLabel
      : STATUS_OPTIONS.find((statusOption) => statusOption.value === selectedValue)?.label;

  return (
    <Select
      {...other}
      value={selectedValue}
      defaultValue={selectedDefaultValue}
      onValueChange={(nextValue) => onValueChange?.(nextValue === NULL_SELECT_VALUE ? null : String(nextValue))}
    >
      <SelectTrigger id={id} className={cn('min-w-[8rem]', className)}>
        <SelectValue placeholder='Select Status' className='capitalize'>
          {selectedLabel}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {showNullOption && <SelectItem value={NULL_SELECT_VALUE}>{nullOptionLabel}</SelectItem>}
        {STATUS_OPTIONS.map((statusOption) => (
          <SelectItem key={statusOption.value} value={statusOption.value}>
            {statusOption.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
