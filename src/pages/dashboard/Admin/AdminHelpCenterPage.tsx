import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Menu,
  MenuItem,
} from '@mui/material';


import {  useGetHelpsQuery } from '@/store/api/helpCenterApi';
import type { iHelp } from '@/types/helpCenterTypes';

const STATUS_BADGE_STYLES: Record<iHelp['status'], string> = {
  resolved: 'bg-green-600 text-white px-3 py-1 rounded-full text-sm',
  open: 'bg-purple-600 text-white px-3 py-1 rounded-full text-sm',
  inprogress: 'bg-blue-400 text-white px-3 py-1 rounded-full text-sm',
};

const HelpCenterPage = () => {
  const { data: helps = [], isLoading, isError } = useGetHelpsQuery();
  // const [createHelpTicket] = useCreateHelpMutation();
  // const [dialogOpen, setDialogOpen] = useState(false);
  // const [submitting, setSubmitting] = useState(false);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedHelpId, setSelectedHelpId] = useState<string | null>(null);

  const menuOpen = Boolean(anchorEl);

  const handleMenuClick = (
    event: MouseEvent<HTMLButtonElement>,
    helpId: string
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedHelpId(helpId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedHelpId(null);
  };

  const formatDate = (input: string | Date) => {
    const date = typeof input === 'string' ? new Date(input) : input;
    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'long' });
    const year = date.getFullYear();

    const getOrdinalSuffix = (n: number) => {
      if (n > 3 && n < 21) return 'th';
      switch (n % 10) {
        case 1:
          return 'st';
        case 2:
          return 'nd';
        case 3:
          return 'rd';
        default:
          return 'th';
      }
    };

    return `${day}${getOrdinalSuffix(day)} ${month} ${year}`;
  };

  // const handleSubmit = async (data: { subject: string; message: string }) => {
  //   setSubmitting(true);
  //   try {
  //     await createHelpTicket(data).unwrap();
  //     setDialogOpen(false);
  //   } catch (error) {
  //     console.error('Error submitting help ticket:', error);
  //   } finally {
  //     setSubmitting(false);
  //   }
  // };

  return (
    <>
      <div className="flex items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[24px] leading-[32px] font-semibold pr-4">Help<small className="block w-full  font-normal text-[13px] leading-[17px] mt-1">AI Helps</small></h2>
        <div className="ml-auto">
          {/* <button className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
          type="button"
          onClick={() => setDialogOpen(true)}
          >Add New</button> */}
        </div>
      </div>

      <div className="wh-box mt-4">
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Sr No.</TableCell>
                <TableCell>Ticket ID</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date Submitted</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : isError ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    Failed to load help data.
                  </TableCell>
                </TableRow>
              ) : helps.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No help tickets found.
                  </TableCell>
                </TableRow>
              ) : (
                helps.map((help, index) => (
                  <TableRow key={help.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{help.id}</TableCell>
                    <TableCell>{help.subject}</TableCell>
                    <TableCell>
                      <span className={`font-semibold ${STATUS_BADGE_STYLES[help.status]}`}>
                    {help.status === 'inprogress'
                      ? 'In Progress'
                      : help.status.charAt(0).toUpperCase() + help.status.slice(1)}
                  </span>
                    </TableCell>
                    <TableCell>{formatDate(help.createdAt)}</TableCell>
                    <TableCell>
                      <button
                        className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                        onClick={(e) => handleMenuClick(e, help.id)}
                        aria-controls={menuOpen ? 'basic-menu' : undefined}
                        aria-haspopup="true"
                        aria-expanded={menuOpen ? 'true' : undefined}
                      >
                        <img
                          src="/images/icons/edit-dots-dark-icon.svg"
                          alt=""
                          className="w-5 dark:brightness-1 dark:invert"
                        />
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        {selectedHelpId && (
          <MenuItem
            component={Link}
            to={`/dashboard/admin/need-help/chat/${selectedHelpId}`}
            onClick={handleMenuClose}
          >
            Chat
          </MenuItem>
        )}
      </Menu>

        {/* <AddHelpDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onSubmit={handleSubmit}
          submitting={submitting}
        /> */}
      </div>
    </>
  );
};

export default HelpCenterPage;
