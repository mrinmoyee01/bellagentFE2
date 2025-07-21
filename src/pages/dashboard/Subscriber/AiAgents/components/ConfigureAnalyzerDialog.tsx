
import { Dialog, DialogContent } from '@mui/material';
import { useForm, } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useGetIndustriesQuery } from '@/store/api/masterDataApi';
// import { useGetIndustryQuestionsByIndustryIdQuery } from '@/store/api/industryQuestionApi';

const configureSchema = z.object({
    industry: z.string().min(1, 'Please select an industry'),
    questions: z.string().min(1, 'At least one question is required'),
    prompt: z.string().min(1, 'At least one question is required'),
    icp: z.string().min(1, 'ICP is required'),
    trainPositive: z.string().min(1, 'Positive example is required'),
    trainNegative: z.string().min(1, 'Negative example is required'),
});
type ConfigureForm = z.infer<typeof configureSchema>;


export interface ConfigureAnalyzerDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: ConfigureForm) => void;
    defaultValues?: Partial<ConfigureForm>;
}

export const ConfigureAnalyzerDialog: React.FC<ConfigureAnalyzerDialogProps> = ({
    open,
    onClose,
}) => {
    const { data: industries = [], isLoading: loadingIndustries } = useGetIndustriesQuery();

    console.log(industries, 'industries', loadingIndustries )

    // const selectedIndustryId = watch('industry');
    // const { data: industryQuestions = [] } = useGetIndustryQuestionsByIndustryIdQuery(
    //     selectedIndustryId ?? '',
    //     { skip: !selectedIndustryId }
    // );



    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '1344px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogContent>
                <div className="flex flex-col lg:flex-row justify-between items-start mb-4">
                    <button className="inline-flex items-center py-2 px-3 min-h-11 bg-brand-600 hover:bg-brand-400 text-sm text-white font-semibold rounded-[8px] transition cursor-pointer" > Instruct your agent </button>

                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 my-4 lg:hidden"></div>
                    <div className="inline-flex flex-wrap gap-4 justify-end w-full lg:w-auto">
                        <div className="inline-flex flex-col">
                           
                        </div>
                    </div>
                </div>

                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 my-4 hidden lg:block"></div>

                <form >



                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="py-2 px-6 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer"
                        >
                            Save
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};
