import React, { useEffect, useState } from "react";

import { IoIosAddCircleOutline } from "react-icons/io";
import { FaSearch } from "react-icons/fa";
import { LuFileEdit } from "react-icons/lu";
import { FaRegTrashCan } from "react-icons/fa6";
import { ImCross } from "react-icons/im";
import { FaRegEye } from "react-icons/fa";
import Pagination from "../../utils/Pagination";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import {
  createMotivator,
  deleteMotivator,
  fetchMotivatorById,
  fetchMotivators,
  updateMotivator,
  API_URL,
  fetchPanchayatByBlockId,
  fetchMotivatorByRoleID,
  fetchGrs
} from "../../services/api";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Loading from "../../components/Loading/Loading";
import { RiSortAlphabetAsc, RiSortAlphabetDesc } from "react-icons/ri";
import { useHistory } from "react-router-dom/cjs/react-router-dom";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
const GRS = () => {
  const history = useHistory();
  const [motivators, setMotivators] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [motivatorToDelete, setMotivatorToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const motivatorsPerPage = 15;
  const [loading, setLoading] = useState(false);
  
  // New state for blocks and panchayats
  const [blocks, setBlocks] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState(0);
  const [selectedPanchayatId, setSelectedPanchayatId] = useState(0);
  
  const [formData, setFormData] = useState({
    id: 0,
    name: "",
    tname: "",
    roleId: 5,
    mobileNo: "",
    otp: "",
    password: "",
    activeStatus: true,
  });

  const [errors, setErrors] = useState({
    name: "",
    tname: "",
    mobileNo: "",
    otp: "",
    password: "",
  });

  const [alert, setAlert] = useState({ visible: false, message: "", type: "" });

  const validateForm = () => {
    let formErrors = { name: "", tname: "", mobileNo: "", otp: "", password: "" };
    let valid = true;
  
    if (formData.name.trim() === "") {
      formErrors.name = "Name is required";
      valid = false;
    }
  
    if (formData.tname.trim() === "") {
      formErrors.tname = "Name is required";
      valid = false;
    }
    if (!/^\d{10}$/.test(formData.mobileNo)) {
      formErrors.mobileNo = "Mobile number must be 10 digits";
      valid = false;
    }
  
    if (formData.otp.trim() === "") {
      formErrors.otp = "OTP is required";
      valid = false;
    }
  
    if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/.test(formData.password)) {
      formErrors.password = "Password must be at least 8 characters, including one letter and one number";
      valid = false;
    }
    
    setErrors(formErrors);
    return valid;
  };

  const fetchBlocks = async () => {
    try {

      const response = await fetch(`${API_URL}/Blocks`);
      const data = await response.json();
      setBlocks(data || []);
    } catch (error) {
      console.error("Error fetching blocks:", error);
      setBlocks([]);
    }
  };

  const fetchPanchayats = async (blockId) => {
    try {
      // Replace with your actual API endpoint for fetching panchayats
        const response = await fetchPanchayatByBlockId(blockId);
   
            setPanchayats(response.data);
    } catch (error) {
      console.error("Error fetching panchayats:", error);
      setPanchayats([]);
    }
  };


  const fetchMotivatorsData = async () => {
    setLoading(true);
    console.log(selectedBlockId);
    
    try {
       const response = await fetchGrs(selectedBlockId);
        
     console.log(response);     
      setMotivators(response || []);
    //   console.log(data);
    } catch (error) {
      console.error("Error fetching motivators data:", error);
      setMotivators([]); // Set to empty array on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlocks();
    fetchMotivatorsData();
  }, []);

  const handleViewClick = (motivatorId) => {
    history.push(`/motivator-view/${motivatorId}`);
  };
  // Fetch panchayats when block selection changes
  useEffect(() => {
    if (selectedBlockId !== 0) {
      fetchPanchayats(selectedBlockId);
    } else {
      setPanchayats([]);
    }
  }, [selectedBlockId]);

  const handleBlockChange = (e) => {
    const blockId = parseInt(e.target.value);
    setSelectedBlockId(blockId);
    setSelectedPanchayatId(0);
  };

  const handlePanchayatChange = (e) => {
    const panchayatId = parseInt(e.target.value);
    setSelectedPanchayatId(panchayatId);
  };

  const handleSearch = () => {
    fetchMotivatorsData();
    setCurrentPage(0);
  };

  const handleClearFilters = () => {
    setSelectedBlockId(0);
    setSelectedPanchayatId(0);
    setSearchTerm("");
    fetchMotivatorsData();
  };

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
    if (isModalOpen) {
      setFormData({
        id: 0,
        name: "",
        tname: "",
        roleId: 5,
        mobileNo: "",
        otp: "",
        password: "",
        activeStatus: true,
      });
      setErrors({
        name: "",
        tname: "",
        mobileNo: "",
        otp: "",
        password: "",
      });
    }
  };

  const toggleEditModal = () => {
    setIsEditModalOpen(!isEditModalOpen);
    if (isEditModalOpen) {
      setFormData({
        id: 0,
        name: "",
        roleId: 5,
        tname: "",
        mobileNo: "",
        otp: "",
        password: "",
        activeStatus: true,
      });
      setErrors({
        name: "",
        tname: "",
        mobileNo: "",
        otp: "",
        password: "",
      });
      fetchMotivatorsData();
    }
  };

  const toggleDeleteModal = () => {
    setIsDeleteModalOpen(!isDeleteModalOpen);
    setMotivatorToDelete(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
  
    const newValue = name === "activeStatus" ? (value === "true") : value;  // Your added condition
    
    if (name === "mobileNo") {
      const numericValue = value.replace(/\D/g, "");  
      if (numericValue.length <= 10) {
        setFormData({
          ...formData,
          [name]: numericValue,
        });
      }
    } else {
      setFormData({
        ...formData,
        [name]: newValue,  // Apply the newValue instead of value
      });
    }
  
    setErrors({
      ...errors,
      [name]: "",
    });
  };
  

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(0);
  };

  const [sortField, setSortField] = useState("panchayatName"); // Default sorting field
  const [sortAscending, setSortAscending] = useState(true);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAscending(!sortAscending); // Toggle sorting order
    } else {
      setSortField(field);
      setSortAscending(true); // Reset to ascending order when switching fields
    }
  };
  const filteredMotivators = motivators
    .filter(
      (motivator) =>
        (motivator.name &&
          motivator.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (motivator.panchayatName &&
          motivator.panchayatName.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      if (sortField === "name") {
        return sortAscending
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      } else {
        return sortAscending
          ? a.panchayatName.localeCompare(b.panchayatName)
          : b.panchayatName.localeCompare(a.panchayatName);
      }
    });


    const pageCount = Math.ceil(filteredMotivators.length / motivatorsPerPage);
    // console.log(filteredMotivators);
  const getCurrentPageMotivators = () => {
    const startIndex = currentPage * motivatorsPerPage;
    const endIndex = startIndex + motivatorsPerPage;
    return filteredMotivators.slice(startIndex, endIndex);
  };


  const handleCancel = () => {
    setFormData({
      id: 0,
      name: "",
      tname: "",
      roleId: 4,
      mobileNo: "",
      otp: "",
      password: "",
      activeStatus: true,
    });
    setIsModalOpen(false);
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
    setMotivatorToDelete(null);
    setErrors({
      name: "",
      tname: "",
      mobileNo: "",
      otp: "",
      password: "",
    });
  };

  const handleAddMotivator = async () => {
    const isValid = validateForm();
    if (!isValid) return;
    setIsModalOpen(false);
    setLoading(true);
    try {
      await createMotivator(formData);
      setAlert({
        visible: true,
        message: "Motivator added successfully!",
        type: "success",
      });
      handleCancel();
      fetchMotivatorsData();
    } catch (error) {
      console.error("Error adding motivator:", error);
      setAlert({
        visible: true,
        message: "Error adding motivator. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditMotivator = async (id) => {
    try {
      const response = await fetchMotivatorById(id);
      setFormData(response.data);
      setIsEditModalOpen(true);
    } catch (error) {
      console.error("Error fetching motivator details:", error);
    }
  };

  const handleSaveEditMotivator = async () => {
    if (!validateForm()) return;
    setIsEditModalOpen(false);
    setLoading(true);
    try {
      await updateMotivator(formData.id, formData);
      setAlert({
        visible: true,
        message: "Motivator updated successfully!",
        type: "success",
      });
      handleCancel();
      fetchMotivatorsData();
    } catch (error) {
      console.error("Error updating motivator:", error);
      setAlert({
        visible: true,
        message: "Error updating motivator. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMotivator = async () => {
    if (!motivatorToDelete) return;
    setIsDeleteModalOpen(false);
    setLoading(true);
    try {
      await deleteMotivator(motivatorToDelete.motivatorID);
      handleCancel();
      setAlert({
        visible: true,
        message: "Motivator deleted successfully!",
        type: "success",
      });
      fetchMotivatorsData();
    } catch (error) {
      console.error("Error deleting motivator:", error);
      setAlert({
        visible: true,
        message: "Error deleting motivator. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteIconClick = (motivator) => {
    setMotivatorToDelete(motivator);
    setIsDeleteModalOpen(true);
  };

  const handleMoveDetails = () => {
    history.push("/add-grs");
  };
  const downloadExcel = async () => {
      try {
        const response = await fetchGrs(0);     
        const data = response.data;
    
        // Format the data for Excel
        const formattedData = data.map(({ blockName,mobileNo ,panchayatName, name, tName, activeStatus}) => ({
          Block_Name:blockName,
          Panchayat_Name:panchayatName,
          Name: name,
          Tamil_Name: tName,
          Mobile_Number:mobileNo,
          Active: activeStatus ? "Active" : "Inactive",
        }));
    
        // Convert to worksheet
        const worksheet = XLSX.utils.json_to_sheet(formattedData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "GRS ");
    
        // Convert to Excel file and trigger download
        const excelBuffer = XLSX.write(workbook, {
          bookType: "xlsx",
          type: "array",
        });
        const file = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(file, "GRS .xlsx");
      } catch (error) {
        console.error("Error downloading Excel:", error);
      }
    };
      const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    
  const [viewData, setViewData] = useState([]);
  const handleClose = () => {
    setIsViewModalOpen(false);
    setViewData([]);
  };
  const handleViewMotivator = async (data) => {
    try {
console.log(data);

      setViewData(data);
      setIsViewModalOpen(true);
    } catch (error) {
      console.error("Error fetching motivator details:", error);
    }
  };
  return (
    <div className="motivators">
      {loading && <Loading />}
      {!loading &&  (
        <div className="motivators-container box-shadow">
          {alert.visible && (
            <AlertMsg
              message={alert.message}
              type={alert.type}
              onClose={() => setAlert({ ...alert, visible: false })}
            />
          )}
          <div className="container-head p-15">
            <h2>GRS </h2>
            <div className="btns">
              <span className="add-btn" onClick={handleMoveDetails}>
                <IoIosAddCircleOutline />
                <p>Add GRS</p>
              </span>
              <span className="add-btn" onClick={downloadExcel} >
                <PiMicrosoftExcelLogoFill />
                <p>Download Excel </p>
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
                  maxLength={50}
                  id="searchName"
                  placeholder="Search by GRS name"
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
              </div>
              <div className="filter-date">
             
                <select 
                  id="blockSelect" 
                  value={selectedBlockId} 
                  onChange={handleBlockChange}
                  className="f-date"
                >
                  <option value={0}>All Blocks</option>
                  {blocks.map((block) => (
                    <option key={block.id} value={block.id}>
                      {block.name}
                    </option>
                  ))}
                </select>              
                <div className="dropdown-filters">
                <button className="s-btns" onClick={handleSearch}>
                  Search
                </button>
                <button className="clear-filter" onClick={handleClearFilters}>
                  Clear
                </button>
              </div>
              </div> 
          </div>
          <div className="motivators-content" style={{ overflowX: "auto" }}>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th className="w-5">S.NO </th>
                      <th  onClick={() => handleSort("blockName")}
                                                                 style={{ cursor: "pointer" }}>Block Name  {sortAscending ? (
                                                               <RiSortAlphabetAsc />
                                                             ) : (
                                                               <RiSortAlphabetDesc />
                                                             )}</th>
                    <th    onClick={() => handleSort("panchayatName")}
                      style={{ cursor: "pointer" }}>Panchayat Name
                                             {sortAscending ? (
                                                <RiSortAlphabetAsc />
                                              ) : (
                                                <RiSortAlphabetDesc />
                                              )} </th>
                    <th
                       onClick={() => handleSort("name")}
                       style={{ cursor: "pointer" }}
                    >
                     Name{" "}
                      {sortAscending ? (
                        <RiSortAlphabetAsc />
                      ) : (
                        <RiSortAlphabetDesc />
                      )}
                    </th>
                    {/* <th>Tamil Name</th> */}
                    <th>Mobile Number</th>
                    <th>Status</th>
                    {/* <th>Action</th> */}
                  </tr>
                </thead>
                <tbody>
  {getCurrentPageMotivators().length > 0 ? (
    getCurrentPageMotivators().map((item, index) => {
      const serialNumber = (currentPage ) * motivatorsPerPage + (index + 1);

      return (
        <tr key={item.motivatorID}>
          <td className="text-center w-5">{serialNumber}</td>
          <td className="text-left">{item.blockName}</td>

          <td className="text-left">{item.panchayatName}</td>

          <td className="text-left">{item.name}</td>
          {/* <td className="text-left">{item.tname}</td> */}
          <td className="text-left">{item.mobileNo}</td>
          {/* <td className="text-center">
            <p className={item.activeStatus ? "active" : "inactive"}>
              {item.activeStatus ? "Active" : "Inactive"}
            </p>
          </td> */}
          <td className="text-center">
            <LuFileEdit onClick={() => handleEditMotivator(item.motivatorID)} />
            <FaRegTrashCan onClick={() => handleDeleteIconClick(item)} />
            <FaRegEye onClick={() => handleViewMotivator(item)} />
          </td>
        </tr>
      );
    })
  ) : (
    <tr>
      <td colSpan="5" className="text-center">
        No Panchayat Secretaries found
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

      {isModalOpen && (
        <div className="screen">
          <div className="screen-container">
            <div className="add-form-head">
              <h3>Add GRS</h3>
              <span className="close-icon" onClick={toggleModal}>
                <ImCross />
              </span>
            </div>
            <div className="add-forms">
              <div className={`add-form ${errors.name ? "error" : ""}`}>
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={errors.name ? "input-error" : ""}
                />
                {errors.name && (
                  <span className="error-message">{errors.name}</span>
                )}
              </div>
              <div className={`add-form ${errors.tname ? "error" : ""}`}>
                <label htmlFor="name">Tamil Name</label>
                <input
                  type="text"
                  name="tname"
                  value={formData.tname}
                  onChange={handleInputChange}
                  className={errors.tname ? "input-error" : ""}
                />
                {errors.tname && (
                  <span className="error-message">{errors.tname}</span>
                )}
              </div>
              <div className={`add-form ${errors.mobileNo ? "error" : ""}`}>
                <label htmlFor="mobileNo">Mobile No</label>
                <input
                  type="text"
                  name="mobileNo"
                  value={formData.mobileNo}
                  onChange={handleInputChange}
                  className={errors.mobileNo ? "input-error" : ""}
                  maxLength={10} 
                  inputMode="numeric"  
                  pattern="\d*"  
                />
                {errors.mobileNo && (
                  <span className="error-message">{errors.mobileNo}</span>
                )}
              </div>
              <div className={`add-form ${errors.otp ? "error" : ""}`}>
                <label htmlFor="otp">OTP</label>
                <input
                  type="text"
                  name="otp"
                  value={formData.otp}
                  onChange={handleInputChange}
                  className={errors.otp ? "input-error" : ""}
                />
                {errors.otp && (
                  <span className="error-message">{errors.otp}</span>
                )}
              </div>
              <div className={`add-form ${errors.password ? "error" : ""}`}>
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={errors.password ? "input-error" : ""}
                />
                {errors.password && (
                  <span className="error-message">{errors.password}</span>
                )}
              </div>
          
              <div className="btn-container">
                <div className="addforbtns">
                  <div className="btn-cancel" onClick={toggleModal}>
                    Cancel
                  </div>
                  <button
                    className="btn"
                    onClick={handleAddMotivator}
                    disabled={isLoading}
                  >
                    {isLoading ? "Loading..." : "Save"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
 {isViewModalOpen && (
        <div className="screen">
          <div className="screen-container">
            <div className="add-form-head">
              <h3>View GRS</h3>
              <span className="close-icon" onClick={handleClose}>
                <ImCross />
              </span>
            </div>
            <div className="add-forms">
            <div className={`add-form `}>
                <label htmlFor="name">Block Name</label>
                <input
                  type="text"
                  value={viewData.blockName}
                 
                />
              </div>
              <div className={`add-form `}>
                <label htmlFor="name">Panchayat Name</label>
                <input
                  type="text"
                  value={viewData.panchayatName}
                 
                />
              </div>
              <div className={`add-form`}>
                <label htmlFor="name">Secretary Name</label>
                <input
                  type="text"
                  name="name"
                  value={viewData.name}
                 readOnly
                />
            
              </div>
              {/* <div className={`add-form`}>
                <label htmlFor="name">Tamil Name</label>
                <input
                  type="text"
                  name="tname"
                  value={viewData.tName}
                  readOnly
                />              
              </div> */}
              <div className={`add-form `}>
                <label htmlFor="mobileNo">Mobile No</label>
                <input
                  type="tel"
                  name="mobileNo"
                  value={viewData.mobileNo}
                  readOnly
                />
              </div>        
              <div className="add-form">
                <label htmlFor="activeStatus">Active Status:</label>
                <div className="custom-radio-group">
                  <label className="custom-radio-label">
                    <input
                      type="radio"
                      name="activeStatus"
                      value={true}
                      checked={viewData.activeStatus === true}
                      onChange={handleInputChange}
                      className="custom-radio-input"
                    />
                    Active
                  </label>
                  <label className="custom-radio-label">
                    <input
                      type="radio"
                      name="activeStatus"
                      value={false}
                      checked={viewData.activeStatus === false}
                      onChange={handleInputChange}
                      className="custom-radio-input"
                    />
                    Inactive
                  </label>
                  {errors.activeStatus && (
                    <span className="error-message">{errors.activeStatus}</span>
                  )}
                </div>
              </div>
              <div className="btn-container">
                <div className="addforbtns">
                  <div className="btn-cancel" onClick={handleClose}>
                    Cancel
                  </div>
                      </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {isEditModalOpen && (
        <div className="screen">
          <div className="screen-container">
            <div className="add-form-head">
              <h3>Edit GRS</h3>
              <span className="close-icon" onClick={toggleEditModal}>
                <ImCross />
              </span>
            </div>
            <div className="add-forms">
              <div className={`add-form ${errors.name ? "error" : ""}`}>
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={errors.name ? "input-error" : ""}
                />
                {errors.name && (
                  <span className="error-message">{errors.name}</span>
                )}
              </div>
              <div className={`add-form ${errors.tname ? "error" : ""}`}>
                <label htmlFor="name">Tamil Name</label>
                <input
                  type="text"
                  name="tname"
                  value={formData.tname}
                  onChange={handleInputChange}
                  className={errors.tname ? "input-error" : ""}
                />
                {errors.tname && (
                  <span className="error-message">{errors.tname}</span>
                )}
              </div>
              <div className={`add-form ${errors.mobileNo ? "error" : ""}`}>
                <label htmlFor="mobileNo">Mobile No</label>
                <input
                  type="tel"
                  name="mobileNo"
                  value={formData.mobileNo}
                  onChange={handleInputChange}
                  className={errors.mobileNo ? "input-error" : ""}
                />
                {errors.mobileNo && (
                  <span className="error-message">{errors.mobileNo}</span>
                )}
              </div>
              <div className={`add-form ${errors.otp ? "error" : ""}`}>
                <label htmlFor="otp">OTP</label>
                <input
                  type="text"
                  name="otp"
                  value={formData.otp}
                  onChange={handleInputChange}
                  className={errors.otp ? "input-error" : ""}
                />
                {errors.otp && (
                  <span className="error-message">{errors.otp}</span>
                )}
              </div>
              <div className={`add-form ${errors.password ? "error" : ""}`}>
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={errors.password ? "input-error" : ""}
                />
                {errors.password && (
                  <span className="error-message">{errors.password}</span>
                )}
              </div>
              <div className="add-form">
                <label htmlFor="activeStatus">Active Status:</label>
                <div className="custom-radio-group">
                  <label className="custom-radio-label">
                    <input
                      type="radio"
                      name="activeStatus"
                      value={true}
                      checked={formData.activeStatus === true}
                      onChange={handleInputChange}
                      className="custom-radio-input"
                    />
                    Active
                  </label>
                  <label className="custom-radio-label">
                    <input
                      type="radio"
                      name="activeStatus"
                      value={false}
                      checked={formData.activeStatus === false}
                      onChange={handleInputChange}
                      className="custom-radio-input"
                    />
                    Inactive
                  </label>
                  {errors.activeStatus && (
                    <span className="error-message">{errors.activeStatus}</span>
                  )}
                </div>
              </div>
              <div className="btn-container">
                <div className="addforbtns">
                  <div className="btn-cancel" onClick={toggleEditModal}>
                    Cancel
                  </div>
                  <button
                    className="btn"
                    onClick={handleSaveEditMotivator}
                    disabled={isLoading}
                  >
                    {isLoading ? "Loading..." : "Save"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="screen">
          <div className="screen-container delete-popup">
            <h2>Are you sure you want to delete?</h2>
            <p>This action is permanent and cannot be undone.</p>
            <button
              onClick={handleDeleteMotivator}
              className="delete btn"
              disabled={isLoading}
            >
              {isLoading ? "Deleting..." : "Yes, Delete"}
            </button>
            <button className="btn-cancel" onClick={toggleDeleteModal}>
              No, Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GRS;