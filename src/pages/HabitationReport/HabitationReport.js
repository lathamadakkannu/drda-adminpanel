import React, { useEffect, useState } from "react";
import "./HabitationReport.scss";
import { FaSearch, FaDownload } from "react-icons/fa";
import Pagination from "../../utils/Pagination";
import { fetchHabitationReports, fetchBlocks, fetchPanchayatByBlockId } from "../../services/api";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Loading from "../../components/Loading/Loading";
import * as XLSX from "xlsx";

const HabitationReport = () => {
  const [habitationReports, setHabitationReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" });
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const reportsPerPage = 15;
  
  // Filter states
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [maxDate, setMaxDate] = useState("");
  const [isReported, setIsReported] = useState(true);
  const [selectedBlockId, setSelectedBlockId] = useState(0);
  const [selectedPanchayatId, setSelectedPanchayatId] = useState(0);

  // Initialize dates and fetch blocks on component mount
  useEffect(() => {
    const today = new Date();
    const formattedToday = formatDateForInput(today);
    
    setFromDate(formattedToday);
    setToDate(formattedToday);
    setMaxDate(formattedToday);
    
    fetchAllBlocks();
    // Initial fetch of reports with default values
    fetchReports(formattedToday, formattedToday, true, 0, 0);
  }, []);

  // Fetch panchayats when block selection changes
  useEffect(() => {
    if (selectedBlockId > 0) {
      fetchPanchayatsByBlockId(selectedBlockId);
    } else {
      setPanchayats([]);
      setSelectedPanchayatId(0);
    }
  }, [selectedBlockId]);

  // Format date for input fields (DD-MM-YYYY)
  const formatDateForInput = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Fetch all blocks for dropdown
  const fetchAllBlocks = async () => {
    try {
      const response = await fetchBlocks();
      setBlocks(response.data || []);
    } catch (error) {
      console.error("Error fetching blocks:", error);
      setAlert({
        visible: true,
        message: "Failed to fetch blocks. Please try again.",
        type: "error",
      });
    }
  };

  // Fetch panchayats by block ID
  const fetchPanchayatsByBlockId = async (blockId) => {
    try {
      const response = await fetchPanchayatByBlockId(blockId);
      setPanchayats(response.data || []);
    } catch (error) {
      console.error("Error fetching panchayats:", error);
      setAlert({
        visible: true,
        message: "Failed to fetch panchayats for selected block.",
        type: "error",
      });
    }
  };

  // Filter reports based on search term
  useEffect(() => {
    const filtered = habitationReports.filter(report =>
      report.habitationName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.blockName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.panchayatName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredReports(filtered);
    setCurrentPage(0); // Reset to first page when filtering
  }, [searchTerm, habitationReports]);

  const fetchReports = async (from = fromDate, to = toDate, reported = isReported, blockId = selectedBlockId, panchayatId = selectedPanchayatId) => {
    setLoading(true);
    try {
      const response = await fetchHabitationReports(
        from,
        to,
        reported,
        blockId || undefined,
        panchayatId || undefined
      );
      setHabitationReports(response.data || []);
      setFilteredReports(response.data || []);
    } catch (error) {
      console.error("Error fetching habitation reports:", error);
      setAlert({
        visible: true,
        message: "Failed to fetch habitation reports. Please try again.",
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
    
    fetchReports(fromDate, toDate, isReported, selectedBlockId, selectedPanchayatId);
    setCurrentPage(0);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleBlockChange = (e) => {
    const blockId = parseInt(e.target.value);
    setSelectedBlockId(blockId);
    // Panchayat reset is handled by the useEffect
  };

  const handlePanchayatChange = (e) => {
    const panchayatId = parseInt(e.target.value);
    setSelectedPanchayatId(panchayatId);
  };

  const clearFilters = () => {
    const today = new Date();
    const formattedToday = formatDateForInput(today);
    
    setFromDate(formattedToday);
    setToDate(formattedToday);
    setIsReported(true);
    setSelectedBlockId(0);
    setSelectedPanchayatId(0);
    setSearchTerm("");
    setCurrentPage(0);
    
    // Immediately fetch with cleared filters
    fetchReports(formattedToday, formattedToday, true, 0, 0);
  };

  const downloadExcel = () => {
    const dataToExport = filteredReports.map(report => ({
      "Block Name": report.blockName,
      "Panchayat Name": report.panchayatName,
      "Habitation Name": report.habitationName,
      "Total Reported": report.totalReported
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Habitation Reports");
    XLSX.writeFile(workbook, "HabitationReports.xlsx");
  };

  const pageCount = Math.ceil(filteredReports.length / reportsPerPage);
  const currentPageData = filteredReports.slice(
    currentPage * reportsPerPage,
    (currentPage + 1) * reportsPerPage
  );

  return (
    <div className="habitation-report">
      {loading && <Loading />}
      {alert.visible && (
        <AlertMsg
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, visible: false })}
        />
      )}

      <div className="habitation-report-container box-shadow">
        <div className="container-head p-15">
          <h2>Habitation Reports</h2>
          <div className="btns">
            <button className="add-btn" onClick={downloadExcel}>
              <FaDownload />
              <p>Download Report</p>
            </button>
          </div>
        </div>

        <div className="table-filters">
          <div className="search-filter">
            <label htmlFor="searchHabitation">
              <FaSearch />
            </label>
            <input
              type="text"
              id="searchHabitation"
              placeholder="Search by Block, Panchayat or Habitation"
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
            <select
              value={selectedBlockId}
              onChange={handleBlockChange}
              className="f-date"
            >
              <option value="0">All Blocks</option>
              {blocks.map((block) => (
                <option key={block.id} value={block.id}>
                  {block.name}
                </option>
              ))}
            </select>
            <select
              value={selectedPanchayatId}
              onChange={handlePanchayatChange}
              className="f-date"
              disabled={!selectedBlockId}
            >
              <option value="0">All Panchayats</option>
              {panchayats.map((panchayat) => (
                <option key={panchayat.id} value={panchayat.id}>
                  {panchayat.name}
                </option>
              ))}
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

        <div className="habitation-report-content" style={{ overflowX: "auto" }}>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th className="serial-no">S.No</th>
                  <th className="text-left">Block Name</th>
                  <th className="text-left">Panchayat Name</th>
                  <th className="text-left">Habitation Name</th>
                  <th className="text-center">Total Reported</th>
                </tr>
              </thead>
              <tbody>
                {currentPageData.length > 0 ? (
                  currentPageData.map((report, index) => (
                    <tr key={report.habitationId || index}>
                      <td className="text-center serial-no">{currentPage * reportsPerPage + index + 1}</td>
                      <td className="text-left">{report.blockName}</td>
                      <td className="text-left">{report.panchayatName}</td>
                      <td className="text-left">{report.habitationName}</td>
                      <td className="text-center">{report.totalReported}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center">
                      No habitation reports found for the selected criteria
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

export default HabitationReport;