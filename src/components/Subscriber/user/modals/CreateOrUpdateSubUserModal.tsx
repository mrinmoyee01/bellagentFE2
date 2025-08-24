import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
} from "@mui/material";
import { Button } from "@/components/ui/ButtonVariants";
import React, { useEffect, useMemo, useState } from "react";
import type {
    CreateSubUserRequest,
    UpdateSubUserRequest,
    SubUserRow,
} from "@/types/userDataTypes";

type RoleSlim = { id: string; name: string; slug?: string };

interface Props {
    open: boolean;
    onClose: () => void;
    initial?: SubUserRow | null;
    roles: RoleSlim[];
    loading?: boolean;
    onSave: (
        payload:
            | (CreateSubUserRequest & { id?: string })
            | (UpdateSubUserRequest & { id?: string })
    ) => void | Promise<void>;
}

const CreateOrUpdateSubUserModal: React.FC<Props> = ({
    open,
    onClose,
    initial,
    roles,
    loading,
    onSave,
}) => {
    const isEdit = Boolean(initial?.profileId);

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [roleId, setRoleId] = useState("");

    useEffect(() => {
        if (!open) return;
        if (initial) {
            setFullName(initial.user?.fullName || "");
            setEmail(initial.user?.email || "");
            // phone not available on list – keep as blank
            setPhone("");
            setPassword("");
            setRoleId(""); // will be optional – set if you load user details with roles
        } else {
            setFullName("");
            setEmail("");
            setPhone("");
            setPassword("");
            setRoleId("");
        }
    }, [open, initial?.profileId]);

    const canSubmit = useMemo(() => {
        if (isEdit) {
            return !!fullName && !!email;
        }
        // create requires password; roleId optional (backend supports assigning if provided)
        return !!fullName && !!email && !!password;
    }, [isEdit, fullName, email, password]);

    const handleSubmit = async () => {
        if (!canSubmit) return;
        if (isEdit && initial) {
            const payload: UpdateSubUserRequest & { id: string } = {
                id: initial.profileId,
                fullName: fullName || undefined,
                email: email || undefined,
                roleId: roleId || undefined,
            };
            await onSave(payload);
            return;
        }
        const payload: CreateSubUserRequest = {
            fullName,
            email,
            password,
            phone: phone || undefined,
            // optional role assignment if you want
            roleId: roleId || "",
        };
        await onSave(payload);
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>{isEdit ? "Update Sub User" : "Create Sub User"}</DialogTitle>
            <DialogContent dividers>
                <div className="grid grid-cols-1 gap-4 py-1">
                    <TextField
                        label="Full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        fullWidth
                    />
                    <TextField
                        label="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        fullWidth
                        disabled={isEdit}
                    />
                    {!isEdit && (
                        <TextField
                            label="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            fullWidth
                        />
                    )}
                    <TextField
                        label="Phone (optional)"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        fullWidth
                    />

                    <FormControl fullWidth>
                        <InputLabel id="role-label">Role (optional)</InputLabel>
                        <Select
                            labelId="role-label"
                            label="Role (optional)"
                            value={roleId}
                            onChange={(e) => setRoleId(String(e.target.value))}
                        >
                            <MenuItem value="">
                                <em>None</em>
                            </MenuItem>
                            {roles.map((r) => (
                                <MenuItem key={r.id} value={r.id}>
                                    {r.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </div>
                <Typography variant="caption" className="text-muted-foreground">
                    You can assign a role now or later.
                </Typography>
            </DialogContent>
            <DialogActions>
                <Button variant="ghost" onClick={onClose}>
                    Cancel
                </Button>
                <Button onClick={handleSubmit} disabled={!canSubmit || !!loading}>
                    {loading ? "Saving…" : "Save"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CreateOrUpdateSubUserModal;
