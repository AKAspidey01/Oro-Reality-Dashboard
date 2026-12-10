import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';

import { IconButton } from '@/components/common/IconButton';

import { TextField } from './TextField';

interface PasswordFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'id' | 'type'> {
  label: string;
  hint?: string;
  error?: string;
  labelAside?: ReactNode;
}

/** Password input with a show/hide toggle. */
export const PasswordField = (props: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      spellCheck={false}
      autoCapitalize="off"
      endAdornment={
        <IconButton
          icon={visible ? EyeOff : Eye}
          label={visible ? 'Hide password' : 'Show password'}
          size="sm"
          aria-pressed={visible}
          onClick={() => {
            setVisible((current) => !current);
          }}
        />
      }
    />
  );
};
