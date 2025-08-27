import { Dialog, DialogTitle, DialogContent, CircularProgress, } from '@mui/material';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type FC } from 'react';

import type { LeadData } from '@/store/api/aiApis';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (dataList: LeadData[][], type: string) => void;
  isEdit: boolean;
  initialType?: 'Person Profile' | 'Business Profile';
}

const mannualSchema = z.object({
  company_name: z
    .string()
    .trim()
    .min(1, 'Name is required'), // This will fail on empty or space-only inputmpany Name is required'),
  link: z
    .string()
    .nonempty('Link is required')
    .url('Enter a valid URL'),
  type: z.enum(['Person Profile', 'Business Profile']),
});
type FormValues = z.infer<typeof mannualSchema>;

export const MannualEntryModal: FC<ModalProps> = ({ onClose, onSubmit, open, isEdit, initialType }) => {
   const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(mannualSchema),
    defaultValues: {
      type: isEdit && initialType ? initialType : 'Person Profile',
    },
  });

  const [companyList, setCompanyList] = useState<FormValues[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null); // Step 1: error state


  const handleAdd = (data: FormValues) => {
    setSubmitError(null);

    // Trim input values
    const newCompanyName = data.company_name.trim().toLowerCase();
    const newLink = data.link.trim().toLowerCase();

    // Check for duplicate
    const isDuplicate = companyList.some(
      (company) =>
        company.company_name.trim().toLowerCase() === newCompanyName &&
        company.link.trim().toLowerCase() === newLink
    );

    if (isDuplicate) {
      setSubmitError('This Name and Link already exists.');
      return;
    }

    // Add to list
    setCompanyList((prev) => [...prev, data]);
    reset(); // clear form
  };


  const handleDelete = (index: number) => {
    setCompanyList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFinalSubmit = async () => {
    // if (companyList.length === 0) return;
    if (companyList.length === 0) {
      setSubmitError('Please add at least one name before saving.'); // Step 2: show error
      return;
    }
    setSubmitError(null); // clear previous error if any
    // onSubmit(companyList);
    // setCompanyList([]);

    const leadDataList: LeadData[][] = companyList.map(({ company_name, link }) => [
      { key: 'companyName', value: company_name, label: 'Name' },
      { key: 'link', value: link, label: 'Link' },
    ]);

    const profileType = companyList[0].type;
    setLoading(true)
    try {
      await onSubmit(leadDataList, profileType) // make sure onSubmit returns a Promise
      setCompanyList([])
    } finally {
      setLoading(false)
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: '700px',
          borderRadius: '10px',
        },
      }}
    >
      <DialogTitle>Manual Entry</DialogTitle>
      <DialogContent>
        <form onSubmit={handleSubmit(handleAdd)}>
          {/* Profile Type Radio Buttons */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
              Select Profile Type
            </label>
            <div className="flex space-x-6">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  value="Person Profile"
                  {...register('type')}
                  className="text-blue-600"
                  disabled={isEdit}
                />
                <span className="text-sm text-gray-700 dark:text-white">Person Profile</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  value="Business Profile"
                  {...register('type')}
                  className="text-blue-600"
                  disabled={isEdit}
                />
                <span className="text-sm text-gray-700 dark:text-white">Business Profile</span>
              </label>
            </div>
          </div>

          <div className="flex flex-col items-end sm:items-start sm:flex-row flex-wrap gap-4 mb-4">
            <div className="w-full flex-1">
              <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Name</label>
              <input
                {...register('company_name')}
                type="text"
                placeholder="Name"
                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 
      
                                      appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
              {errors.company_name && (<p className="text-red-500 text-sm mt-1"> {errors.company_name.message} </p>)}
            </div>
            <div className="w-full flex-1">
              <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Linkdin URL</label>
              <input
                {...register('link')}
                type="text"
                placeholder="Linkdin Url"
                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 
      
                                      appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
              {errors.link && (<p className="text-red-500 text-sm mt-1"> {errors.link.message} </p>)}
            </div>
            <button
              type="submit"
              className="w-auto sm:min-w-25 py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none mt-0 sm:mt-5.75">Add</button>
          </div>
        </form>

        {/* Preview List */}
        {companyList.map((company, index) => (
          <div className="mb-4 relative" key={index}>
            <input
              type="text"
              value={`${company.company_name} - ${company.link}`}
              disabled
              placeholder="Dummy Company Name 4"
              className="w-full h-11 px-4 py-2 pr-11 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 
        
                                appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
            <button
              onClick={() => handleDelete(index)}
              className="absolute top-1 right-1 inline-flex justify-center items-center p-0 w-9 h-9 rounded-full cursor-pointer hover:bg-[var(--error-100)] transition duration-300">
              <img src="/images/icons/delete-icon-2.svg" alt="" className="w-5 h-auto" />
            </button>
          </div>
        ))}
        {submitError && (
          <p className="text-red-500 text-center text-sm mb-2">{submitError}</p>
        )}
        <div className="flex justify-center mt-8">
          {/* <button
            type="submit"
            className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
            onClick={() => {
              // previewLeadsDialogOpen(true);
              // manualEntryDialogClose();
              handleFinalSubmit()
            }}
          >Save</button> */}
          <button
            type="submit"
            className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none flex items-center justify-center gap-2"
            onClick={handleFinalSubmit}
            disabled={loading}
          >
            {loading && <CircularProgress size={20} color="inherit" />}
            Save
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}