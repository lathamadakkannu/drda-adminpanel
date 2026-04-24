import React, { useEffect, useState } from "react";
import "./Dashboard.scss";
import { AiOutlineBlock } from "react-icons/ai";
import { TbBrandFramerMotion } from "react-icons/tb";
import { GoOrganization } from "react-icons/go";
import { SiReactivex } from "react-icons/si";
import { getMotivatorCounts, fetchDailySummary, fetchGetTodayReportedCounts } from "../../services/api";
import { Link } from "react-router-dom/cjs/react-router-dom";

const Dashboard = () => {
  const [counts, setCounts] = useState(null);
  const [reportedCounts, setReportedCounts] = useState({
    blockCount: 0,
    panchayatCount: 0,
    habitationCount: 0,
    motivatorCount: 0
  });
  const [dailySummary, setDailySummary] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch counts
        const countsData = await getMotivatorCounts();
        if (countsData.error) {
          setError(countsData.error);
        } else {
          setCounts(countsData);
        }

        // Fetch today's reported counts
        const reportedResponse = await fetchGetTodayReportedCounts();
        if (reportedResponse && reportedResponse.data) {
          setReportedCounts({
            blockCount: reportedResponse.data.blockCount || 0,
            panchayatCount: reportedResponse.data.panchayatCount || 0,
            habitationCount: reportedResponse.data.habitationCount || 0,
            motivatorCount: reportedResponse.data.motivatorCount || 0
          });
        }

        // Fetch daily summary
        const summaryResponse = await fetchDailySummary();
        setDailySummary(summaryResponse.data);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to fetch data.");
      } finally {
        setLoading(false);
        setSummaryLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <p className="loading">Loading...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <div className="container-1">
        
          <div className="stats-cards">
            {/* Total Blocks */}
            <Link to="/blockmanagement" className="stats-card">
              <h3>Total Blocks</h3>
              <p>
                <AiOutlineBlock /> {counts.blockCount}
              </p>
            </Link>

            {/* Total Panchayats */}
            <Link to="/panchayat" className="stats-card">
              <h3>Total Panchayats</h3>
              <p>
                <GoOrganization /> {counts.panchayatCount}
              </p>
            </Link>

            {/* Total Habitations */}
            <Link to="/habitation" className="stats-card">
              <h3>Total Habitations</h3>
              <p>
                <SiReactivex /> {counts.habitationCount}
              </p>
            </Link>

            {/* Total Motivators */}
            <Link to="/motivators" className="stats-card">
              <h3>Total Motivators</h3>
              <p>
                <TbBrandFramerMotion /> {counts.motivatorCount}
              </p>
            </Link>
          </div>

          {/* Today's Reported Counts Section */}
          <div className="section-title">Today's Reported Counts</div>
          <div className="stats-cards reported-cards">
            {/* Today's Blocks */}
            <Link to="/block-report" className="stats-card reported-card">
              <h3>Blocks</h3>
              <p>
                <AiOutlineBlock /> {reportedCounts.blockCount || 0}
              </p>
            </Link>

            {/* Today's Panchayats */}
            <Link to="/panchayat-report" className="stats-card reported-card">
              <h3>Panchayats</h3>
              <p>
                <GoOrganization /> {reportedCounts.panchayatCount || 0}
              </p>
            </Link>

            {/* Today's Habitations */}
            <Link to="/habitation-report" className="stats-card reported-card">
              <h3>Habitations</h3>
              <p>
                <SiReactivex /> {reportedCounts.habitationCount || 0}
              </p>
            </Link>

            {/* Today's Motivators */}
            <Link to="/motivator-report" className="stats-card reported-card">
              <h3>Motivators</h3>
              <p>
                <TbBrandFramerMotion /> {reportedCounts.motivatorCount || 0}
              </p>
            </Link>
          </div>

          
          <div className="daily-summary">
            {summaryLoading ? (
              <p className="loading-text">Loading summary data...</p>
            ) : (
              <div className="table-container">
                <table className="scheme-summary-table">
                  <thead>
                    <tr>
                      <th className="header-cell">Schemes</th>
                      {dailySummary.map((item, index) => (
                        <th key={index} className="header-cell scheme-header">
                          {item.schemeName}
                        </th>
                      ))}
                      <th className="header-cell">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="data-row">
                      <td className="category-cell">Reported Today</td>
                      {dailySummary.map((item, index) => (
                        <td key={index} className={`data-cell ${index % 2 === 0 ? 'even-cell' : 'odd-cell'}`}>
                          {item.nOofReport}
                        </td>
                      ))}
                      <td className="data-cell total-cell">
                        {dailySummary.reduce((sum, item) => sum + item.nOofReport, 0)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;