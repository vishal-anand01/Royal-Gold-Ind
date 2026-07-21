import { Box, Typography, Table, TableBody, TableCell, TableHead, TableRow, Paper } from "@mui/material";

const users = [
  { id: 1, name: "Admin User", role: "admin" },
  { id: 2, name: "Normal User", role: "user" },
];

const UserManagement = () => {
  return (
    <>
    <Box p={2}>
      <Typography variant="h5" gutterBottom>User Management</Typography>
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Role</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.role}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
    </>
  );
};

export default UserManagement;