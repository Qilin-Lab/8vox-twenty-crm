import { useApplyObjectFilterDropdownFilterValue } from '@/object-record/object-filter-dropdown/hooks/useApplyObjectFilterDropdownFilterValue';
import { useGetDateRangeFilterDisplayValue } from '@/object-record/object-filter-dropdown/hooks/useGetDateRangeFilterDisplayValue';
import { filterValueFieldMetadataItemUsedInDropdownComponentSelector } from '@/object-record/object-filter-dropdown/states/filterValueFieldMetadataItemUsedInDropdownComponentSelector';
import { objectFilterDropdownCurrentRecordFilterComponentState } from '@/object-record/object-filter-dropdown/states/objectFilterDropdownCurrentRecordFilterComponentState';
import { getDateRangeFilterValueFromDateFilterValue } from '@/object-record/object-filter-dropdown/utils/getDateRangeFilterValueFromDateFilterValue';
import { DateRangePicker } from '@/ui/input/components/internal/date/components/DateRangePicker';
import { useUserTimezone } from '@/ui/input/components/internal/date/hooks/useUserTimezone';
import { useAtomComponentSelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentSelectorValue';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { styled } from '@linaria/react';
import { type ChangeEvent } from 'react';
import {
  type DateRangeFilterValue,
  dateRangeFilterValueSchema,
  getFilterTypeFromFieldType,
  isDefined,
} from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

// 8vox: date-time fields get optional "From / To" times so "Is between" can cover part of a day.
type DateRangeTimes = { startTime?: string; endTime?: string };

const StyledTimeRow = styled.label`
  align-items: center;
  border-top: 1px solid ${themeCssVariables.border.color.light};
  display: flex;
  gap: ${themeCssVariables.spacing[2]};
  justify-content: space-between;
  padding: ${themeCssVariables.spacing[2]};
`;

const StyledTimeLabel = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
  font-size: ${themeCssVariables.font.size.sm};
`;

const StyledTimeInput = styled.input`
  background: transparent;
  border: 1px solid ${themeCssVariables.border.color.medium};
  border-radius: ${themeCssVariables.border.radius.sm};
  color: ${themeCssVariables.font.color.primary};
  font-family: inherit;
  font-size: ${themeCssVariables.font.size.sm};
  padding: ${themeCssVariables.spacing[1]};
`;

export const ObjectFilterDropdownDateRangeInput = () => {
  const { userTimezone } = useUserTimezone();

  const objectFilterDropdownCurrentRecordFilter = useAtomComponentStateValue(
    objectFilterDropdownCurrentRecordFilterComponentState,
  );

  const filterValueFieldMetadataItem = useAtomComponentSelectorValue(
    filterValueFieldMetadataItemUsedInDropdownComponentSelector,
  );

  const isDateTimeField =
    isDefined(filterValueFieldMetadataItem) &&
    getFilterTypeFromFieldType(filterValueFieldMetadataItem.type) ===
      'DATE_TIME';

  const { applyObjectFilterDropdownFilterValue } =
    useApplyObjectFilterDropdownFilterValue();

  const { getDateRangeFilterDisplayValue } =
    useGetDateRangeFilterDisplayValue();

  const dateRange = getDateRangeFilterValueFromDateFilterValue({
    value: objectFilterDropdownCurrentRecordFilter?.value,
    timeZone: userTimezone,
  });

  const parsedRange = dateRangeFilterValueSchema.safeParse(
    objectFilterDropdownCurrentRecordFilter?.value ?? '',
  );

  const times: DateRangeTimes =
    isDateTimeField && parsedRange.success
      ? {
          startTime: parsedRange.data.startTime,
          endTime: parsedRange.data.endTime,
        }
      : {};

  const applyRange = (
    range: DateRangeFilterValue,
    rangeTimes: DateRangeTimes,
  ) => {
    const newFilterValue = JSON.stringify({
      start: range.start,
      end: range.end,
      ...(isDateTimeField && rangeTimes.startTime
        ? { startTime: rangeTimes.startTime }
        : {}),
      ...(isDateTimeField && rangeTimes.endTime
        ? { endTime: rangeTimes.endTime }
        : {}),
    });

    if (!dateRangeFilterValueSchema.safeParse(newFilterValue).success) {
      return;
    }

    applyObjectFilterDropdownFilterValue(
      newFilterValue,
      getDateRangeFilterDisplayValue(newFilterValue),
    );
  };

  const handleDateRangeChange = (newDateRange: DateRangeFilterValue) => {
    applyRange(newDateRange, times);
  };

  const handleTimeChange =
    (bound: keyof DateRangeTimes) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      applyRange(dateRange, {
        ...times,
        [bound]: event.target.value || undefined,
      });
    };

  return (
    <>
      <DateRangePicker
        instanceId="object-filter-dropdown-date-range-input"
        dateRange={dateRange}
        onChange={handleDateRangeChange}
      />
      {isDateTimeField && (
        <>
          <StyledTimeRow>
            <StyledTimeLabel>From time</StyledTimeLabel>
            <StyledTimeInput
              type="time"
              value={times.startTime ?? ''}
              onChange={handleTimeChange('startTime')}
            />
          </StyledTimeRow>
          <StyledTimeRow>
            <StyledTimeLabel>To time</StyledTimeLabel>
            <StyledTimeInput
              type="time"
              value={times.endTime ?? ''}
              onChange={handleTimeChange('endTime')}
            />
          </StyledTimeRow>
        </>
      )}
    </>
  );
};
