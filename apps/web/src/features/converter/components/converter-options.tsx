'use client';

import { useId } from 'react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Converter } from '../hooks/use-converter';
import styles from './converter-options.module.css';

const OptionsRow = ({ children }: { children: React.ReactNode }) => (
  <div className={styles.div1}>{children}</div>
);

const NumberOption = ({
  id,
  label,
  min,
  max,
  value,
  onChange,
}: {
  id: string;
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
}) => (
  <div className={styles.div2}>
    <Label htmlFor={id}>{label}</Label>
    <Input
      id={id}
      type="number"
      min={min}
      max={max}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  </div>
);

export const GeneratorOptions = ({
  converter,
  withLength,
}: {
  converter: Converter;
  withLength: boolean;
}) => {
  const fieldId = useId();

  return (
    <OptionsRow>
      <NumberOption
        id={`${fieldId}-count`}
        label="Count"
        min={1}
        max={50}
        value={converter.options.count}
        onChange={(count) => converter.updateOptions({ count })}
      />
      {withLength && (
        <NumberOption
          id={`${fieldId}-length`}
          label="Length"
          min={8}
          max={128}
          value={converter.options.length}
          onChange={(length) => converter.updateOptions({ length })}
        />
      )}
    </OptionsRow>
  );
};
