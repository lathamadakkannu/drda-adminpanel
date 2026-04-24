import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import axios from "axios";
import { API_URL } from "../../../services/useAxiosInstance";
import './Revenue.scss';

function Revenue() {
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get(
                    `${API_URL}/api/public/dashBoard/TopSalesVendor`,
                    {
                        params: {
                            limit: 5,
                            OrderStatusId: 6,
                        },
                    }
                );
                const formattedData = response.data.map((item) => ({
                    vendor: item.vendorName || "Unknown Vendor",
                    sales: item.salesCount || 0,
                }));

                setChartData(formattedData);
            } catch (error) {
                setError("Failed to fetch data.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return (
        <div className="revenue-container">
            {loading ? (
                <p  className="loading">Loading...</p>
            ) : error ? (
                <p className="error">{error}</p>
            ) : (
                <div className="chartContainer">

                <ResponsiveContainer className="chartWrapper">
                    <BarChart data={chartData}>
                        <XAxis dataKey="vendor" />
                        <YAxis
                            tickFormatter={(value) => value}
                            domain={[0, (dataMax) => Math.ceil((dataMax + 10) / 5) * 5]}
                            ticks={Array.from({ length: Math.ceil((chartData.reduce((max, item) => Math.max(max, item.sales), 0) + 20) / 5) + 1 }, (_, i) => i * 5)}
                        />

                        <Tooltip />
                        <Bar dataKey="sales" fill="#8884d8" barSize={50} />
                    </BarChart>
                </ResponsiveContainer>

                </div>
            )}
        </div>
    );
}

export default Revenue;