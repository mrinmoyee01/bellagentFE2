// SampleUserTable.tsx
import React, { useState } from "react";
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Menu, MenuItem, Typography } from "@mui/material";
import { MoreVertical } from "lucide-react";

interface User {
    id: number;
    name: string;
    email: string;
    phone: string;
    age: number;
}

const users: User[] = [
    { id: 1, name: "Alice Johnson", email: "alice@example.com", phone: "555-1234", age: 28 },
    { id: 2, name: "Bob Smith", email: "bob@example.com", phone: "555-5678", age: 34 },
    { id: 3, name: "Carol Lee", email: "carol@example.com", phone: "555-8765", age: 42 },
    { id: 4, name: "David Kim", email: "david@example.com", phone: "555-4321", age: 22 },
];

const SampleUserTable: React.FC = () => {
    // track which row's menu is open
    const [anchorEls, setAnchorEls] = useState<Record<number, HTMLElement | null>>({});

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, id: number) => {
        setAnchorEls((prev) => ({ ...prev, [id]: event.currentTarget }));
    };

    const handleMenuClose = (id: number) => {
        setAnchorEls((prev) => ({ ...prev, [id]: null }));
    };

    const handleEdit = (id: number) => {
        console.log("Edit", id);
        handleMenuClose(id);
    };
    const handleDelete = (id: number) => {
        console.log("Delete", id);
        handleMenuClose(id);
    };
    const handleDetails = (id: number) => {
        console.log("Details", id);
        handleMenuClose(id);
    };

    return (
        <TableContainer component={Paper} sx={{ mt: 2 }}>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell sx={{ fontWeight: "bold" }}>Name</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }}>Email</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }}>Phone</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }}>Age</TableCell>
                        <TableCell sx={{ fontWeight: "bold", textAlign: "right" }}>Action</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell>
                                <Typography>{user.name}</Typography>
                            </TableCell>
                            <TableCell>
                                <Typography>{user.email}</Typography>
                            </TableCell>
                            <TableCell>
                                <Typography>{user.phone}</Typography>
                            </TableCell>
                            <TableCell>
                                <Typography>{user.age}</Typography>
                            </TableCell>
                            <TableCell align="right">
                                <IconButton size="small" onClick={(e) => handleMenuOpen(e, user.id)}>
                                    <MoreVertical />
                                </IconButton>
                                <Menu
                                    anchorEl={anchorEls[user.id]}
                                    open={Boolean(anchorEls[user.id])}
                                    onClose={() => handleMenuClose(user.id)}
                                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                    transformOrigin={{ vertical: "top", horizontal: "right" }}
                                >
                                    <MenuItem onClick={() => handleEdit(user.id)}>Edit</MenuItem>
                                    <MenuItem onClick={() => handleDelete(user.id)}>Delete</MenuItem>
                                    <MenuItem onClick={() => handleDetails(user.id)}>Details</MenuItem>
                                </Menu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default SampleUserTable;
