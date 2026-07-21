import { Box, Typography, Button, Stack } from "@mui/material";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";

const Reports = () => {
  return (
    <Box p={2}>
      <Typography variant="h5" gutterBottom>Reports</Typography>
      <Stack spacing={2}>
        <Button variant="outlined" startIcon={<PictureAsPdfIcon />}>
          Download User Report
        </Button>
        <Button variant="outlined" startIcon={<PictureAsPdfIcon />}>
          Download Audit Logs
        </Button>
      </Stack>
    </Box>
  );
};

export default Reports;
