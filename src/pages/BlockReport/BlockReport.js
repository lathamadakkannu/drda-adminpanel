import React, { useEffect, useState } from "react";
import "./BlockReport.scss";
import { FaSearch, FaDownload } from "react-icons/fa";
import Pagination from "../../utils/Pagination";
import { fetchBlockReports } from "../../services/api";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Loading from "../../components/Loading/Loading";
import * as XLSX from "xlsx";

const BlockReport = () => {
  const [blockReports, setBlockReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" });
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const reportsPerPage = 15;
  
  // Date states
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [maxDate, setMaxDate] = useState("");
  const [isReported, setIsReported] = useState(true);

  // Initialize dates on component mount
  useEffect(() => {
    const today = new Date();
    const formattedToday = formatDateForInput(today);
    
    setFromDate(formattedToday);
    setToDate(formattedToday);
    setMaxDate(formattedToday);
  }, []);

  // Format date for input fields (DD-MM-YYYY)
  const formatDateForInput = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Fetch reports when component mounts and when date filters change
  useEffect(() => {
    if (fromDate && toDate) {
      fetchReports();
    }
  }, [fromDate, toDate, isReported]);

  // Filter reports based on search term
  useEffect(() => {
    const filtered = blockReports.filter(report =>
      report.blockName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredReports(filtered);
    setCurrentPage(0); // Reset to first page when filtering
  }, [searchTerm, blockReports]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await fetchBlockReports(fromDate, toDate, isReported);
      setBlockReports(response.data || []);
      setFilteredReports(response.data || []);
    } catch (error) {
      console.error("Error fetching block reports:", error);
      setAlert({
        visible: true,
        message: "Failed to fetch block reports. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    // Validate date range
    if (new Date(fromDate.split('-').reverse().join('-')) > 
        new Date(toDate.split('-').reverse().join('-'))) {
      setAlert({
        visible: true,
        message: "From date cannot be after To date",
        type: "error",
      });
      return;
    }
    
    // Apply filters based on current state
    const filtered = blockReports.filter(report => {
      // Apply search term filter if provided
      const matchesSearch = searchTerm 
        ? report.blockName?.toLowerCase().includes(searchTerm.toLowerCase())
        : true;
      
      return matchesSearch;
    });
    
    setFilteredReports(filtered);
    setCurrentPage(0);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const clearFilters = () => {
    const today = new Date();
    const formattedToday = formatDateForInput(today);
    
    setFromDate(formattedToday);
    setToDate(formattedToday);
    setIsReported(true);
    setSearchTerm("");
    setCurrentPage(0);
    fetchReports(); // This will fetch all reports with default filters
  };

  const downloadExcel = () => {
    const dataToExport = filteredReports.map(report => ({
      "Block Name": report.blockName,
      "Total Reported": report.totalReported
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Block Reports");
    XLSX.writeFile(workbook, "BlockReports.xlsx");
  };

  const pageCount = Math.ceil(filteredReports.length / reportsPerPage);
  const currentPageData = filteredReports.slice(
    currentPage * reportsPerPage,
    (currentPage + 1) * reportsPerPage
  );

  return (
    <div className="block-report">
      {loading && <Loading />}
      {alert.visible && (
        <AlertMsg
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, visible: false })}
        />
      )}

      <div className="block-report-container box-shadow">
        <div className="container-head p-15">
          <h2>Block Reports</h2>
          <div className="btns">
            <button className="add-btn" onClick={downloadExcel}>
              <FaDownload />
              <p>Download Report</p>
            </button>
          </div>
        </div>

        <div className="table-filters">
          <div className="search-filter">
            <label htmlFor="searchBlock">
              <FaSearch />
            </label>
            <input
              type="text"
              id="searchBlock"
              placeholder="Search by Block Name"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>

          <div className="date-range filter-date">
            <input
              type="date"
              className="f-date"
              value={fromDate.split('-').reverse().join('-')}
              onChange={(e) => {
                const [year, month, day] = e.target.value.split('-');
                setFromDate(`${day}-${month}-${year}`);
              }}
              max={toDate.split('-').reverse().join('-') || maxDate.split('-').reverse().join('-')}
            />
            <input
              type="date"
              className="f-date"
              value={toDate.split('-').reverse().join('-')}
              onChange={(e) => {
                const [year, month, day] = e.target.value.split('-');
                setToDate(`${day}-${month}-${year}`);
              }}
              min={fromDate.split('-').reverse().join('-')}
              max={maxDate.split('-').reverse().join('-')}
            />
            <select
              value={isReported}
              onChange={(e) => setIsReported(e.target.value === 'true')}
              className="f-date"
            >
              <option value="true">Reported</option>
              <option value="false">Not Reported</option>
            </select>
          </div>

          <div className="dropdown-filters">
            <button className="s-btns" onClick={handleSearch}>
              Search
            </button>
            <button className="clear-filter" onClick={clearFilters}>
              Clear
            </button>
          </div>
        </div>

        <div className="block-report-content" style={{ overflowX: "auto" }}>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th className="serial-no">S.No</th>
                  <th className="text-left">Block Name</th>
                  <th className="text-center">Total Reported</th>
                </tr>
              </thead>
              <tbody>
                {currentPageData.length > 0 ? (
                  currentPageData.map((report, index) => (
                    <tr key={report.blockID}>
                      <td className="text-center serial-no">{currentPage * reportsPerPage + index + 1}</td>
                      <td className="text-left">{report.blockName}</td>
                      <td className="text-center">{report.totalReported}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="text-center">
                      No block reports found for the selected criteria
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {pageCount > 1 && (
              <Pagination
                currentPage={currentPage}
                pageCount={pageCount}
                setCurrentPage={setCurrentPage}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlockReport;