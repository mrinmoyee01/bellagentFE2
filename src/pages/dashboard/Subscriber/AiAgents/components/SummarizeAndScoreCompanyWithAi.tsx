import { Dialog, DialogTitle, DialogContent, } from '@mui/material';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (prompt: string) => void;
    data: any[];
    dataType: string;
}

const enrichSchema = z.object({
    prompt: z
        .string()
        // .min(1, 'Prompt description is required')
        .max(5000, 'Prompt must be at most 5000 characters'),
});
type FormValues = z.infer<typeof enrichSchema>;

export const SummarizeAndScoreCompanyWithAi: React.FC<ModalProps> = ({ onClose, onSubmit, open, data, dataType }) => {
          
    const [submitting, setSubmitting] = useState(false);
    const { register, handleSubmit, reset, formState: { errors, isSubmitting }, } = useForm<FormValues>({
        resolver: zodResolver(enrichSchema),
        defaultValues: { prompt: '' },
    });

    useEffect(() => {
        if (!data?.length) return;
        const header = ''


        // 1) fixed header
//         const header = `You are a virtual B2B market analyst.

// For the company data below, please:
// • Summarize each company in 2–3 bullets (what they do, target market, unique aspect).
// • Highlight notable executives if mentioned.
// • Assign a priority score from 0 to 100 based on the following criteria:

// --- ICP Criteria ---
// Industry: SaaS, AI, FinTech
// Company Size: 50–500 employees
// Location: North America or Western Europe
// Leadership: Presence of CEO, CMO, or VP Marketing on LinkedIn
// --- Few Company Data as example ---

// `;

        // 2) one line per company
        const lines = ''
            // data.filter((_, i) => i < 5)
            // .map((row) => {
            //     const e = row.enrichedData || {};

            //     const size = e.staff_count_range?.from
            //         ? `${e.staff_count_range.from}-${e.staff_count_range.to ?? ''} employees`
            //         : `${e.staff_count ?? 'N/A'} employees`;

            //     const industry = (e.industries || []).join(', ') || 'N/A';

            //     // ✅ Replace execs with funding data
            //     let fundingInfo = "Funding: N/A";
            //     if (e?.funding?.last_round) {
            //         const amount = e.funding.last_round.raised?.amount
            //             ? `${e.funding.last_round.raised.amount} ${e.funding.last_round.raised.currency}`
            //             : 'N/A';
            //         const investors = Array.isArray(e.funding.last_round.lead_investors)
            //             ? e.funding.last_round.lead_investors.map((inv: any) => inv?.name?.text).filter(Boolean).join(', ')
            //             : 'N/A';
            //         fundingInfo = `Funding: Amount - ${amount}; Lead Investors - ${investors || 'N/A'}`;
            //     }

            //     return `• ${e.name || row.company_name}: ${size}; Industry: ${industry}; ${fundingInfo}`;
            // }).join('\n');

        reset({ prompt: header + lines });
    }, [data, reset]);

    const onFormSubmit = handleSubmit(async (data) => {
        setSubmitting(true);
        try {
            await onSubmit(data.prompt);
        } finally {
            setSubmitting(false);
        }
    });

    useEffect(() => {
         if (!data?.length) return;
         
    const businessPrompt = `You are a virtual B2B market analyst.

For the company data below, please:

Summarize the company in 2–3 bullets (what they do, target market, unique aspect).
Highlight notable executives if mentioned.
Assign a confidence score from 0 to 100 based on the following ICP criteria:

--- Ideal Customer Profile (ICP) Criteria (Editable) ---

Industry: SaaS, AI, FinTech
Company Size: 50–500 employees
Location: North America or Western Europe
Leadership: Presence of CEO, CMO, or VP Marketing on LinkedIn`;

    const personPrompt = `You are a virtual B2B market analyst reviewing public LinkedIn user profiles.

For the profile data below, please:

Summarize the individual in 2–3 bullets:
    • Current role and title
    • Employer and industry focus
    • Key responsibilities or areas of expertise (if available)

Highlight notable achievements or past companies if mentioned.

Assign a confidence score (0–100) based on alignment with the following Ideal Customer Profile (ICP) criteria:

--- Ideal Customer Profile (ICP) Criteria (Editable) ---

Industry: SaaS, AI, FinTech
Role: AI/ML Engineer
Location: North America or Western Europe
Employer: Amazon, Google, or Meta`;

    // Dynamically set prompt value when modal opens or dataType changes
   const prompt = dataType === 'Business Profile' ? businessPrompt : personPrompt;

        reset({ prompt }); // ✅ sets initial value to form and textarea
        }, [dataType, data, reset]);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '984px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogTitle>Let AI Summarize & Score Company</DialogTitle>
            <DialogContent>
                <form onSubmit={onFormSubmit} noValidate>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Prompt</label>
                        <textarea
                            {...register('prompt')}
                            placeholder="Enter your Prompt"
                            className="
                            w-full h-100 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none
                            
                            disabled:bg-gray-200 disabled:dark:bg-neutral-700 disabled:opacity-60 disabled:cursor-not-allowed disabled:text-gray-600 disabled:dark:text-gray-400"
                            disabled={submitting || isSubmitting}
                        >
                        </textarea>
                        {errors.prompt && (<p className="text-red-500 text-sm mt-1"> {errors.prompt.message} </p>)}
                    </div>


                    <div className="flex justify-center">
                        <button
                            type="submit"
                            disabled={submitting || isSubmitting}
                            className="inline-flex items-center justify-center w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        >
                            {(submitting || isSubmitting) && (
                                <div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            )}
                            {submitting || isSubmitting ? 'Saving…' : 'Save'}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}