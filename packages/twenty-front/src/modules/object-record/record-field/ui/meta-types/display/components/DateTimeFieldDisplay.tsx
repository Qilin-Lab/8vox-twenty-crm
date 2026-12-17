import { useDateTimeFieldDisplay } from '@/object-record/record-field/ui/meta-types/hooks/useDateTimeFieldDisplay';
import {
  FieldDateDisplayFormat,
  type FieldDateMetadataSettings,
} from '@/object-record/record-field/ui/types/FieldMetadata';
import { DateTimeDisplay } from '@/ui/field/display/components/DateTimeDisplay';

// 8vox: system timestamps are locked to "Relative" in settings, so always show their exact date and time.
const EXACT_TIME_SYSTEM_FIELD_NAMES = ['createdAt', 'updatedAt'];

export const DateTimeFieldDisplay = () => {
  const { fieldValue, fieldDefinition } = useDateTimeFieldDisplay();

  const dateFieldSettings: FieldDateMetadataSettings | undefined =
    EXACT_TIME_SYSTEM_FIELD_NAMES.includes(fieldDefinition.metadata.fieldName)
      ? { displayFormat: FieldDateDisplayFormat.USER_SETTINGS }
      : fieldDefinition.metadata?.settings;

  return (
    <DateTimeDisplay value={fieldValue} dateFieldSettings={dateFieldSettings} />
  );
};
