// SampleUserTable.tsx
import React from "react";
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";

// Define a simple user type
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
    return (
        <TableContainer component={Paper} sx={{ mt: 2 }}>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell sx={{ fontWeight: "bold" }}>Name</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }}>Email</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }}>Phone</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }}>Age</TableCell>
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
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default SampleUserTable;
