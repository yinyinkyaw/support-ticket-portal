'use client';

import { use, type ComponentProps } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import { ListOrganisationResponse } from '../actions/organisation';

const NULL_SELECT_VALUE = '__null__';

type OrganisationSelectProps = Omit<ComponentProps<typeof Select>, 'children' | 'defaultValue' | 'onValueChange' | 'value'> & {
  defaultValue?: string | null;
  nullOptionLabel?: string;
  onValueChange?: (value: string | null) => void;
  organisationPromise: Promise<ListOrganisationResponse>;
  showNullOption?: boolean;
  value?: string | null;
};

export function OrganisationSelect({
  organisationPromise,
  nullOptionLabel = 'All Organisations',
  onValueChange,
  showNullOption = true,
  value,
  defaultValue,
  ...selectProps
}: OrganisationSelectProps) {
  const organisations = use(organisationPromise);
  const selectedValue = showNullOption && (value === null || value === undefined || value === '') ? NULL_SELECT_VALUE : value;
  const selectedDefaultValue =
    showNullOption && (defaultValue === null || defaultValue === undefined || defaultValue === '')
      ? NULL_SELECT_VALUE
      : defaultValue;
  const selectedOrganisation = organisations.data?.data.find(
    (orgOption) => String(orgOption.id) === String(selectedValue ?? selectedDefaultValue ?? '')
  );
  const selectedLabel = selectedValue === NULL_SELECT_VALUE ? nullOptionLabel : selectedOrganisation?.name;

  return (
    <Select
      {...selectProps}
      value={selectedValue}
      defaultValue={selectedDefaultValue}
      onValueChange={(nextValue) => onValueChange?.(nextValue === NULL_SELECT_VALUE ? null : String(nextValue))}
    >
      <SelectTrigger className='min-w-[12rem]'>
        <SelectValue className='capitalize' placeholder='Select Organisation'>
          {selectedLabel}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {showNullOption && <SelectItem value={NULL_SELECT_VALUE}>{nullOptionLabel}</SelectItem>}
        {organisations.data?.data.map((orgOption) => (
          <SelectItem key={orgOption.id} value={String(orgOption.id)}>
            {orgOption.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
