// Components
import { NumberStepper } from "@/ui/NumberStepper";

type YearPickerProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  decrementLabel: string;
  incrementLabel: string;
  testID?: string;
};

export const YearPicker = ({
  label,
  value,
  onChange,
  min,
  max,
  decrementLabel,
  incrementLabel,
  testID,
}: YearPickerProps) => (
  <NumberStepper
    label={label}
    value={value}
    onChange={onChange}
    min={min}
    max={max}
    step={1}
    decimals={0}
    decrementLabel={decrementLabel}
    incrementLabel={incrementLabel}
    testID={testID}
  />
);
