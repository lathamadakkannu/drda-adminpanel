import React, { useEffect, useState } from "react";
import { IoIosAddCircleOutline } from "react-icons/io";
import { FaSearch } from "react-icons/fa";
import { LuFileEdit } from "react-icons/lu";
import { FaRegTrashCan } from "react-icons/fa6";
import { ImCross } from "react-icons/im";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { RiSortAlphabetAsc, RiSortAlphabetDesc } from "react-icons/ri";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
import Pagination from "../../utils/Pagination";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Loading from "../../components/Loading/Loading";
import {
  createHabitation,
  deleteHabitation,
  fetchHabitations,
  fetchHabitationById,
  updateHabitation,
  fetchPanchayats,
  fetchHabitationByBlockAndPanchayatID,
  fetchBlocks,
  fetchPanchayatByBlockId,
} from "../../services/api";
import { useHistory } from "react-router-dom/cjs/react-router-dom";

const Habitation = () => {
  const history = useHistory();
  const [habitations, setHabitations] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState(0);
  const [selectedPanchayatId, setSelectedPanchayatId] = useState(0);
  const [panchayat, setPanchayat] = useState([]);
  const [blocks, setBlocks] = useState([]);
  
  // Modal states for add, edit, and delete actions
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [habitationToDelete, setHabitationToDelete] = useState(null);

  // States for form data and validation errors
  const [formData, setFormData] = useState({
    id: 0,
    panchayatId: 0,
    name: "",
    tname: "",
    activeStatus: true,
  });
  const [errors, setErrors] = useState({
    panchayatId: "",
    name: "",
    tname: "",
    activeStatus: "",
  });

  // Other UI states
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const habitationsPerPage = 15;
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" });

  // Validate the form data
  const validateForm = () => {
    let formErrors = {
      panchayatId: "", name: "", tname: "",
      activeStatus: ""
    };
    let valid = true;

    if (formData.panchayatId === 0) {
      formErrors.panchayatId = "Please select a Panchayat";
      valid = false;
    }
    if (formData.name.trim() === "") {
      formErrors.name = "Habitation name is required";
      valid = false;
    }

    if (formData.tname.trim() === "") {
      formErrors.tname = "Habitation name is required";
      valid = false;
    }
    // activeStatus is a boolean and assumed always set

    setErrors(formErrors);
    return valid;
  };

  // Fetch the list of habitations
  const fetchHabitationData = async () => {
    setLoading(true);
    try {
      const response = await fetchHabitationByBlockAndPanchayatID(selectedBlockId, selectedPanchayatId);
      setHabitations(response.data);
    } catch (error) {
      console.error("Error fetching habitations:", error);
    } finally {
      setLoading(false);
    }
  };
  
  const fetchBlocksData = async () => {
    try {
      const response = await fetchBlocks();
      setBlocks(response.data);
    } catch (error) {
      console.error("Error fetching blocks:", error);
    }
  };
  
  const fetchPanchayatData = async () => {
    try {
      const response = await fetchPanchayatByBlockId(selectedBlockId);
      setPanchayat(response.data);
    } catch (error) {
      console.error("Error fetching panchayats:", error);
    }
  };
  
  // Fetch the list of panchayats (for the dropdown in the form)
  const fetchPanchayatsData = async () => {
    try {
      const response = await fetchPanchayats();
      setPanchayats(response.data);
    } catch (error) {
      console.error("Error fetching panchayats:", error);
    }
  };
  
  useEffect(() => {
    fetchPanchayatData(selectedBlockId);
  }, [selectedBlockId]);
  
  useEffect(() => {
    fetchPanchayatsData();
    fetchHabitationData();
    fetchBlocksData();
  }, []);

  const handleBlockChange = (e) => {
    const blockId = parseInt(e.target.value);
    setSelectedBlockId(blockId);
    setSelectedPanchayatId(0);
  };

  const handlePanchayatChange = (e) => {
    const panchayatId = parseInt(e.target.value);
    setSelectedPanchayatId(panchayatId);
  };
  
  // Modal togglers that also reset form data and errors when closing
  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
    if (isModalOpen) {
      setFormData({
        id: 0,
        panchayatId: 0,
        name: "",
        tname: "",
        activeStatus: true,
      });
      setErrors({ panchayatId: "", name: "", tname: "", activeStatus: "" });
    }
  };
  
  const handleClearFilters = () => {
    setSelectedBlockId(0);
    setSelectedPanchayatId(0);
    setSearchTerm("");
    fetchHabitationData();
  };
  
  const toggleEditModal = () => {
    setIsEditModalOpen(!isEditModalOpen);
    if (isEditModalOpen) {
      setFormData({
        id: 0,
        panchayatId: 0,
        name: "",
        tname: "",
        activeStatus: true,
      });
      setErrors({ panchayatId: "", name: "", tname: "", activeStatus: "" });
      fetchHabitationData();
    }
  };

  const toggleDeleteModal = () => {
    setIsDeleteModalOpen(!isDeleteModalOpen);
    if (!isDeleteModalOpen) {
      setHabitationToDelete(null);
    }
  };

  // Handle input changes in both add and edit forms
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;
    if (name === "activeStatus") {
      newValue = value === "true";
    }
    if (name === "panchayatId") {
      newValue = Number(value);
    }
    setFormData({
      ...formData,
      [name]: newValue,
    });
    setErrors({
      ...errors,
      [name]: "",
    });
  };

  // Handle search term updates and reset the current page
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(0);
  };
  
  const handleSearch = () => {
    fetchHabitationData();
  };

  const [sortField, setSortField] = useState("blockName"); // Default sorting by blockName
  const [sortAscending, setSortAscending] = useState(true);
  
  const handleSort = (field) => {
    if (sortField === field) {
      setSortAscending(!sortAscending); // Toggle sorting order
    } else {
      setSortField(field); // Set new sorting field
      setSortAscending(true); // Default to ascending order
    }
  };
  
  // Filter and sort habitations based on the search term and sorting order
  const filteredHabitations = habitations
    .filter(
      (habitation) =>
        (habitation.habitationName &&
          habitation.habitationName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (habitation.panchayatName &&
          habitation.panchayatName.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      const fieldA = a[sortField] || ""; // Handle missing values
      const fieldB = b[sortField] || "";

      return sortAscending ? fieldA.localeCompare(fieldB) : fieldB.localeCompare(fieldA);
    });

  // Pagination calculations
  const pageCount = Math.ceil(filteredHabitations.length / habitationsPerPage);
  const getCurrentPageHabitations = () => {
    const startIndex = currentPage * habitationsPerPage;
    return filteredHabitations.slice(startIndex, startIndex + habitationsPerPage);
  };

  // Reset the form and close any open modals
  const handleCancel = () => {
    setFormData({
      id: 0,
      panchayatId: 0,
      name: "",
      tname: "",
      activeStatus: true,
    });
    setIsModalOpen(false);
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
    setHabitationToDelete(null);
    setErrors({
      panchayatId: "", name: "", tname: "",
      activeStatus: ""
    });
  };

  // Create a new habitation record
  const handleAddHabitation = async () => {
    if (!validateForm()) return;
    setIsModalOpen(false);
    setLoading(true);
    try {
      const response = await createHabitation(formData);
      setAlert({
        visible: true,
        message: "Habitation added successfully!",
        type: "success",
      });
      handleCancel();
      fetchHabitationData();
    } catch (error) {
      console.error("Error adding habitation:", error);
      setAlert({
        visible: true,
        message: "Error adding habitation. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Load a habitation's details for editing
  const handleEditHabitation = async (id) => {
    setLoading(true);
    try {
      const response = await fetchHabitationById(id);
      // Check if response.data exists and has the expected properties
      if (response && response.data) {
        // Map the received data to the form format we need
        const habData = {
          id: response.data.id || 0,
          panchayatId: response.data.panchayatId || 0,
          name: response.data.name || "",
          tname: response.data.tname || "",
          activeStatus: response.data.activeStatus !== undefined ? response.data.activeStatus : true,
        };
        setFormData(habData);
        setIsEditModalOpen(true);
      } else {
        console.error("Invalid response format:", response);
        setAlert({
          visible: true,
          message: "Error fetching habitation details. Invalid data format.",
          type: "error",
        });
      }
    } catch (error) {
      console.error("Error fetching habitation details:", error);
      setAlert({
        visible: true,
        message: "Error fetching habitation details. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Save the edited habitation details
  const handleSaveEditHabitation = async () => {
    if (!validateForm()) return;
    setIsEditModalOpen(false);
    setLoading(true);
    try {
      const response = await updateHabitation(formData.id, formData);
      setAlert({
        visible: true,
        message: "Habitation updated successfully!",
        type: "success",
      });
      handleCancel();
      fetchHabitationData();
    } catch (error) {
      console.error("Error updating habitation:", error);
      setAlert({
        visible: true,
        message: "Error updating habitation. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Delete a habitation record
  const handleDeleteHabitation = async () => {
    if (!habitationToDelete || !habitationToDelete.habitationID) {
      setAlert({
        visible: true,
        message: "Invalid habitation selected for deletion.",
        type: "error",
      });
      return;
    }
    
    setIsDeleteModalOpen(false);
    setLoading(true);
    try {
      await deleteHabitation(habitationToDelete.habitationID);
      setAlert({
        visible: true,
        message: "Habitation deleted successfully!",
        type: "success",
      });
      handleCancel();
      fetchHabitationData();
    } catch (error) {
      console.error("Error deleting habitation:", error);
      setAlert({
        visible: true,
        message: "Error deleting habitation. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Open the delete confirmation modal
  const handleDeleteIconClick = (habitation) => {
    setHabitationToDelete(habitation);
    setIsDeleteModalOpen(true);
  };

  const AddExcel = () => {
    history.push("/excel-habitation");
  };
  
  const downloadExcel = async () => {
    try {
      const response = await fetchHabitationByBlockAndPanchayatID(0, 0);     
      const data = response.data;
  
      // Format the data for Excel
      const formattedData = data.map(({ habitationName, panchayatName, blockName }) => ({
        Block_Name: blockName,
        Panchayat_Name: panchayatName,
        Habitation_Name: habitationName
      }));
  
      // Convert to worksheet
      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Habitation");
  
      // Convert to Excel file and trigger download
      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });
      const file = new Blob([excelBuffer], { type: "application/octet-stream" });
      saveAs(file, "Habitation.xlsx");
    } catch (error) {
      console.error("Error downloading Excel:", error);
    }
  };
  
  return (
    <div className="habitations">
      {loading && <Loading />}
      {!loading && (
        <div className="habitations-container box-shadow">
          {alert.visible && (
            <AlertMsg
              message={alert.message}
              type={alert.type}
              onClose={() => setAlert({ ...alert, visible: false })}
            />
          )}
          <div className="container-head p-15">
            <h2>Habitations</h2>
            <div className="btns">
              <span className="add-btn" onClick={toggleModal}>
                <IoIosAddCircleOutline />
                <p>Add Habitation</p>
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
                id="searchName"
                placeholder="Search by Habitation"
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
              <select 
                id="panchayatSelect" 
                value={selectedPanchayatId} 
                onChange={handlePanchayatChange}
                className="f-date"
                disabled={selectedBlockId === 0}
              >
                <option value={0}>All Panchayats</option>
                {panchayat.map((panchayat) => (
                  <option key={panchayat.id} value={panchayat.id}>
                    {panchayat.name}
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
          <div className="habitations-content" style={{ overflowX: "auto" }}>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th className="w-5">S.NO </th>
                    <th onClick={() => handleSort("blockName")} style={{ cursor: "pointer" }}>
                      Block Name
                      {sortField === "blockName" && (sortAscending ? <RiSortAlphabetAsc /> : <RiSortAlphabetDesc />)}
                    </th>
                    <th onClick={() => handleSort("panchayatName")} style={{ cursor: "pointer" }}>
                      Panchayat
                      {sortField === "panchayatName" && (sortAscending ? <RiSortAlphabetAsc /> : <RiSortAlphabetDesc />)}
                    </th>
                    <th onClick={() => handleSort("habitationName")} style={{ cursor: "pointer" }}>
                      Habitation
                      {sortField === "habitationName" && (sortAscending ? <RiSortAlphabetAsc /> : <RiSortAlphabetDesc />)}
                    </th>
                    <th>Habitation (Tamil)</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {getCurrentPageHabitations().length > 0 ? (
                    getCurrentPageHabitations().map((habitation, index) => {
                      const serialNumber = (currentPage) * habitationsPerPage + index + 1;
                      return (
                        <tr key={habitation.habitationID || index}>
                          <td className="text-center">{serialNumber}</td>
                          <td className="text-left">{habitation.blockName}</td>          
                          <td className="text-left">{habitation.panchayatName}</td>          
                          <td className="text-left">{habitation.habitationName}</td>
                          <td className="text-left">{habitation.habitationTName}</td>
                          <td className="text-center">
                            <LuFileEdit onClick={() => handleEditHabitation(habitation.habitationID)} />
                            <FaRegTrashCan onClick={() => handleDeleteIconClick(habitation)} />
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center">No habitations found</td>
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

      {/* Add Habitation Modal */}
      {isModalOpen && (
        <div className="screen">
          <div className="screen-container">
            <div className="add-form-head">
              <h3>Add Habitation</h3>
              <span className="close-icon" onClick={toggleModal}>
                <ImCross />
              </span>
            </div>
            <div className="add-forms">
              <div className={`add-form ${errors.panchayatId ? "error" : ""}`}>
                <label htmlFor="panchayatId">Panchayat</label>
                <select
                  name="panchayatId"
                  value={formData.panchayatId}
                  onChange={handleInputChange}
                >
                  <option value={0}>Select Panchayat</option>
                  {panchayats.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                {errors.panchayatId && (
                  <span className="error-message">{errors.panchayatId}</span>
                )}
              </div>
              <div className={`add-form ${errors.name ? "error" : ""}`}>
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  name="name"
                  maxLength={100}
                  value={formData.name}
                  onChange={handleInputChange}
                  className={errors.name ? "input-error" : ""}
                />
                {errors.name && (
                  <span className="error-message">{errors.name}</span>
                )}
              </div>

              <div className={`add-form ${errors.tname ? "error" : ""}`}>
                <label htmlFor="tname">Tamil Name</label>
                <input
                  type="text"
                  name="tname"
                  maxLength={100}
                  value={formData.tname}
                  onChange={handleInputChange}
                  className={errors.tname ? "input-error" : ""}
                />
                {errors.tname && (
                  <span className="error-message">{errors.tname}</span>
                )}
              </div>
              <div className="btn-container">
                <div className="addforbtns">
                  <div className="btn-cancel" onClick={toggleModal}>
                    Cancel
                  </div>
                  <button
                    className="btn"
                    onClick={handleAddHabitation}
                    disabled={loading}
                  >
                    {loading ? "Loading..." : "Save"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Habitation Modal */}
      {isEditModalOpen && (
        <div className="screen">
          <div className="screen-container">
            <div className="add-form-head">
              <h3>Edit Habitation</h3>
              <span className="close-icon" onClick={toggleEditModal}>
                <ImCross />
              </span>
            </div>
            <div className="add-forms">
              <div className="add-form">
                <label htmlFor="panchayatId">Panchayat</label>
                <select
                  name="panchayatId"
                  value={formData.panchayatId}
                  onChange={handleInputChange}
                >
                  <option value={0}>Select Panchayat</option>
                  {panchayats.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                {errors.panchayatId && (
                  <span className="error-message">{errors.panchayatId}</span>
                )}
              </div>
              <div className="add-form">
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  name="name"
                  maxLength={100}
                  value={formData.name}
                  onChange={handleInputChange}
                  className={errors.name ? "input-error" : ""}
                />
                {errors.name && (
                  <span className="error-message">{errors.name}</span>
                )}
              </div>

              <div className={`add-form ${errors.tname ? "error" : ""}`}>
                <label htmlFor="tname">Tamil Name</label>
                <input
                  type="text"
                  name="tname"
                  maxLength={100}
                  value={formData.tname}
                  onChange={handleInputChange}
                  className={errors.tname ? "input-error" : ""}
                />
                {errors.tname && (
                  <span className="error-message">{errors.tname}</span>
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
                    onClick={handleSaveEditHabitation}
                    disabled={loading}
                  >
                    {loading ? "Loading..." : "Save"}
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
              onClick={handleDeleteHabitation}
              className="delete btn"
              disabled={loading}
            >
              {loading ? "Deleting..." : "Yes, Delete"}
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

export default Habitation;