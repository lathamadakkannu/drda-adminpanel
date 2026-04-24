import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip } from "recharts";
import axios from "axios";
import { API_URL } from "../../../services/useAxiosInstance";
import dayjs from "dayjs";
import './PieChart.scss';

const PieChartComponent = () => {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("today");
  const [dateRange, setDateRange] = useState({
    startDate: dayjs().format("YYYY-MM-DD"),
    endDate: dayjs().format("YYYY-MM-DD"),
  });


  useEffect(() => {
    fetchChartData();
  }, [dateRange]);


  const fetchChartData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_URL}/api/public/dashBoard/status/totals`, {
        params: { vendorUserId: 0, ...dateRange },
      });

      console.log("API Response:", response.data);
      const apiData = response.data;

      if (!apiData || typeof apiData !== "object") {
        throw new Error("Invalid API response format");
      }

      const transformedData = Object.entries(apiData)
        .map(([status, details]) => ({
          name: status,
          revenue: details.totalAmount || 0,
          value: details.productCount || 0,
          color: getStatusColor(status),
        }))
        .filter((entry) => entry.value > 0);

      console.log("Transformed Data:", transformedData);
      setChartData(transformedData);
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to load data.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: "#ff9900",
      Confirmed: "#009900",
      Delivered: "#33cc33",
      Cancelled: "#cc0000",
      Returned: "#663300",
      "Out for Delivery": "#ff6600",
      Packaging: "gray",
      Shipped: "orange",
    };
    return colors[status] || "#8884d8";
  };

  const handleFilterChange = (event) => {
    const filter = event.target.value;
    setSelectedFilter(filter);
    setDateFilter(filter);
  };

  const setDateFilter = (type) => {
    let startDate = "";
    let endDate = "";
  
    switch (type) {
      case "today":
        startDate = dayjs().format("YYYY-MM-DD");
        endDate = dayjs().format("YYYY-MM-DD");
        break;
      case "week":
        startDate = dayjs().subtract(7, "day").format("YYYY-MM-DD");
        endDate = dayjs().format("YYYY-MM-DD");
        break;
      case "month":
        startDate = dayjs().subtract(1, "month").format("YYYY-MM-DD");
        endDate = dayjs().format("YYYY-MM-DD");
        break;
      case "year":
        startDate = dayjs().subtract(1, "year").format("YYYY-MM-DD");
        endDate = dayjs().format("YYYY-MM-DD");
        break;
      case "all":
        startDate = 0;
        endDate = 0;
        break;
      default:
        startDate = 0;
        endDate = 0;
    }
  
    setDateRange({ startDate, endDate });
  };
  



  return (
    <div className="Pie-chart">
      <div className="Pie-chart-container ">
        <div className='Pie-chart-head'>
          <h3>Order Statistics</h3>
          <select id="dateFilter" value={selectedFilter} onChange={handleFilterChange}>
            <option value="all">All</option>
            <option value="today">Today</option>
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
            <option value="year">Last Year</option>
          </select>
        </div>
        {loading ? (
          <p>Loading chart...</p>
        ) : error ? (
          <p style={{ color: "red" }}>{error}</p>
        ) : (
          <div className="pie-container">
            {chartData.length > 0 ? (
              <div className="pie-chart-wrapper">
              <PieChart width={200} height={200}>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={60}
                  label
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
              </div>
            ) : (
              <p>No data available for the chart.</p>
            )}

            <table className="pie-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>No of Product</th>
                  <th>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {chartData.map((entry) => (
                  <tr key={entry.name}>
                    <td className="text-left">
                      <span style={{ color: entry.color, marginRight: "10px" }}>■</span>
                      {entry.name}
                    </td>
                    <td className="text-center" style={{ color: entry.value > 0 ? "green" : "red" }}>
                      {entry.value}
                    </td>
                    <td className="text-right">₹ {entry.revenue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PieChartComponent;
