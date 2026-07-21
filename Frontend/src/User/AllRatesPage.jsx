import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { Box, Typography, CircularProgress, useTheme } from "@mui/material";
import { Helmet } from "react-helmet-async";

const AllRatesPage = () => {
    const theme = useTheme();
    const [currencyRates, setCurrencyRates] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const summaryColors = [
        "#FF5733", "#33FF57", "#3357FF", "#F1C40F", "#8E44AD", "#E67E22", "#1ABC9C", "#D35400",
        "#C0392B", "#27AE60", "#2980B9", "#F39C12", "#9B59B6", "#16A085", "#E74C3C", "#3498DB",
        "#2ECC71", "#F1C40F", "#D35400", "#7F8C8D", "#FFC300", "#DAF7A6", "#FF33F6", "#33FFF6",
        "#FF6F61", "#6B5B95", "#88B04B", "#F7CAC9", "#92A8D1", "#955251", "#B565A7", "#009B77",
        "#DD4124", "#45B8AC", "#EFC050", "#5B5EA6", "#9B2335", "#DFCFBE", "#55B4B0", "#E15D44",
        "#7FCDCD", "#FF1493", "#00CED1", "#FFD700", "#ADFF2F", "#FF4500", "#8A2BE2", "#00FF7F",
        "#FF69B4", "#20B2AA", "#FF8C00", "#8B0000", "#00FA9A", "#1E90FF", "#BA55D3", "#FFE4B5",
        "#7FFF00", "#DC143C", "#00BFFF", "#FF6347", "#6A5ACD", "#40E0D0", "#FF7F50", "#228B22"
    ];


    useEffect(() => {
        const fetchRates = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await axios.get("/forex/rate");
                setCurrencyRates(res.data);
            } catch (err) {
                console.error("Error fetching rates:", err);
                setError("Failed to fetch currency rates.");
            } finally {
                setLoading(false);
            }
        };

        // Initial fetch
        fetchRates();

        // Refresh every 5 minutes
        const interval = setInterval(fetchRates, 5 * 60 * 1000);

        // Cleanup on unmount
        return () => clearInterval(interval);
    }, []);


    return (
        <>
            <Helmet><title>All Currency Rates | ROYAL GOLDIND</title></Helmet>

            <div className="container py-4">
                <h3 className="mb-3">💱 All Currency Rates</h3>
                {loading ? (
                    <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
                ) : error ? (
                    <Typography color="error">{error}</Typography>
                ) : (
                    <div className="row g-3">
                        {Object.entries(currencyRates).map(([pair, rate], idx) => (
                            <div className="col-md-3 col-sm-6" key={idx}>
                                <div className="card shadow text-center"
                                    style={{ backgroundColor: summaryColors[idx % summaryColors.length], color: theme.palette.getContrastText(summaryColors[idx % summaryColors.length]) }}>
                                    <div className="card-body">
                                        <h6 className="mb-2">{pair}</h6>
                                        <h5 className="fw-bold">{rate}</h5>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </>
    );
};

export default AllRatesPage;
