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
  createStreet,
  deleteStreets,
  fetchStreetsById,
  fetchStreets,
  updateStreets,
  API_URL,
  fetchPanchayatByBlockId,
  fetchMotivatorByRoleID,
  fetchHabitations,
  fetchPanchayats,
} from "../../services/api";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Loading from "../../components/Loading/Loading";
import { RiSortAlphabetAsc, RiSortAlphabetDesc } from "react-icons/ri";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
import { useHistory } from "react-router-dom/cjs/react-router-dom";

const Street = () => {
  const history = useHistory();
  const [streets, setStreets] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [streetToDelete, setStreetToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const streetsPerPage = 15;
  const [loading, setLoading] = useState(false);
  const [panchayat, setPanchayat] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [habitations, setHabitations] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState(0);
  const [selectedPanchayatId, setSelectedPanchayatId] = useState(0);
  const [selectedHabitationId, setSelectedHabitationId] = useState(0);

  const [formData, setFormData] = useState({
    id: 0,
    blockId: 0,
    panchayatId: 0,
    habitationId: 0,
    name: "",
    tName: "",
    activeStatus: true,
  });

  const [errors, setErrors] = useState({
    name: "",
    tName: "",
    blockId: "",
    panchayatId: "",
    habitationId: "",
  });

  const [alert, setAlert] = useState({ visible: false, message: "", type: "" });

  const validateForm = () => {
    let formErrors = {
      name: "",
      tName: "",
      blockId: "",
      panchayatId: "",
      habitationId: "",
    };
    let valid = true;

    if (formData.name.trim() === "") {
      formErrors.name = "Name is required";
      valid = false;
    }

    if (formData.tName.trim() === "") {
      formErrors.tName = "Tamil Name is required";
      valid = false;
    }

    if (formData.blockId === 0) {
      formErrors.blockId = "Block is required";
      valid = false;
    }

    if (formData.panchayatId === 0) {
      formErrors.panchayatId = "Panchayat is required";
      valid = false;
    }

    if (formData.habitationId === 0) {
      formErrors.habitationId = "Habitation is required";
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
      const response = await fetchPanchayatByBlockId(blockId);
      setPanchayats(response.data || []);
    } catch (error) {
      console.error("Error fetching panchayats:", error);
      setPanchayats([]);
    }
  };

  const fetchHabitations = async (panchayatId) => {
    try {
      const response = await fetch(
        `${API_URL}/Habitations?panchayatId=${panchayatId}`
      );
      const data = await response.json();
      setHabitations(data || []);
    } catch (error) {
      console.error("Error fetching habitations:", error);
      setHabitations([]);
    }
  };

  const fetchStreetsData = async () => {
    setLoading(true);
    try {
      const response = await fetchStreets();
      setStreets(response.data || []);
    } catch (error) {
      console.error("Error fetching streets data:", error);
      setStreets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlocks();
    fetchStreetsData();
  }, []);

  const handleViewClick = (streetId) => {
    history.push(`/street-view/${streetId}`);
  };

  useEffect(() => {
    if (selectedBlockId > 0) {
      fetchPanchayats(selectedBlockId);
    } else {
      setPanchayats([]);
      setSelectedPanchayatId(0);
    }
  }, [selectedBlockId]);

  const handleBlockChange = (e) => {
    const blockId = parseInt(e.target.value);
    setSelectedBlockId(blockId);
    setSelectedPanchayatId(0); // Reset panchayat when block changes
    setSelectedHabitationId(0); // Reset habitation when block changes

    // Fetch panchayats for the selected block
    if (blockId > 0) {
      fetchPanchayats(blockId);
    } else {
      setPanchayats([]);
    }
  };

  const handlePanchayatChange = (e) => {
    const panchayatId = parseInt(e.target.value);
    setSelectedPanchayatId(panchayatId);
    setSelectedHabitationId(0); // Reset habitation when panchayat changes

    // Fetch habitations for the selected panchayat
    if (panchayatId > 0) {
      fetchHabitations(panchayatId);
    } else {
      setHabitations([]);
    }
  };

  const handleHabitationChange = (e) => {
    const habitationId = parseInt(e.target.value);
    setSelectedHabitationId(habitationId);
  };

  const handleSearch = () => {
    setLoading(true);
    try {
      // First fetch all streets if needed (or use existing streets state)
      fetchStreets().then((response) => {
        let filtered = response.data || [];

        // Apply block filter if selected
        if (selectedBlockId > 0) {
          filtered = filtered.filter(
            (street) => street.blockId === selectedBlockId
          );
        }

        // Apply panchayat filter if selected
        if (selectedPanchayatId > 0) {
          filtered = filtered.filter(
            (street) => street.panchayatId === selectedPanchayatId
          );
        }

        // Apply habitation filter if selected
        if (selectedHabitationId > 0) {
          filtered = filtered.filter(
            (street) => street.habitationId === selectedHabitationId
          );
        }

        // Apply search term filter if provided
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          filtered = filtered.filter(
            (street) =>
              (street.name && street.name.toLowerCase().includes(term)) ||
              (street.habitationName &&
                street.habitationName.toLowerCase().includes(term))
          );
        }

        setStreets(filtered);
        setCurrentPage(0);
      });
    } catch (error) {
      console.error("Error filtering streets:", error);
      setAlert({
        visible: true,
        message: "Error filtering streets. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSelectedBlockId(0);
    setSelectedPanchayatId(0);
    setSelectedHabitationId(0);
    setSearchTerm("");
    fetchStreetsData(); // This will fetch all streets again
  };

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
    if (isModalOpen) {
      setFormData({
        id: 0,
        blockId: 0,
        panchayatId: 0,
        habitationId: 0,
        name: "",
        tName: "",
        activeStatus: true,
      });
      setErrors({
        name: "",
        tName: "",
        blockId: "",
        panchayatId: "",
        habitationId: "",
      });
    }
  };

  const toggleEditModal = () => {
    setIsEditModalOpen(!isEditModalOpen);
    if (isEditModalOpen) {
      setFormData({
        id: 0,
        blockId: 0,
        panchayatId: 0,
        habitationId: 0,
        name: "",
        tName: "",
        activeStatus: true,
      });
      setErrors({
        name: "",
        tName: "",
        blockId: "",
        panchayatId: "",
        habitationId: "",
      });
      fetchStreetsData();
    }
  };

  const toggleDeleteModal = () => {
    setIsDeleteModalOpen(!isDeleteModalOpen);
    setStreetToDelete(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    const newValue = name === "activeStatus" ? value === "true" : value;

    // For numeric fields, convert string to number
    const processedValue = ["blockId", "panchayatId", "habitationId"].includes(
      name
    )
      ? parseInt(value, 10)
      : newValue;

    setFormData({
      ...formData,
      [name]: processedValue,
    });

    // Clear errors
    setErrors({
      ...errors,
      [name]: "",
    });

    // Handle dependent dropdowns
    if (name === "blockId") {
      const blockId = parseInt(value, 10);
      if (blockId > 0) {
        fetchPanchayats(blockId);
        // Reset dependent fields
        setFormData((prev) => ({
          ...prev,
          blockId: blockId,
          panchayatId: 0,
          habitationId: 0,
        }));
      } else {
        setPanchayats([]);
        setHabitations([]);
        setFormData((prev) => ({
          ...prev,
          blockId: 0,
          panchayatId: 0,
          habitationId: 0,
        }));
      }
    } else if (name === "panchayatId") {
      const panchayatId = parseInt(value, 10);
      if (panchayatId > 0) {
        fetchHabitations(panchayatId);
        // Reset dependent field
        setFormData((prev) => ({
          ...prev,
          panchayatId: panchayatId,
          habitationId: 0,
        }));
      } else {
        setHabitations([]);
        setFormData((prev) => ({
          ...prev,
          panchayatId: 0,
          habitationId: 0,
        }));
      }
    }
  };
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(0);
  };

  const [sortField, setSortField] = useState("name");
  const [sortAscending, setSortAscending] = useState(true);

  const handleSort = (field) => {
    const sorted = [...streets].sort((a, b) => {
      if (sortField === field) {
        return sortAscending
          ? a[field].localeCompare(b[field])
          : b[field].localeCompare(a[field]);
      } else {
        return sortAscending
          ? a[field].localeCompare(b[field])
          : b[field].localeCompare(a[field]);
      }
    });

    setStreets(sorted);
    setSortField(field);
    setSortAscending(sortField === field ? !sortAscending : true);
  };

  const filteredStreets = streets
    .filter(
      (street) =>
        (street.name &&
          street.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (street.habitationName &&
          street.habitationName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      if (sortField === "name") {
        return sortAscending
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      } else {
        return sortAscending
          ? a.habitationName.localeCompare(b.habitationName)
          : b.habitationName.localeCompare(a.habitationName);
      }
    });

  const pageCount = Math.ceil(streets.length / streetsPerPage);

  const getCurrentPageStreets = () => {
    const startIndex = currentPage * streetsPerPage;
    const endIndex = startIndex + streetsPerPage;
    return streets.slice(startIndex, endIndex);
  };

  const handleCancel = () => {
    setFormData({
      id: 0,
      blockId: 0,
      panchayatId: 0,
      habitationId: 0,
      name: "",
      tName: "",
      activeStatus: true,
    });
    setIsModalOpen(false);
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
    setStreetToDelete(null);
    setErrors({
      name: "",
      tName: "",
      blockId: "",
      panchayatId: "",
      habitationId: "",
    });
  };

  const handleAddStreet = async () => {
    const isValid = validateForm();
    if (!isValid) return;
    setIsModalOpen(false);
    setLoading(true);
    try {
      await createStreet(formData);
      setAlert({
        visible: true,
        message: "Street added successfully!",
        type: "success",
      });
      handleCancel();
      fetchStreetsData();
    } catch (error) {
      console.error("Error adding street:", error);
      setAlert({
        visible: true,
        message: "Error adding street. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditStreet = async (id) => {
    setLoading(true);
    try {
      // Fetch all data needed for the form
      await fetchBlocks();

      // Fetch street details
      const response = await fetchStreetsById(id);
      const streetData = response.data;

      // Set the blockId first
      setFormData({
        ...streetData,
      });

      // Fetch related panchayats for the block
      if (streetData.blockId) {
        const panchayatResponse = await fetchPanchayatByBlockId(
          streetData.blockId
        );
        setPanchayats(panchayatResponse.data || []);

        // Fetch related habitations for the panchayat
        if (streetData.panchayatId) {
          const habitationResponse = await fetch(
            `${API_URL}/Habitations?panchayatId=${streetData.panchayatId}`
          );
          const habitationData = await habitationResponse.json();
          setHabitations(habitationData || []);
        }
      }

      setIsEditModalOpen(true);
    } catch (error) {
      console.error("Error fetching street details:", error);
      setAlert({
        visible: true,
        message: "Error fetching street details. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEditStreet = async () => {
    if (!validateForm()) return;
    setIsEditModalOpen(false);
    setLoading(true);
    try {
      await updateStreets(formData.id, formData);
      setAlert({
        visible: true,
        message: "Street updated successfully!",
        type: "success",
      });
      handleCancel();
      fetchStreetsData();
    } catch (error) {
      console.error("Error updating street:", error);
      setAlert({
        visible: true,
        message: "Error updating street. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStreet = async () => {
    if (!streetToDelete) return;
    setIsDeleteModalOpen(false);
    setLoading(true);
    try {
      await deleteStreets(streetToDelete.id);
      handleCancel();
      setAlert({
        visible: true,
        message: "Street deleted successfully!",
        type: "success",
      });
      fetchStreetsData();
    } catch (error) {
      console.error("Error deleting street:", error);
      setAlert({
        visible: true,
        message: "Error deleting street. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteIconClick = (street) => {
    setStreetToDelete(street);
    setIsDeleteModalOpen(true);
  };

  const handleMoveDetails = () => {
    history.push("/add-street");
  };

  const downloadExcel = async () => {
    try {
      const response = await fetchStreets();
      const data = response.data;

      const formattedData = data.map(
        ({
          blockName,
          panchayatName,
          habitationName,
          name,
          tName,
          activeStatus,
        }) => ({
          Block_Name: blockName,
          Panchayat_Name: panchayatName,
          Habitation_Name: habitationName,
          Street_Name: name,
          Tamil_Name: tName,
          Active: activeStatus ? "Active" : "Inactive",
        })
      );

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Streets");

      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });
      const file = new Blob([excelBuffer], {
        type: "application/octet-stream",
      });
      saveAs(file, "Streets.xlsx");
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

  const handleViewStreet = async (data) => {
    try {
      setViewData(data);
      setIsViewModalOpen(true);
    } catch (error) {
      console.error("Error fetching street details:", error);
    }
  };

  return (
    <div className="streets">
      {loading && <Loading />}
      {!loading && (
        <div className="streets-container box-shadow">
          {alert.visible && (
            <AlertMsg
              message={alert.message}
              type={alert.type}
              onClose={() => setAlert({ ...alert, visible: false })}
            />
          )}
          <div className="container-head p-15">
            <h2>Streets</h2>
            <div className="btns">
              <span className="add-btn" onClick={handleMoveDetails}>
                <IoIosAddCircleOutline />
                <p>Add Street</p>
              </span>
              <span className="add-btn" onClick={downloadExcel}>
              <PiMicrosoftExcelLogoFill />
                <p>Download Excel</p>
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
                placeholder="Search by street name"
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
                {panchayats.map((panchayat) => (
                  <option key={panchayat.id} value={panchayat.id}>
                    {panchayat.name}
                  </option>
                ))}
              </select>
              <select
                id="habitationSelect"
                value={selectedHabitationId}
                onChange={handleHabitationChange}
                className="f-date"
                disabled={selectedPanchayatId === 0}
              >
                <option value={0}>All Habitations</option>
                {habitations.map((habitation) => (
                  <option key={habitation.id} value={habitation.id}>
                    {habitation.name}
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
          <div className="streets-content" style={{ overflowX: "auto" }}>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th className="w-5">S.NO</th>
                    <th
                      onClick={() => handleSort("blockName")}
                      style={{ cursor: "pointer" }}
                    >
                      Block Name
                      {sortAscending ? (
                        <RiSortAlphabetAsc />
                      ) : (
                        <RiSortAlphabetDesc />
                      )}
                    </th>

                    <th
                      onClick={() => handleSort("panchayatName")}
                      style={{ cursor: "pointer" }}
                    >
                      Panchayat
                      {sortAscending ? (
                        <RiSortAlphabetAsc />
                      ) : (
                        <RiSortAlphabetDesc />
                      )}
                    </th>
                    <th
                      onClick={() => handleSort("habitationName")}
                      style={{ cursor: "pointer" }}
                    >
                      Habitation Name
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
                      Street Name
                      {sortAscending ? (
                        <RiSortAlphabetAsc />
                      ) : (
                        <RiSortAlphabetDesc />
                      )}
                    </th>

                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {getCurrentPageStreets().length > 0 ? (
                    getCurrentPageStreets().map((item, index) => {
                      const serialNumber =
                        currentPage * streetsPerPage + (index + 1);

                      return (
                        <tr key={item.id}>
                          <td className="text-center w-5">{serialNumber}</td>
                          <td className="text-left">{item.blockName}</td>
                          <td className="text-left">{item.panchayatName}</td>
                          <td className="text-left">{item.habitationName}</td>
                          <td className="text-left">{item.name}</td>

                          {/* <td className="text-center">
                            <p className={item.activeStatus ? "active" : "inactive"}>
                              {item.activeStatus ? "Active" : "Inactive"}
                            </p>
                          </td> */}
                          <td className="text-center">
                            <LuFileEdit
                              onClick={() => handleEditStreet(item.id)}
                            />
                            <FaRegTrashCan
                              onClick={() => handleDeleteIconClick(item)}
                            />
                            <FaRegEye onClick={() => handleViewStreet(item)} />
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center">
                        No streets found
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
              <h3>Add Street</h3>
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
              <div className={`add-form ${errors.tName ? "error" : ""}`}>
                <label htmlFor="tName">Tamil Name</label>
                <input
                  type="text"
                  name="tName"
                  value={formData.tName}
                  onChange={handleInputChange}
                  className={errors.tName ? "input-error" : ""}
                />
                {errors.tName && (
                  <span className="error-message">{errors.tName}</span>
                )}
              </div>
              <div className={`add-form ${errors.blockId ? "error" : ""}`}>
                <label htmlFor="blockId">Block</label>
                <select
                  name="blockId"
                  value={formData.blockId}
                  onChange={handleInputChange}
                  className={errors.blockId ? "input-error" : ""}
                >
                  <option value={0}>Select Block</option>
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
              <div className={`add-form ${errors.panchayatId ? "error" : ""}`}>
                <label htmlFor="panchayatId">Panchayat</label>
                <select
                  name="panchayatId"
                  value={formData.panchayatId}
                  onChange={handleInputChange}
                  className={errors.panchayatId ? "input-error" : ""}
                  disabled={!formData.blockId}
                >
                  <option value={0}>Select Panchayat</option>
                  {panchayats
                    .filter(
                      (panchayat) => panchayat.blockId === formData.blockId
                    )
                    .map((panchayat) => (
                      <option key={panchayat.id} value={panchayat.id}>
                        {panchayat.name}
                      </option>
                    ))}
                </select>
                {errors.panchayatId && (
                  <span className="error-message">{errors.panchayatId}</span>
                )}
              </div>
              <div className={`add-form ${errors.habitationId ? "error" : ""}`}>
                <label htmlFor="habitationId">Habitation</label>
                <select
                  name="habitationId"
                  value={formData.habitationId}
                  onChange={handleInputChange}
                  className={errors.habitationId ? "input-error" : ""}
                  disabled={!formData.panchayatId}
                >
                  <option value={0}>Select Habitation</option>
                  {habitations
                    .filter(
                      (habitation) =>
                        habitation.panchayatId === formData.panchayatId
                    )
                    .map((habitation) => (
                      <option key={habitation.id} value={habitation.id}>
                        {habitation.name}
                      </option>
                    ))}
                </select>
                {errors.habitationId && (
                  <span className="error-message">{errors.habitationId}</span>
                )}
              </div>
              <div className="btn-container">
                <div className="addforbtns">
                  <div className="btn-cancel" onClick={toggleModal}>
                    Cancel
                  </div>
                  <button
                    className="btn"
                    onClick={handleAddStreet}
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
              <h3>View Street</h3>
              <span className="close-icon" onClick={handleClose}>
                <ImCross />
              </span>
            </div>
            <div className="add-forms">
              <div className="add-form">
                <label htmlFor="name">Block Name</label>
                <input type="text" value={viewData.blockName} readOnly />
              </div>
              <div className="add-form">
                <label htmlFor="name">Panchayat Name</label>
                <input type="text" value={viewData.panchayatName} readOnly />
              </div>
              <div className="add-form">
                <label htmlFor="name">Habitation Name</label>
                <input type="text" value={viewData.habitationName} readOnly />
              </div>
              <div className="add-form">
                <label htmlFor="name">Street Name</label>
                <input type="text" name="name" value={viewData.name} readOnly />
              </div>
              <div className="add-form">
                <label htmlFor="tName">Tamil Name</label>
                <input
                  type="text"
                  name="tName"
                  value={viewData.tName}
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
                      disabled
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
                      disabled
                    />
                    Inactive
                  </label>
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
              <h3>Edit Street</h3>
              <span className="close-icon" onClick={toggleEditModal}>
                <ImCross />
              </span>
            </div>
            <div className="add-forms">
              {/* Block selection */}
              <div className={`add-form ${errors.blockId ? "error" : ""}`}>
                <label htmlFor="blockId">Block</label>
                <select
                  name="blockId"
                  value={formData.blockId}
                  onChange={handleInputChange}
                  className={errors.blockId ? "input-error" : ""}
                >
                  <option value={0}>Select Block</option>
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

              {/* Panchayat selection */}
              <div className={`add-form ${errors.panchayatId ? "error" : ""}`}>
                <label htmlFor="panchayatId">Panchayat</label>
                <select
                  name="panchayatId"
                  value={formData.panchayatId}
                  onChange={handleInputChange}
                  className={errors.panchayatId ? "input-error" : ""}
                  disabled={!formData.blockId}
                >
                  <option value={0}>Select Panchayat</option>
                  {panchayats
                    .filter(
                      (panchayat) => panchayat.blockId === formData.blockId
                    )
                    .map((panchayat) => (
                      <option key={panchayat.id} value={panchayat.id}>
                        {panchayat.name}
                      </option>
                    ))}
                </select>
                {errors.panchayatId && (
                  <span className="error-message">{errors.panchayatId}</span>
                )}
              </div>

              {/* Habitation selection */}
              <div className={`add-form ${errors.habitationId ? "error" : ""}`}>
                <label htmlFor="habitationId">Habitation</label>
                <select
                  name="habitationId"
                  value={formData.habitationId}
                  onChange={handleInputChange}
                  className={errors.habitationId ? "input-error" : ""}
                  disabled={!formData.panchayatId}
                >
                  <option value={0}>Select Habitation</option>
                  {habitations
                    .filter(
                      (habitation) =>
                        habitation.panchayatId === formData.panchayatId
                    )
                    .map((habitation) => (
                      <option key={habitation.id} value={habitation.id}>
                        {habitation.name}
                      </option>
                    ))}
                </select>
                {errors.habitationId && (
                  <span className="error-message">{errors.habitationId}</span>
                )}
              </div>

              {/* Street name */}
              <div className={`add-form ${errors.name ? "error" : ""}`}>
                <label htmlFor="name">Street Name</label>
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

              {/* Tamil name */}
              <div className={`add-form ${errors.tName ? "error" : ""}`}>
                <label htmlFor="tName">Tamil Name</label>
                <input
                  type="text"
                  name="tName"
                  value={formData.tName}
                  onChange={handleInputChange}
                  className={errors.tName ? "input-error" : ""}
                />
                {errors.tName && (
                  <span className="error-message">{errors.tName}</span>
                )}
              </div>

              {/* Active status */}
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
                </div>
              </div>

              <div className="btn-container">
                <div className="addforbtns">
                  <div className="btn-cancel" onClick={toggleEditModal}>
                    Cancel
                  </div>
                  <button
                    className="btn"
                    onClick={handleSaveEditStreet}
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
              onClick={handleDeleteStreet}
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

export default Street;
