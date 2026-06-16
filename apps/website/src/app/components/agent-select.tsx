'use client';

import type { ListAgentsData } from '@/app/actions/agent';
import { type ComponentProps } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';

const NULL_SELECT_VALUE = '__null__';

type AgentSelectProps = Omit<ComponentProps<typeof Select>, 'children' | 'defaultValue' | 'onValueChange' | 'value'> & {
  agents: ListAgentsData | undefined;
  defaultValue?: string | null;
  id?: ComponentProps<typeof SelectTrigger>['id'];
  nullOptionLabel?: string;
  onValueChange?: (value: string | null) => void;
  showNullOption?: boolean;
  value?: string | null;
};

export function AgentSelect({
  agents,
  id,
  nullOptionLabel = 'Unassigned',
  onValueChange,
  showNullOption = true,
  value,
  defaultValue,
  ...selectProps
}: AgentSelectProps) {
  const selectedValue = showNullOption && (value === null || value === undefined || value === '') ? NULL_SELECT_VALUE : value;
  const selectedDefaultValue =
    showNullOption && (defaultValue === null || defaultValue === undefined || defaultValue === '')
      ? NULL_SELECT_VALUE
      : defaultValue;
  const selectedAgent = agents?.find(
    (agentOption) => String(agentOption.id) === String(selectedValue ?? selectedDefaultValue ?? '')
  );
  const selectedLabel = selectedValue === NULL_SELECT_VALUE ? nullOptionLabel : selectedAgent?.name;

  return (
    <Select
      {...selectProps}
      value={selectedValue}
      defaultValue={selectedDefaultValue}
      onValueChange={(nextValue) => onValueChange?.(nextValue === NULL_SELECT_VALUE ? null : String(nextValue))}
    >
      <SelectTrigger id={id} className='w-full'>
        <SelectValue className='capitalize' placeholder='Select assignee'>
          {selectedLabel}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {showNullOption && <SelectItem value={NULL_SELECT_VALUE}>{nullOptionLabel}</SelectItem>}
        {agents?.map((agentOption) => (
          <SelectItem key={agentOption.id} value={String(agentOption.id)}>
            {agentOption.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
