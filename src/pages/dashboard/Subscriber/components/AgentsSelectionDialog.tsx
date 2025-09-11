import { Dialog, DialogTitle, DialogContent, DialogActions, DialogContentText, Button } from "@mui/material";

const AgentsSelectionDialog = (props: any) => {
	const {
		agentsModalOpen,
		setAgentsModalOpen,
		currentAgentsUsed,
		isAgentLimitUnlimited,
		selectedPlanAgentLimit,
		overBy,
		allAgents,
		onToggleKeep,
		canContinueAgents,
		handleAgentsConfirm,
		isSoftDeleting,
		keepAgentIds,
	} = props;
	if (!agentsModalOpen) return null;
	return (
		<Dialog open={agentsModalOpen} onClose={() => setAgentsModalOpen(false)} fullWidth maxWidth="md">
			<DialogTitle>Select AI agents to KEEP</DialogTitle>
			<DialogContent dividers>
				<DialogContentText sx={{ mb: 2 }}>
					You currently have <b>{currentAgentsUsed}</b> agents. The selected plan allows{" "}
					{isAgentLimitUnlimited ? <b>unlimited</b> : <b>{selectedPlanAgentLimit}</b>} agents.
					{overBy > 0 && (
						<>
							{" "}
							You need to <b>unselect at least {overBy}</b> agent(s) to continue.
						</>
					)}
				</DialogContentText>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
					{allAgents.map((a: any) => (
						<label key={a.id} className="flex items-center gap-3 border rounded-md p-3">
							<input
								type="checkbox"
								checked={keepAgentIds.has(a.id)}
								onChange={() => onToggleKeep(a.id)}
							/>
							<span className="font-medium">{a.name || a.id}</span>
						</label>
					))}
				</div>
			</DialogContent>
			<DialogActions>
				<Button onClick={() => setAgentsModalOpen(false)}>Cancel</Button>
				<Button
					variant="contained"
					disabled={!canContinueAgents || isSoftDeleting}
					onClick={handleAgentsConfirm}
				>
					{isSoftDeleting ? "Applying..." : "Soft delete unselected & Continue"}
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default AgentsSelectionDialog;
