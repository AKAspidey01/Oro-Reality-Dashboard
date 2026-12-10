import { cn } from '@/utils/cn';

export interface Choice<TValue extends string> {
  value: TValue;
  label: string;
  description: string;
}

interface ChoiceCardsProps<TValue extends string> {
  name: string;
  legend: string;
  choices: readonly Choice<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
}

/** Radio group presented as cards, for choices that need a short explanation. */
export const ChoiceCards = <TValue extends string>({
  name,
  legend,
  choices,
  value,
  onChange,
}: ChoiceCardsProps<TValue>) => (
  <fieldset>
    <legend className="mb-1.5 text-sm font-semibold text-ink">{legend}</legend>
    <div className="grid gap-3 sm:grid-cols-2">
      {choices.map((choice) => {
        const checked = choice.value === value;
        return (
          <label
            key={choice.value}
            className={cn(
              'flex cursor-pointer gap-3 rounded-lg p-4 transition-[box-shadow,background-color] duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
              checked
                ? 'bg-accent-soft/60 shadow-[inset_0_0_0_1.5px_var(--accent)]'
                : 'bg-surface-muted shadow-[inset_0_0_0_1px_var(--line)] hover:shadow-[inset_0_0_0_1px_var(--line-strong)]',
            )}
          >
            <input
              type="radio"
              name={name}
              value={choice.value}
              checked={checked}
              onChange={() => {
                onChange(choice.value);
              }}
              className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]"
            />
            <span>
              <span className="block text-base font-semibold text-ink">{choice.label}</span>
              <span className="mt-0.5 block text-sm text-ink-muted">{choice.description}</span>
            </span>
          </label>
        );
      })}
    </div>
  </fieldset>
);
