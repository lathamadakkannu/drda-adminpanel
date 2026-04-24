import React, { useEffect, useState } from "react";
import "./SchemeReports.scss";
import { FaSearch, FaDownload } from "react-icons/fa";
import Pagination from "../../utils/Pagination";
import {
  fetchMotivators,
  fetchHabitations,
  fetchPanchayats,
  fetchBlocks,
  getSchemes,
  getScemeReports,
} from "../../services/api";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Loading from "../../components/Loading/Loading";
import { RiSortAlphabetAsc, RiSortAlphabetDesc } from "react-icons/ri";
import * as XLSX from "xlsx";
import { IoIosEye } from "react-icons/io";
import { useHistory } from "react-router-dom";

const SchemeReports = () => {
  const [schemeReport, setSchemeReport] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [panchayat, setPanchayat] = useState([]);
  const [habitations, setHabitations] = useState([]);
  const [motivators, setMotivators] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBlockId, setSelectedBlockId] = useState(0);
  const [selectedPanchayatId, setSelectedPanchayatId] = useState(0);
  const [selectedHabitationId, setSelectedHabitationId] = useState(0);
  const [selectedMotivatorId, setSelectedMotivatorId] = useState(0);
  const [selectedSchemeId, setSelectedSchemeId] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const schemeReportPerPage = 15;
  const [sortAscending, setSortAscending] = useState(true);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" });
  const history = useHistory();
  
  // New date filter states
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [maxDate, setMaxDate] = useState("");

  useEffect(() => {
    // Set default date to today for both fromDate and toDate
    const today = new Date();
    const formattedToday = formatDateForInput(today);
    
    // Set both dates to today
    setFromDate(formattedToday);
    setToDate(formattedToday);
    setMaxDate(formattedToday); // Set max date to today
    
    // Initialize filter data with today's date for both
    setFilterData(prevData => ({
      ...prevData,
      fromDate: formattedToday,
      toDate: formattedToday
    }));
    
    // We need to ensure these values are used for the initial API call
    setSelectedBlockId(0);
    setSelectedHabitationId(0);
    setSelectedMotivatorId(0);
    setSelectedPanchayatId(0);
    setSelectedSchemeId(0);
  }, []);

  // Format date for input fields
  const formatDateForInput = (date) => {
    return date.toISOString().split('T')[0];
  };

  // Format date for API requests
  const formatDateForApi = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toISOString();
  };

  useEffect(() => {
    // This will run when component mounts and when filter values change
    if (fromDate && toDate) { // Only fetch if dates are set
      fetchReports();
    }
  }, [selectedBlockId, selectedHabitationId, selectedMotivatorId, selectedPanchayatId, selectedSchemeId, fromDate, toDate]);
  const [filterData, setFilterData] = useState({
    selectedBlockIds: 0,
    selectedPanchayatIds: 0,
    selectedHabitationIds: 0,
    selectedMotivatorIds: 0,
    selectedSchemeIds: 0,
    fromDate: "",
    toDate: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [
          schemeResp,
          blockResp,
          panchayatResp,
          motivatorResp,
          habitationResp,
        ] = await Promise.all([
          getSchemes(),
          fetchBlocks(),
          fetchPanchayats(),
          fetchMotivators(),
          fetchHabitations(),
        ]);
        setSchemes(schemeResp.data || []);
        setBlocks(blockResp.data || []);
        setPanchayat(panchayatResp.data || []);
        setMotivators(motivatorResp.data || []);
        setHabitations(habitationResp.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        setAlert({
          visible: true,
          message: "Failed to fetch data. Please try again.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleViewClick = (item) => {
    if (item && item.id && item.schemeID) {
      history.push({
        // pathname: `/report-view/${item.id}/${item.schemeID}`,
        pathname: `/report-view`,
        state: { item }, // Optional: Pass additional state if needed
      });
      console.log(item.id,item.schemeID);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(0);
  };

  const handleMotivatorChange = (event) => {
    setFilterData((prevData) => ({
      ...prevData,
      selectedMotivatorIds: event.target.value,
    }));
  };

  const handleSchemeNameChange = (event) => {
    setFilterData((prevData) => ({
      ...prevData,
      selectedSchemeIds: event.target.value,
    }));
  };

  const handleBlockChange = (event) => {
    setFilterData((prevData) => ({
      ...prevData,
      selectedBlockIds: event.target.value,
    }));
  };

  const handlePanchayatChange = (event) => {
    setFilterData((prevData) => ({
      ...prevData,
      selectedPanchayatIds: event.target.value,
    }));
  };

  const handleHabitChange = (event) => {
    setFilterData((prevData) => ({
      ...prevData,
      selectedHabitationIds: event.target.value,
    }));
  };

  // New date handlers with validation
  const handleFromDateChange = (event) => {
    const newFromDate = event.target.value;
    
    // Validate that fromDate is not after toDate
    if (newFromDate && filterData.toDate && new Date(newFromDate) > new Date(filterData.toDate)) {
      setAlert({
        visible: true,
        message: "From date cannot be after To date",
        type: "error",
      });
      return;
    }
    
    setFilterData((prevData) => ({
      ...prevData,
      fromDate: newFromDate,
    }));
  };

  const handleToDateChange = (event) => {
    const newToDate = event.target.value;
    
    // Validate that toDate is not before fromDate
    if (newToDate && filterData.fromDate && new Date(newToDate) < new Date(filterData.fromDate)) {
      setAlert({
        visible: true,
        message: "To date cannot be before From date",
        type: "error",
      });
      return;
    }
    
    setFilterData((prevData) => ({
      ...prevData,
      toDate: newToDate,
    }));
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      // Format dates for API
      const formattedFromDate = fromDate ? `${fromDate}T00:00:00.000` : "";
      const formattedToDate = toDate ? `${toDate}T23:59:59.999` : "";
      
      const params = {
        motivatorId: parseInt(selectedMotivatorId) || 0,
        schemeId: parseInt(selectedSchemeId) || 0,
        blockId: parseInt(selectedBlockId) || 0,
        panchayatId: parseInt(selectedPanchayatId) || 0,
        habitationId: parseInt(selectedHabitationId) || 0,
        fromDate: formattedFromDate,
        toDate: formattedToDate,
      };
      const response = await getScemeReports(params);
      setSchemeReport(response.data || []);
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    // Validate date range before searching
    if (filterData.fromDate && filterData.toDate) {
      const fromDateObj = new Date(filterData.fromDate);
      const toDateObj = new Date(filterData.toDate);
      const today = new Date();
      
      // Reset time part for accurate date comparison
      today.setHours(0, 0, 0, 0);
   
    }
    
    setSelectedBlockId(filterData.selectedBlockIds);
    setSelectedHabitationId(filterData.selectedHabitationIds);
    setSelectedMotivatorId(filterData.selectedMotivatorIds);
    setSelectedPanchayatId(filterData.selectedPanchayatIds);
    setSelectedSchemeId(filterData.selectedSchemeIds);
    setFromDate(filterData.fromDate);
    setToDate(filterData.toDate);
    setCurrentPage(0);
  };

  const handleSortByName = () => {
    setSortAscending(!sortAscending);
    setSchemeReport((prev) =>
      [...prev].sort((a, b) => {
        const schemeA = a.schemeName || "";
        const schemeB = b.schemeName || "";
        return !sortAscending
          ? schemeA.localeCompare(schemeB)
          : schemeB.localeCompare(schemeA);
      })
    );
  };

  const filterSchemeReports = () => {
    return schemeReport.filter((report) =>
    (report.schemeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.blockName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.panchayatName?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  };

  const clearFilters = () => {
    // Reset all filters including date range
    setSearchTerm("");
    setSelectedSchemeId(0);
    setSelectedBlockId(0);
    setSelectedPanchayatId(0);
    setSelectedHabitationId(0);
    setSelectedMotivatorId(0);
    
    // Set default date range (one week)
    const today = new Date();
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(today.getDate() - 7);
    
    const formattedOneWeekAgo = formatDateForInput(oneWeekAgo);
    const formattedToday = formatDateForInput(today);
    
    setFromDate(formattedOneWeekAgo);
    setToDate(formattedToday);
    
    setCurrentPage(0);
    setFilterData({
      selectedBlockIds: 0,
      selectedHabitationIds: 0,
      selectedMotivatorIds: 0,
      selectedPanchayatIds: 0,
      selectedSchemeIds: 0,
      fromDate: formattedOneWeekAgo,
      toDate: formattedToday,
    });
  };

  const filteredReports = filterSchemeReports();
  const pageCount = Math.ceil(filteredReports.length / schemeReportPerPage);

  const getCurrentPageSchemeReport = () => {
    const startIndex = currentPage * schemeReportPerPage;
    return filteredReports.slice(startIndex, startIndex + schemeReportPerPage);
  };

  const downloadExcel = () => {
    const filteredData = filteredReports.map(({
      schemeName,
      blockName,
      panchayatName,
      habitationName,
      motivatorName,
      reportedDate
    }) => ({
      schemeName,
      blockName,
      panchayatName,
      habitationName,
      motivatorName,
      reportedDate
    }));

    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Scheme Reports");
    XLSX.writeFile(workbook, "SchemeReports.xlsx");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="houseState">
      {loading && <Loading />}
      {!loading && (
        <div className="houseState-container box-shadow">
          {alert.visible && (
            <AlertMsg
              message={alert.message}
              type={alert.type}
              onClose={() => setAlert({ ...alert, visible: false })}
            />
          )}
          <div className="container-head p-15">
            <h2>Scheme Reports</h2>
            <div className="btns">
              <span className="add-btn" onClick={downloadExcel}>
                <FaDownload />
                <p>Download Report</p>
              </span>
            </div>
          </div>
          <div className="table-filters">
            <div className="search-filter">
              <label htmlFor="searchName">
                <FaSearch />
              </label>
              <input
                type="text"
                id="searchName"
                placeholder="Search by Scheme Report"
                value={searchTerm}
                onChange={handleSearchChange}
                onKeyDown={handleKeyDown}
              />
            </div>
            <div className="date-range filter-date">
                <input
                  type="date"
                  className="f-date"
                  value={filterData.fromDate || fromDate}
                  onChange={handleFromDateChange}
                  placeholder="From Date"
                  max={filterData.toDate || maxDate} // fromDate can't be after toDate or today
                />
                <input
                  type="date"
                  className="f-date"
                  value={filterData.toDate || toDate}
                  onChange={handleToDateChange}
                  placeholder="To Date"
                  min={filterData.fromDate || ""} // toDate can't be before fromDate
                  max={maxDate} // toDate can't be after today
                />
              </div>
            <div className="filter-date">
              {/* Date range inputs with max/min constraints */}
           
              
           

              <select
                value={filterData.selectedSchemeIds}
                onChange={handleSchemeNameChange}
                className="f-date"
              >
                <option value="0">Select Scheme</option>
                {schemes.map((scheme) => (
                  <option key={scheme.id} value={scheme.id}>
                    {scheme.name}
                  </option>
                ))}
              </select>
              <select
                value={filterData.selectedBlockIds}
                onChange={handleBlockChange}
                className="f-date"
              >
                <option value="0">Select Block</option>
                {blocks.map((block) => (
                  <option key={block.id} value={block.id}>
                    {block.name}
                  </option>
                ))}
              </select>

              <select
                value={filterData.selectedPanchayatIds}
                onChange={handlePanchayatChange}
                className="f-date"
              >
                <option value="0">Select Panchayat</option>
                {panchayat.map((panchayat) => (
                  <option key={panchayat.id} value={panchayat.id}>
                    {panchayat.name}
                  </option>
                ))}
              </select>

              <select
                value={filterData.selectedHabitationIds}
                onChange={handleHabitChange}
                className="f-date"
              >
                <option value="0">Select Habitation</option>
                {habitations.map((habit) => (
                  <option key={habit.id} value={habit.id}>
                    {habit.name}
                  </option>
                ))}
              </select>
              <select
                value={filterData.selectedMotivatorIds}
                onChange={handleMotivatorChange}
                className="f-date"
              >
                <option value="0">Select motivator</option>
                {motivators.map((motivator) => (
                  <option key={motivator.id} value={motivator.id}>
                    {motivator.name}
                  </option>
                ))}
              </select>
              <div className="dropdown-filters">
                <button className="s-btns" onClick={handleSearch}>
                  Search
                </button>
                <button className="clear-filter" onClick={clearFilters}>
                  Clear
                </button>
              </div>
            </div>
          </div>
          <div className="houseState-content" style={{ overflowX: "auto" }}>
            <div className="table-container">
           <table className="custom-table">
  <thead>
    <tr>
      <th className="serial-no">S.No</th> {/* Added Serial Number column */}
      <th
        onClick={handleSortByName}
        style={{ cursor: "pointer" }}
      >
        Scheme Name{" "}
        {sortAscending ? (
          <RiSortAlphabetAsc />
        ) : (
          <RiSortAlphabetDesc />
        )}
      </th>
      <th>Motivator</th>
      <th>Block</th>
      <th>Panchayat</th>
      <th>Habitation</th>
      <th>Reported Date</th>
      <th>Action</th>
    </tr>
  </thead>
  <tbody>
    {getCurrentPageSchemeReport().length > 0 ? (
      getCurrentPageSchemeReport().map((item, index) => {
        // Calculate serial number based on current page and index
        const serialNumber = currentPage * schemeReportPerPage + index + 1;
        return (
          <tr key={index}>
            <td className="text-center serial-no">{serialNumber}</td>
            <td className="text-left">{item.schemeName}</td>
            <td className="text-left">{item.motivatorName}</td>
            <td className="text-left">{item.blockName}</td>
            <td className="text-left">{item.panchayatName}</td>
            <td className="text-left">{item.habitationName}</td>
            <td className="text-center">
              {new Date(item.reportedDate).toLocaleDateString("en-IN").replace(/\//g, "-")}
            </td>
            <td className="text-center">
              <IoIosEye
                title="View"
                style={{ cursor: 'pointer' }}
                onClick={() => handleViewClick(item)}
              />
            </td>
          </tr>
        );
      })
    ) : (
      <tr>
        <td colSpan="8" className="text-center"> {/* Updated colspan to 8 */}
          No Scheme Reports found
        </td>
      </tr>
    )}
  </tbody>
</table>
              <Pagination
                currentPage={currentPage}
                pageCount={pageCount}
                setCurrentPage={setCurrentPage}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchemeReports;