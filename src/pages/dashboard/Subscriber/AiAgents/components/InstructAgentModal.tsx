import { Dialog, DialogTitle, DialogContent } from '@mui/material';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';

interface ModalResponse {
  prompt?: string;
  l1Checked: boolean;
  l2Checked: boolean;
  l3Checked: boolean;
  l1Value?: string;
  l2Value?: string;
  l3Value?: string;
}
interface ModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (resp: ModalResponse) => void;
}

const pasteSchema = z
  .object({
    prompt: z.string(),
    l1Checked: z.boolean(),
    l2Checked: z.boolean(),
    l3Checked: z.boolean(),
    l1Value: z.string().optional(),
    l2Value: z.string().optional(),
    l3Value: z.string().optional(),
  })
  .refine((data) => !data.l1Checked || !!data.l1Value?.trim(), {
    message: 'L1 value is required',
    path: ['l1Value'],
  })
  .refine((data) => !data.l2Checked || !!data.l2Value?.trim(), {
    message: 'L2 value is required',
    path: ['l2Value'],
  })
  .refine((data) => !data.l3Checked || !!data.l3Value?.trim(), {
    message: 'L3 value is required',
    path: ['l3Value'],
  });

type FormValues = z.infer<typeof pasteSchema>;


export const InstructAgentModal: React.FC<ModalProps> = ({ onClose, onSubmit, open }) => {
  const [submitting, setSubmitting] = useState(false);
  const promptRef = useRef<HTMLDivElement>(null);


  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(pasteSchema),
    defaultValues: {
      prompt: '',
      l1Checked: false,
      l2Checked: false,
      l3Checked: false,
      l1Value: '',
      l2Value: '',
      l3Value: '',
    },
  });

  const l1Checked = watch('l1Checked');
  const l2Checked = watch('l2Checked');
  const l3Checked = watch('l3Checked');

  const onFormSubmit = handleSubmit(async (data) => {
    setSubmitting(true);
    try {
      
     console.log('Full HTML:', promptRef.current?.innerHTML);
      console.log('Form submitted with:', data);
      const response: ModalResponse = {
        prompt: promptRef.current?.innerHTML,
        l1Checked: data.l1Checked,
        l2Checked: data.l2Checked,
        l3Checked: data.l3Checked,
        l1Value: data.l1Value,
        l2Value: data.l2Value,
        l3Value: data.l3Value,

      }
      onSubmit(response); // Replace with real logic
    } catch (err) {
      console.error('Submission error', err);
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <Dialog open={open} onClose={onClose} className="instruct-your-ai-agent-modal">
      <DialogTitle>Instruct your AI Agent</DialogTitle>
      <DialogContent>
        <form onSubmit={onFormSubmit} noValidate className="w-full">
          <div className="mb-6">
            <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
              Prompt
            </label>
            <div
               ref={promptRef}
              className="w-full h-[334px] px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white
                dark:bg-neutral-700 text-gray-500 dark:text-white focus:outline-none focus:ring-2
                focus:ring-blue-500 resize-none text-sm !leading-[37px] overflow-x-hidden overflow-y-auto"
            >
            <div>You are an AI customer support assistant.</div>
            <div>Given the user's message and the knowledge base, write a clear and friendly response that:</div>
            <div>1. Addresses the question directly using relevant info.</div>
            <div>2. Avoids hallucinations or assumptions.</div>
            <div>--- Incoming Message ---</div>
            <div><span contentEditable={true}>{'{{Customer Message}}'}</span></div>
            <div>--- Matched Knowledge Snippets ---</div>
            <div><span contentEditable={true}>{'{{Top 3 KB Results}}'}</span></div>
            <div>--- Response Format ---</div>
            <div>
              Hi <span contentEditable={true}>{'{{Customer Name}}'}</span>,
            </div>
            <div>Thanks for reaching out! [Contextual answer here.]</div>
            <div>Let me know if you have any more questions!</div>
            </div>
          </div>


          {/* L1 */}
          <div className="mb-6">
            <label className="inline-flex items-center cursor-pointer mb-2 gap-x-3">
              <span className="text-sm text-gray-700 dark:text-white font-medium">L1</span>
              <input type="checkbox" {...register('l1Checked')} className="sr-only peer" />
              <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600" />
            </label>
            {l1Checked && (
              <>
                <input
                  type="text"
                  {...register('l1Value')}
                  placeholder="Type..."
                  className="rounded-lg w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.l1Value && (
                  <p className="text-sm text-red-500 mt-1">{errors.l1Value.message}</p>
                )}
              </>
            )}
          </div>

          {/* L2 */}
          <div className="mb-6">
            <label className="inline-flex items-center cursor-pointer mb-2 gap-x-3">
              <span className="text-sm text-gray-700 dark:text-white font-medium">L2</span>
              <input type="checkbox" {...register('l2Checked')} className="sr-only peer" />
              <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600" />
            </label>
            {l2Checked && (
              <>
                <input
                  type="text"
                  {...register('l2Value')}
                  placeholder="Type..."
                  className="rounded-lg w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.l2Value && (
                  <p className="text-sm text-red-500 mt-1">{errors.l2Value.message}</p>
                )}
              </>
            )}
          </div>

          {/* L3 */}
          <div className="mb-6">
            <label className="inline-flex items-center cursor-pointer mb-2 gap-x-3">
              <span className="text-sm text-gray-700 dark:text-white font-medium">L3</span>
              <input type="checkbox" {...register('l3Checked')} className="sr-only peer" />
              <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600" />
            </label>
            {l3Checked && (
              <>
                <input
                  type="text"
                  {...register('l3Value')}
                  placeholder="Type..."
                  className="rounded-lg w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.l3Value && (
                  <p className="text-sm text-red-500 mt-1">{errors.l3Value.message}</p>
                )}
              </>
            )}
          </div>

          <div className="flex justify-center pb-6">
            <button
              type="submit"
              disabled={submitting}
              className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white rounded-[8px] font-medium transition cursor-pointer outline-none"
            >
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
