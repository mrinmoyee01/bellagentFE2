import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  errMsg?: string;
};

const CustomTextArea = (props: Props) => {
  const {
    label,
    name,
    placeholder = '',
    errMsg,
    ...restProps
  } = props;

  return (
    <div className="mb-4">

      <label htmlFor={name} className="block text-sm text-gray-700 dark:text-white font-medium mb-2"> {label} </label>
      <textarea
        id={name}
        placeholder={placeholder || label}
        name={name}
        className={"w-full h-35 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"}
        {...restProps}
      ></textarea>
      {errMsg && (
        <p className="text-red-500 text-sm mt-1">
          {errMsg}
        </p>
      )}
    </div>
  );
};

export default CustomTextArea;
