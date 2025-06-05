type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
};

const CustomInput = (props: Props) => {
  const { label, name, type = "text", placeholder = '', ...restProps } = props;
  return (
    <>
      <label htmlFor={name} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block"> {label} </label>
      <input
        id={name}
        type={type}
        placeholder={placeholder || label}
        name={name}
        className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white"
        {...restProps}
      />
      {/* <p className="text-red-500 text-sm">{'error'}</p> */}
    </>
  );
}

export default CustomInput;