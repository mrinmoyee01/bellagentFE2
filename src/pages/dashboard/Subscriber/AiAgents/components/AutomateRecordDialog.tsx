import React from 'react';
import { Dialog, DialogTitle, DialogContent, Button, Typography } from '@mui/material';

export interface AutomateRecordDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  lead?: {
    name?: string;
    sourceChannel?: string;
    qualificationScore?: number;
    identifier?: string;
    summary?: string;
  };
}

export const AutomateRecordDialog: React.FC<AutomateRecordDialogProps> = ({
  open,
  onClose,
  onSubmit,
  lead = {},
}) => {
  const {
    name = 'John Doe',
    sourceChannel = 'WhatsApp',
    qualificationScore = 30,
    identifier = '+1 888 222 9999',
    summary = "It was popularised in the 1960s …",
  } = lead;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: '100%', maxWidth: '784px', borderRadius: '10px' } }}
    >
      <DialogTitle>CRM record leads will have Data Fields</DialogTitle>
      <DialogContent>
        <div className="border-t border-b border-solid border-gray-300 py-8 mb-5">
          <div className="flex flex-wrap -mx-3">
            <div className="flex flex-wrap p-3 w-1/3">
              <Typography
                component="span"
                className="text-gray-700 dark:text-gray-200 text-sm font-semibold py-1.5 pr-2"
              >
                Name (if available)
              </Typography>
              <Typography component="span" className="text-gray-700 dark:text-gray-300 text-md py-1.5">
                {name}
              </Typography>
            </div>
            <div className="flex flex-wrap p-3 w-2/3">
              <Typography
                component="span"
                className="text-gray-700 dark:text-gray-200 text-sm font-semibold py-1.5 pr-2"
              >
                Source channel
              </Typography>
              <Typography component="span" className="text-gray-700 dark:text-gray-300 text-md py-1.5">
                {sourceChannel}
              </Typography>
            </div>
            <div className="flex flex-wrap p-3 w-1/3">
              <Typography
                component="span"
                className="text-gray-700 dark:text-gray-200 text-sm font-semibold py-1.5 pr-2"
              >
                Qualification score
              </Typography>
              <Typography component="span" className="text-gray-700 dark:text-gray-300 text-md py-1.5">
                {qualificationScore}
              </Typography>
            </div>
            <div className="flex flex-wrap p-3 w-2/3">
              <Typography
                component="span"
                className="text-gray-700 dark:text-gray-200 text-sm font-semibold py-1.5 pr-2"
              >
                Unique identifiers (email or phone)
              </Typography>
              <Typography component="span" className="text-gray-700 dark:text-gray-300 text-md py-1.5">
                {identifier}
              </Typography>
            </div>
            <div className="flex flex-wrap p-3 w-full">
              <Typography
                component="span"
                className="text-gray-700 dark:text-gray-200 text-sm font-semibold py-1.5 pr-2"
              >
                Summary of the lead's message
              </Typography>
              <Typography component="span" className="text-gray-700 dark:text-gray-300 text-md">
                {summary}
              </Typography>
            </div>
          </div>
        </div>
        <div className="flex justify-center">
          <button className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={onSubmit}>
            Submit
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
