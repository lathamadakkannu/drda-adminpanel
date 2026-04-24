import React, { useEffect, useState } from "react";
import "./MotivatorHabitations.scss";
import { IoIosAddCircleOutline } from "react-icons/io";
import { FaSearch } from "react-icons/fa";
import { LuFileEdit } from "react-icons/lu";
import { FaRegTrashCan } from "react-icons/fa6";
import { ImCross } from "react-icons/im";
import Pagination from "../../utils/Pagination";
import {
  createMotivatorHabitation,
  deleteMotivatorHabitation,
  fetchMotivatorHabitationById,
  fetchMotivatorHabitations,
  updateMotivatorHabitation,
  fetchHabitations,
  fetchMotivators,
} from "../../services/api";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Loading from "../../components/Loading/Loading";
import { RiSortAlphabetAsc, RiSortAlphabetDesc } from "react-icons/ri";

const MotivatorHabitations = () => {
  const [motivatorHabitations, setMotivatorHabitations] = useState([]);
  const [motivators, setMotivators] = useState([]);
  const [habitations, setHabitations] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [blockToDelete, setBlockToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const blocksPerPage = 10;
  const [sortAscending, setSortAscending] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    id: 0,
    motivatorId: 0,
    habitationId: 0,
  });

  const [errors, setErrors] = useState({
    id: 0,
    motivatorId: "",
    habitationId: "",
  });
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" });

  const validateForm = () => {
    let formErrors = { motivatorId: "", habitationId: "" };
    let valid = true;

    if (!formData.motivatorId) {
      formErrors.motivatorId = "Please select a motivator";
      valid = false;
    }

    if (!formData.habitationId) {
      formErrors.habitationId = "Please select a habitation";
      valid = false;
    }

    setErrors(formErrors);
    return valid;
  };

  const fetchBlockManagement = async () => {
    setLoading(true);
    try {
      const response = await fetchMotivatorHabitations();
      setMotivatorHabitations(response.data);
    } catch (error) {
      console.error("Error fetching block data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHabitationList = async () => {
    try {
      const response = await fetchHabitations();
      setHabitations(response.data);
    } catch (error) {
      console.error("Error fetching habitations:", error);
    }
  };

  const fetchMotivatorsList = async () => {
    try {
      const response = await fetchMotivators();
      setMotivators(response.data);
    } catch (error) {
      console.error("Error fetching motivators:", error);
    }
  };

  useEffect(() => {
    fetchHabitationList();
    fetchMotivatorsList();
    fetchBlockManagement();
  }, []);

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);

    if (isModalOpen) {
      setFormData({
        id: 0,
        motivatorId: 0,
        habitationId: 0,
      });
      setErrors({
        id: 0,
        motivatorId: "",
        habitationId: "",
      });
    }
  };

  const toggleEditModal = () => {
    setIsEditModalOpen(!isEditModalOpen);
    if (isEditModalOpen) {
      setFormData({
        id: 0,
        motivatorId: 0,
        habitationId: 0,
      });
      setErrors({
        id: 0,
        motivatorId: "",
        habitationId: "",
      });
      fetchBlockManagement();
    }
  };

  const toggleDeleteModal = () => {
    setIsDeleteModalOpen(!isDeleteModalOpen);
    setBlockToDelete(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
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

  const handleSortByName = () => {
    setSortAscending(!sortAscending);
  };

  const getMotivatorName = (id) => {
    const motivator = motivators.find((m) => m.id === id);
    return motivator ? motivator.name : "Unknown Motivator";
  };

  // Helper function to get habitation name by ID
  const getHabitationName = (id) => {
    const habitation = habitations.find((h) => h.id === id);
    return habitation ? habitation.name : "Unknown Habitation";
  };

  const filteredBlocks = motivatorHabitations
  .filter((block) => {
    const motivatorName = getMotivatorName(block.motivatorId).toLowerCase();
    const habitationName = getHabitationName(block.habitationId).toLowerCase();
    return (
      motivatorName.includes(searchTerm.toLowerCase()) ||
      habitationName.includes(searchTerm.toLowerCase())
    );
  })
  .sort((a, b) => {
    if (sortAscending) {
      return getMotivatorName(a.motivatorId).localeCompare(getMotivatorName(b.motivatorId));
    } else {
      return getMotivatorName(b.motivatorId).localeCompare(getMotivatorName(a.motivatorId));
    }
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
      motivatorId: "",
      habitationId: "",
    });
    setIsModalOpen(false);
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
    setBlockToDelete(null);
    setErrors({
      id: 0,
      motivatorId: 0,
      habitationId: 0,
    });
  };

  const handleAddBlock = async () => {
    const isValid = validateForm();
    if (!isValid) return;
    setIsModalOpen(false);
    setLoading(true);
    try {
      const response = await createMotivatorHabitation(formData);
      console.log(response.data);
      setAlert({
        visible: true,
        message: "Block added successfully!",
        type: "success",
      });

      handleCancel();
      fetchBlockManagement();
    } catch (error) {
      console.error("Error adding block:", error);

      setAlert({
        visible: true,
        message: "Error adding block. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditBlock = async (id) => {
    setIsEditModalOpen(false);
    console.log(formData);
    try {
      const response = await fetchMotivatorHabitationById(id);
      setFormData(response.data);
      setIsEditModalOpen(true);
    } catch (error) {
      console.error("Error fetching block details:", error);
    }
  };

  const handleSaveEditBlock = async () => {
    if (!validateForm()) {
      return;
    }
    setIsEditModalOpen(false);
    setLoading(true);
    try {
      const response = await updateMotivatorHabitation(formData.id, formData);
      console.log(response.data);
      setAlert({
        visible: true,
        message: "Block updated successfully!",
        type: "success",
      });

      handleCancel();
      fetchBlockManagement();
    } catch (error) {
      console.error("Error updating block:", error);
      setAlert({
        visible: true,
        message: "Error adding block. Please try again.",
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
      await deleteMotivatorHabitation(blockToDelete.id);
      handleCancel();
      setAlert({
        visible: true,
        message: "Block deleted successfully!",
        type: "success",
      });
      fetchBlockManagement();
    } catch (error) {
      console.error("Error deleting block:", error);
      setAlert({
        visible: true,
        message: "Error deleting block. Please try again.",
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
 
  return (
    <div className="houseState">
      {loading && <Loading />}
      {!loading && (
        <div className="houseState-container box-shadow ">
          {alert.visible && (
            <AlertMsg
              message={alert.message}
              type={alert.type}
              onClose={() => setAlert({ ...alert, visible: false })}
            />
          )}
          <div className="container-head p-15">
            <h2>Motivator Habitations</h2>
            <div className="btns">
              <span className="add-btn" onClick={toggleModal}>
                <IoIosAddCircleOutline />
                <p>Add Motivator Habitations</p>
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
                placeholder="Search by motivator"
                value={searchTerm}
                onChange={handleSearchChange}
              />
            </div>
          </div>
          <div className="houseState-content" style={{ overflowX: "auto" }}>
            <div className="table-container ">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th
                      onClick={handleSortByName}
                      style={{ cursor: "pointer" }}
                    >
                      Motivator{" "}
                      {sortAscending ? (
                        <RiSortAlphabetAsc />
                      ) : (
                        <RiSortAlphabetDesc />
                      )}
                    </th>
                    <th>Habitation</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {getCurrentPageBlocks().length > 0 ? (
                    getCurrentPageBlocks().map((item) => (
                      <tr key={item.id}>
                        <td className="text-left">
                          {getMotivatorName(item.motivatorId)}
                        </td>
                        <td className="text-left">
                          {getHabitationName(item.habitationId)}
                        </td>
                        <td className="text-center">
                          <LuFileEdit
                            onClick={() => handleEditBlock(item.id)}
                          />{" "}
                          <FaRegTrashCan
                            onClick={() => handleDeleteIconClick(item)}
                          />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="text-center">
                        No Motivator Habitations found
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

      {/* Add Block Modal */}
      {isModalOpen && (
        <div className="screen">
          <div className="screen-container">
            <div className="add-form-head">
              <h3>Add Name</h3>
              <span className="close-icon" onClick={toggleModal}>
                <ImCross />
              </span>
            </div>
            <div className="add-forms">
              <div className={`add-form ${errors.motivatorId ? "error" : ""}`}>
                <label htmlFor="motivatorId">Motivator</label>
                <select
                  name="motivatorId"
                  id="motivatorId"
                  value={formData.motivatorId}
                  onChange={handleInputChange}
                  className={errors.motivatorId ? "input-error" : ""}
                >
                  <option value="">Select Motivator</option>
                  {motivators.map((motive) => (
                    <option key={motive.id} value={motive.id}>
                      {motive.name}
                    </option>
                  ))}
                </select>
                {errors.motivatorId && (
                  <span className="error-message">{errors.motivatorId}</span>
                )}
              </div>
              <div className={`add-form ${errors.habitationId ? "error" : ""}`}>
                <label htmlFor="habitationId">Habitation</label>
                <select
                  name="habitationId"
                  id="habitationId"
                  value={formData.habitationId}
                  onChange={handleInputChange}
                  className={errors.habitationId ? "input-error" : ""}
                >
                  <option value="">Select Habitation</option>
                  {habitations.map((habite) => (
                    <option key={habite.id} value={habite.id}>
                      {habite.name}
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

      {/* Edit Block Modal */}
      {isEditModalOpen && (
        <div className="screen">
          <div className="screen-container">
            <div className="add-form-head">
              <h3>Edit Name</h3>
              <span className="close-icon" onClick={toggleEditModal}>
                <ImCross />
              </span>
            </div>
            <div className="add-forms">
              <div className={`add-form ${errors.motivatorId ? "error" : ""}`}>
                <label htmlFor="motivatorId">Motivator</label>
                <select
                  name="motivatorId"
                  id="motivatorId"
                  value={formData.motivatorId}
                  onChange={handleInputChange}
                  className={errors.motivatorId ? "input-error" : ""}
                >
                  <option value="">Select Motivator</option>
                  {motivators.map((motive) => (
                    <option key={motive.id} value={motive.id}>
                      {motive.name}
                    </option>
                  ))}
                </select>
                {errors.motivatorId && (
                  <span className="error-message">{errors.motivatorId}</span>
                )}
              </div>
              <div className={`add-form ${errors.habitationId ? "error" : ""}`}>
                <label htmlFor="habitationId">Habitation</label>
                <select
                  name="habitationId"
                  id="habitationId"
                  value={formData.habitationId}
                  onChange={handleInputChange}
                  className={errors.habitationId ? "input-error" : ""}
                >
                  <option value="">Select Habitation</option>
                  {habitations.map((habite) => (
                    <option key={habite.id} value={habite.id}>
                      {habite.name}
                    </option>
                  ))}
                </select>
                {errors.habitationId && (
                  <span className="error-message">{errors.habitationId}</span>
                )}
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

export default MotivatorHabitations;
