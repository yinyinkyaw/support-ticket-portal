'use client';

import type { ComponentProps } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import { type Priority } from '@/app/components/priority-status-badge';
import { cn } from '@workspace/ui/lib/utils';
import { Loader2 } from 'lucide-react';

const NULL_SELECT_VALUE = '__null__';

const PRIORITY_OPTIONS: Array<{ value: Priority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
];

type PrioritySelectProps = Omit<
  ComponentProps<typeof Select>,
  'children' | 'defaultValue' | 'onValueChange' | 'value'
> & {
  defaultValue?: string | null;
  id?: ComponentProps<typeof SelectTrigger>['id'];
  className?: string;
  nullOptionLabel?: string;
  onValueChange?: (value: string | null) => void;
  showNullOption?: boolean;
  value?: string | null;
  showPending?: boolean;
};

export function PrioritySelect({
  id,
  className,
  nullOptionLabel = 'All Priorities',
  onValueChange,
  showNullOption = true,
  value,
  defaultValue,
  showPending = true,
  ...other
}: PrioritySelectProps) {
  const selectedValue =
    showNullOption && (value === null || value === undefined || value === '') ? NULL_SELECT_VALUE : value;
  const selectedDefaultValue =
    showNullOption && (defaultValue === null || defaultValue === undefined || defaultValue === '')
      ? NULL_SELECT_VALUE
      : defaultValue;
  const selectedLabel =
    selectedValue === NULL_SELECT_VALUE
      ? nullOptionLabel
      : PRIORITY_OPTIONS.find((priorityOption) => priorityOption.value === selectedValue)?.label;

  return (
    <Select
      {...other}
      value={selectedValue}
      defaultValue={selectedDefaultValue}
      onValueChange={(nextValue) => onValueChange?.(nextValue === NULL_SELECT_VALUE ? null : String(nextValue))}
    >
      <SelectTrigger id={id} className={cn('min-w-[9rem]', className)}>
        <SelectValue className='capitalize' placeholder='Select Priority'>
          {showPending && other.disabled ? <Loader2 className='animate-spin' /> : null}
          {selectedLabel}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {showNullOption && <SelectItem value={NULL_SELECT_VALUE}>{nullOptionLabel}</SelectItem>}
        {PRIORITY_OPTIONS.map((priorityOption) => (
          <SelectItem key={priorityOption.value} value={priorityOption.value} className='capitalize'>
            {priorityOption.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
