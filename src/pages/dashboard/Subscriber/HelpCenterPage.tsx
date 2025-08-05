'use client';

import AddHelpDialog from '@/components/ui/AddHelpDialog';
import { useCreateHelpMutation, useGetHelpsQuery } from '@/store/api/helpCenterApi';
import type { iHelp } from '@/types/helpCenterTypes';
import { useState } from 'react';

const STATUS_BADGE_STYLES: Record<iHelp['status'], string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  resolved: 'bg-green-100 text-green-800',
  closed: 'bg-gray-200 text-gray-800',
  open: 'bg-blue-100 text-blue-800',
  inprogress: 'bg-purple-100 text-purple-800',
};


const HelpCenterPage = () => {
    const { data: helps = [], isLoading, isError } = useGetHelpsQuery();
   
    const [createHelpTicket] = useCreateHelpMutation();

     const [dialogOpen, setDialogOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const formatDate = (input: string | Date) => {
    const date = typeof input === "string" ? new Date(input) : input;

    const day = date.getDate();
    const month = date.toLocaleString("en-US", { month: "long" });
    const year = date.getFullYear();

    const getOrdinalSuffix = (n: number) => {
        if (n > 3 && n < 21) return "th";
        switch (n % 10) {
        case 1: return "st";
        case 2: return "nd";
        case 3: return "rd";
        default: return "th";
        }
    };

    return `${day}${getOrdinalSuffix(day)} ${month} ${year}`;
    };

      const handleSubmit = async (data: { subject: string; message: string }) => {
        setSubmitting(true);

        try {
        await createHelpTicket(data).unwrap();
        console.log('Submitted data:', data);
        setDialogOpen(false);
        } catch (error) {
        console.error('Error submitting help ticket:', error);
        } finally {
        setSubmitting(false);
        }
    };

    return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Help
        </h1>
        <p className="text-sm text-muted-foreground">AI Helps</p>
      </div>

      {/* Add Help Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-md transition cursor-pointer"
        >
          Add New
        </button>
      </div>

      {/* Help Tickets Table */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700 text-left text-muted-foreground">
            <tr>
              <th className="px-6 py-3">Sr No.</th>
              <th className="px-6 py-3">Ticket ID</th>
              <th className="px-6 py-3">Subject</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Date Submitted</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="text-center py-6">
                  Loading...
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-red-500">
                  Failed to load help data.
                </td>
              </tr>
            ) : helps.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-500">
                  No help tickets found.
                </td>
              </tr>
            ) : (
              helps.map((help, index) => (
                <tr key={help.id}>
                  <td className="px-6 py-4 font-medium">{index + 1}</td>
                  <td className="px-6 py-4">{help.id}</td>
                  <td className="px-6 py-4">{help.subject}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGE_STYLES[help.status]}`}
                    >
                      {help.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                     {formatDate(help.createdAt)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-sm text-brand-600 hover:underline mr-3">View</button>
                    {/* <button className="text-sm text-error-600 hover:underline">Delete</button> */}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Help Dialog */}
      <AddHelpDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    </div>
  );
};

export default HelpCenterPage;