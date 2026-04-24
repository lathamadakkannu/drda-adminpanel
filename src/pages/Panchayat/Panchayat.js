import React, { useEffect, useState } from "react";
import { IoIosAddCircleOutline } from "react-icons/io";
import { FaSearch } from "react-icons/fa";
import { LuFileEdit } from "react-icons/lu";
import { FaRegTrashCan } from "react-icons/fa6";
import { ImCross } from "react-icons/im";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Pagination from "../../utils/Pagination";
import {
  createPanchayat,
  deletePanchayat,
  fetchPanchayatById,
  updatePanchayat,
  fetchBlocks,
  fetchPanchayatByBlockId, // Imported fetchBlocks for getting block data
} from "../../services/api";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Loading from "../../components/Loading/Loading";
import { RiSortAlphabetAsc, RiSortAlphabetDesc } from "react-icons/ri";
import { useHistory } from "react-router-dom/cjs/react-router-dom";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
const Panchayat = () => {
  const history = useHistory();
  const [panchayat, setPanchayat] = useState([]);
  const [blocks, setBlocks] = useState([]); // State for block list
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [newname, setNewname] = useState("");
  const [editBlock, setEditBlock] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viewBlockDetails, setViewBlockDetails] = useState(null);
  const [blockToDelete, setBlockToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const blocksPerPage = 15;
  const [selectedBlockId, setSelectedBlockId] = useState(0);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    id: 0,
    blockId: "", // New blockId field
    name: "",
    tname: "",
    activeStatus: true,
  });
  const [errors, setErrors] = useState({
    id: 0,
    blockId: "",
    name: "",
    tname: "",
    activeStatus: "",
  });
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" });

  // Validation function now checks that a block is selected.
  const validateForm = () => {
    let formErrors = { blockId: "", name: "", tname: "", activeStatus: "" };
    let valid = true;

    if (!formData.blockId) {
      formErrors.blockId = "Please select a block";
      valid = false;
    }

    if (formData.name.trim() === "") {
      formErrors.name = "Panchayat name is required";
      valid = false;
    }

    if (formData.tname.trim() === "") {
      formErrors.tname = "Panchayat name is required";
      valid = false;
    }

    if (formData.activeStatus === null || formData.activeStatus === undefined) {
      formErrors.activeStatus = "Please select a status";
      valid = false;
    }

    setErrors(formErrors);
    return valid;
  };

  const fetchPanchayat = async () => {
    setLoading(true);
    try {
      const response = await fetchPanchayatByBlockId(selectedBlockId);
      setPanchayat(response.data);
    } catch (error) {
      console.error("Error fetching panchayat data:", error);
    } finally {
      setLoading(false);
    }
  };

  // New function to fetch the list of blocks.
  const fetchBlockList = async () => {
    try {
      const response = await fetchBlocks();
      setBlocks(response.data);
    } catch (error) {
      console.error("Error fetching blocks:", error);
    }
  };

  useEffect(() => {
    fetchPanchayat(selectedBlockId);
    fetchBlockList(); // Fetch blocks on mount
  }, [selectedBlockId]);

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);

    // Reset form data and errors when closing the modal
    if (isModalOpen) {
      setFormData({
        id: 0,
        blockId: "",
        name: "",
        tname: "",
        activeStatus: true,
      });
      setErrors({
        blockId: "",
        name: "",
        tname: "",
        activeStatus: "",
      });
    }
  };

  const toggleEditModal = () => {
    setIsEditModalOpen(!isEditModalOpen);

    // Reset form data and errors when closing the modal
    if (isEditModalOpen) {
      setFormData({
        id: 0,
        blockId: "",
        name: "",
        tname: "",
        activeStatus: true,
      });
      setErrors({
        blockId: "",
        name: "",
        tname: "",
        activeStatus: "",
      });
      fetchPanchayat();
    }
  };

  const toggleDeleteModal = () => {
    setIsDeleteModalOpen(!isDeleteModalOpen);
    setBlockToDelete(null);
  };

  // Update handleInputChange to also convert blockId if needed.
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;
    if (name === "activeStatus") {
      newValue = value === "true";
    } else if (name === "blockId") {
      // You may convert to Number if required: Number(value)
      newValue = value;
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

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(0);
  };
  const [sortField, setSortField] = useState("blockName"); // Default sorting by name
  const [sortAscending, setSortAscending] = useState(true);
  
  const handleSort = (field) => {
    if (sortField === field) {
      setSortAscending(!sortAscending); // Toggle sorting order if same field
    } else {
      setSortField(field); // Set new field to sort
      setSortAscending(true); // Default to ascending order
    }
  };
  
  const filteredBlocks = panchayat
  .filter(
    (block) =>
      (block.name && block.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (block.tname && block.tname.toLowerCase().includes(searchTerm.toLowerCase()))
  )
  .sort((a, b) => {
    const fieldA = a[sortField] || ""; // Handle missing values
    const fieldB = b[sortField] || "";
    
    return sortAscending ? fieldA.localeCompare(fieldB) : fieldB.localeCompare(fieldA);
  
  });


  const pageCount = Math.ceil(filteredBlocks.length / blocksPerPage);

  const getCurrentPageBlocks = () => {
    const startIndex = currentPage * blocksPerPage;
    const endIndex = startIndex + blocksPerPage;
    return filteredBlocks.slice(startIndex, endIndex);
  };

  const handleCancel = () => {
    setFormData({
      id: 0,
      blockId: "",
      name: "",
      tname: "",
      activeStatus: true,
    });
    setIsEditModalOpen(false);
    setIsModalOpen(false);
    setIsDeleteModalOpen(false);
    setBlockToDelete(null);
    setErrors({
      blockId: "",
      name: "",
      tname: "",
      activeStatus: "",
    });
  };

  const handleAddBlock = async () => {
    const isValid = validateForm();
    if (!isValid) return;
    setIsModalOpen(false);
    setLoading(true);
    try {
      const response = await createPanchayat(formData);
      console.log(response.data);
      setAlert({
        visible: true,
        message: "Panchayat added successfully!",
        type: "success",
      });
      handleCancel();
      fetchPanchayat();
    } catch (error) {
      console.error("Error adding block:", error);
      setAlert({
        visible: true,
        message: "Error adding panchayat. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditBlock = async (id) => {
    try {
      const response = await fetchPanchayatById(id);
      setFormData(response.data);
      setIsEditModalOpen(true);
    } catch (error) {
      console.error("Error fetching panchayat details:", error);
    }
  };

  const handleSaveEditBlock = async () => {
    if (!validateForm()) {
      return;
    }
    setIsEditModalOpen(false);
    setLoading(true);
    try {
      const response = await updatePanchayat(formData.id, formData);
      console.log(response.data);
      setAlert({
        visible: true,
        message: "Panchayat updated successfully!",
        type: "success",
      });
      handleCancel();
      fetchPanchayat();
    } catch (error) {
      console.error("Error updating panchayat:", error);
      setAlert({
        visible: true,
        message: "Error updating panchayat. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBlock = async () => {
    if (!blockToDelete) return;
    setIsDeleteModalOpen(false);
    setLoading(true);
    try {
      await deletePanchayat(blockToDelete.id);
      handleCancel();
      setAlert({
        visible: true,
        message: "Panchayat deleted successfully!",
        type: "success",
      });
      fetchPanchayat();
    } catch (error) {
      console.error("Error deleting Panchayat:", error);
      setAlert({
        visible: true,
        message: "Error deleting panchayat. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteIconClick = (block) => {
    setBlockToDelete(block);
    setIsDeleteModalOpen(true);
  };

  const AddExcel = () => {
    history.push("/excel-panchayat");
  };
  
  const handleBlockChange = (e) => {
    const blockId = parseInt(e.target.value);
    setSelectedBlockId(blockId);
  };
const downloadExcel = async () => {
    try {
      const response = await fetchPanchayatByBlockId(0);     
      const data = response.data;
  
      // Format the data for Excel
      const formattedData = data.map(({ id, name, tname,blockId, activeStatus }) => ({
        Name: name,
        Tamil_Name: tname,
        Block_Id:blockId,
        Active: activeStatus ? "Active" : "Inactive",
      }));
  
      // Convert to worksheet
      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Panchayat");
  
      // Convert to Excel file and trigger download
      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });
      const file = new Blob([excelBuffer], { type: "application/octet-stream" });
      saveAs(file, "Panchayat.xlsx");
    } catch (error) {
      console.error("Error downloading Excel:", error);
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
            <h2>Panchayat</h2>
            <div className="btns">
              <span className="add-btn" onClick={toggleModal}>
                <IoIosAddCircleOutline />
                <p>Add Panchayat</p>
              </span>
              {/* <span className="add-btn" onClick={AddExcel}>
                <IoIosAddCircleOutline />
                <p>Upload Excel</p>
              </span> */}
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
                placeholder="Search by Panchayat"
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
            </div>
          </div>
          <div className="houseState-content" style={{ overflowX: "auto" }}>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
   <th className="w-5">S.NO </th>
   <th
                     onClick={() => handleSort("blockName")} 
                      style={{ cursor: "pointer" }}
                    >
                      Block Name{" "}
                      {sortAscending ? (
                        <RiSortAlphabetAsc />
                      ) : (
                        <RiSortAlphabetDesc />
                      )}
                    </th>
                    <th
                      onClick={() => handleSort("name")}
                      style={{ cursor: "pointer" }}
                    >
                      Panchayat{" "}
                      {sortAscending ? (
                        <RiSortAlphabetAsc />
                      ) : (
                        <RiSortAlphabetDesc />
                      )}
                    </th>
                    {/* <th>Panchayat (Tamil) </th> */}
                    <th>Habitation Count </th>

                    {/* <th>Status</th> */}
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
  {getCurrentPageBlocks().length > 0 ? (
    getCurrentPageBlocks().map((item, index) => {
      const serialNumber = (currentPage ) * blocksPerPage + index + 1;
      return (
        <tr key={item.id || index}>
          <td className="text-center">{serialNumber}</td> {/* Serial Number */}
          <td className="text-left">{item.blockName}</td>

          <td className="text-left">{item.name}</td>
          {/* <td className="text-left">{item.tname}</td> */}
          <td className="text-center">{item.habitationCount}</td>

          {/* <td className="text-center">
            <p className={item.activeStatus ? "active" : "inactive"}>
              {item.activeStatus ? "Active" : "Inactive"}
            </p>
          </td> */}
          <td className="text-center">
            {/* Uncomment if view functionality is needed */}
            {/* <GrView onClick={() => handleViewBlock(item.id)} />{" "} */}
            <LuFileEdit onClick={() => handleEditBlock(item.id)} />
            <FaRegTrashCan onClick={() => handleDeleteIconClick(item)} />
          </td>
        </tr>
      );
    })
  ) : (
    <tr>
      <td colSpan="5" className="text-center">No blocks found</td>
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

      {/* Add Block Modal */}
      {isModalOpen && (
        <div className="screen">
          <div className="screen-container">
            <div className="add-form-head">
              <h3>Add Panchayat</h3>
              <span className="close-icon" onClick={toggleModal}>
                <ImCross />
              </span>
            </div>
            <div className="add-forms">

              <div className={`add-form ${errors.blockId ? "error" : ""}`}>
                <label htmlFor="blockId">Block</label>
                <select
                  name="blockId"
                  id="blockId"
                  value={formData.blockId}
                  onChange={handleInputChange}
                  className={errors.blockId ? "input-error" : ""}
                >
                  <option value="">Select Block</option>
                  {blocks.map((block) => (
                    <option key={block.id} value={block.id}>
                      {block.name}
                    </option>
                  ))}
                </select>
                {errors.blockId && (
                  <span className="error-message">{errors.blockId}</span>
                )}
              </div>
              {/* Input for Panchayat Name */}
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
              </div>

              <div className={`add-form ${errors.tname ? "error" : ""}`}>
                <label htmlFor="name">Tamil Name</label>
                <input
                  type="text"
                  name="tname"
                  maxLength={100}
                  value={formData.tname}
                  onChange={handleInputChange}
                  className={errors.tname ? "input-error" : ""}
                />
              </div>

              <div className="btn-container">
                <div className="addforbtns">
                  <div className="btn-cancel" onClick={toggleModal}>
                    Cancel
                  </div>
                  <button
                    className="btn"
                    onClick={handleAddBlock}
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

      {/* Edit Panchayat Modal */}
      {isEditModalOpen && (
        <div className="screen">
          <div className="screen-container">
            <div className="add-form-head">
              <h3>Edit Panchayat</h3>
              <span className="close-icon" onClick={toggleEditModal}>
                <ImCross />
              </span>
            </div>
            <div className="add-forms">
              {/* Select Box for Block */}
              <div className={`add-form ${errors.blockId ? "error" : ""}`}>
                <label htmlFor="blockId">Block</label>
                <select
                  name="blockId"
                  id="blockId"
                  value={formData.blockId}
                  onChange={handleInputChange}
                  className={errors.blockId ? "input-error" : ""}
                >
                  <option value="">Select Block</option>
                  {blocks.map((block) => (
                    <option key={block.id} value={block.id}>
                      {block.name}
                    </option>
                  ))}
                </select>
                {errors.blockId && (
                  <span className="error-message">{errors.blockId}</span>
                )}
              </div>
              {/* Name Input */}
              <div className={`add-form ${errors.name ? "error" : ""}`}>
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  maxLength={100}
                  value={formData.name}
                  onChange={handleInputChange}
                  className={errors.name ? "input-error" : ""}
                />
              </div>

              <div className={`add-form ${errors.tname ? "error" : ""}`}>
                <label htmlFor="name">Tamil Name</label>
                <input
                  type="text"
                  name="tname"
                  maxLength={100}
                  value={formData.tname}
                  onChange={handleInputChange}
                  className={errors.tname ? "input-error" : ""}
                />
              </div>
              {/* Active Status */}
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
                    onClick={handleSaveEditBlock}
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

      {isDeleteModalOpen && (
        <div className="screen">
          <div className="screen-container delete-popup">
            <h2>Are you sure you want to delete?</h2>
            <p>This action is permanent and cannot be undone.</p>

            <button
              onClick={handleDeleteBlock}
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

export default Panchayat;
