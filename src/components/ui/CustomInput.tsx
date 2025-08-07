// src/components/CustomInput.tsx
import { useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  errMsg?: string;
  disabled?: boolean;
};

const CustomInput = (props: Props) => {
  const {
    label,
    name,
    type = 'text',
    placeholder = '',
    errMsg,
    disabled = false,
    ...restProps
  } = props;

  const isPassword = type === 'password';
  const [show, setShow] = useState(false);

  // if password field and "show" is true, render as text
  const inputType = isPassword && show ? 'text' : type;

  return (
    <div className="mb-4">
      <label
        htmlFor={name}
        className="block text-sm text-gray-700 dark:text-white font-medium mb-2"
      >
        {label}
      </label>

      {/* only this wrapper is relative */}
      <div className="relative">
        <input
          id={name}
          name={name}
          type={inputType}
          placeholder={placeholder || label}
          disabled={disabled}
          className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          {...restProps}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute inset-y-0 right-3 flex items-center outline-none cursor-pointer"
            aria-label={show ? 'Hide password' : 'Show password'}
            tabIndex={-1}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {errMsg && (
        <p className="text-red-500 text-sm mt-1">
          {errMsg}
        </p>
      )}
    </div>
  );
};

export default CustomInput;
