import { Box, Typography, TextField, Button } from "@mui/material";

const Support = () => {
  return (
    <Box p={2}>
      <Typography variant="h5" gutterBottom>Contact Support</Typography>
      <TextField fullWidth label="Message" multiline rows={4} margin="normal" />
      <Button variant="contained" color="primary">Send</Button>
    </Box>
  );
};

export default Support;
