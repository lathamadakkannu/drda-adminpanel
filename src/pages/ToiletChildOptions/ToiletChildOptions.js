import React, { useEffect, useState } from "react";
import "./ToiletChildOptions.scss";
import { IoIosAddCircleOutline } from "react-icons/io";
import { FaSearch } from "react-icons/fa";
import { LuFileEdit } from "react-icons/lu";
import { FaRegTrashCan } from "react-icons/fa6";
import { ImCross } from "react-icons/im";
import Pagination from "../../utils/Pagination";
import {
    createToiletChildOption,
    deleteToiletChildOption,
    getToiletChildOptionById,
    getToiletChildOptions,
    updateToiletChildOption,
} from "../../services/api";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Loading from "../../components/Loading/Loading";
import { RiSortAlphabetAsc, RiSortAlphabetDesc } from "react-icons/ri";

const ToiletChildOptions = () => {
    const [toiletChildOptions, setToiletChildOptions] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [ToiletChildOptionsToDelete, setToiletChildOptionsToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const ToiletChildOptionssPerPage = 10;
    const [sortAscending, setSortAscending] = useState(true);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        id: 0,
        name: "",
        tname: "",
        displayOrder: 0,
        activeStatus: true,
    });

    const [errors, setErrors] = useState({
        id: 0,
        name: "",
        tname: "",
        displayOrder: "",
        activeStatus: "",
    });
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" });

    const validateForm = () => {
        let formErrors = { name: "", tname: "", displayOrder: "", activeStatus: "" };
        let valid = true;

        // Validate name
        if (formData.name.trim() === "") {
            formErrors.name = "WaterReasons name is required";
            valid = false;
        }

        if (formData.tname.trim() === "") {
            formErrors.tname = "WaterReasons name is required";
            valid = false;
        }

        // Validate displayOrder
        if (formData.displayOrder === 0 || formData.displayOrder === "") {
            formErrors.displayOrder = "Display order is required";
            valid = false;
        } else if (formData.displayOrder < 1) {
            formErrors.displayOrder =
                "Display order must be a positive number greater than 0";
            valid = false;
        }

        // Validate activeStatus
        if (formData.activeStatus === null || formData.activeStatus === undefined) {
            formErrors.activeStatus = "Please select a status";
            valid = false;
        }

        // Update errors state
        setErrors(formErrors);
        return valid;
    };
    const fetchDigestion = async () => {
        setLoading(true);
        try {
            const response = await getToiletChildOptions();
            setToiletChildOptions(response.data || []); // Ensure response.data is not undefined
        } catch (error) {
            console.error("Error fetching ToiletChildOptions data:", error);
            setToiletChildOptions([]); // Set to empty array in case of error
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchDigestion();
    }, []);

    const toggleModal = () => {
        setIsModalOpen(!isModalOpen);

        if (isModalOpen) {
            setFormData({
                id: 0,
                name: "",
                tname: "",
                displayOrder: 0,
                activeStatus: true,
            });
            setErrors({
                name: "",
                tname: "",
                displayOrder: "",
                activeStatus: "",
            });
        }
    };

    const toggleEditModal = () => {
        setIsEditModalOpen(!isEditModalOpen);
        if (isEditModalOpen) {
            setFormData({
                id: 0,
                name: "",
                tname: "",
                displayOrder: 0,
                activeStatus: true,
            });
            setErrors({
                name: "",
                tname: "",
                displayOrder: "",
                activeStatus: "",
            });
            fetchDigestion();
        }
    };

    const toggleDeleteModal = () => {
        setIsDeleteModalOpen(!isDeleteModalOpen);
        setToiletChildOptionsToDelete(null);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        const newValue = name === "activeStatus" ? (value === "true") : value;

        if (name === "displayOrder") {
            const numericValue = value === "" ? 0 : parseInt(value, 10);
            if (isNaN(numericValue)) {
                return;
            }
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
    const handleSortByName = () => {
        setSortAscending(!sortAscending);
    };

    const filteredToiletChildOptionss = (toiletChildOptions || [])
        .filter(
            (ToiletChildOptions) =>
                ToiletChildOptions.name &&
                ToiletChildOptions.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => {
            if (sortAscending) {
                return a.name.localeCompare(b.name); // Ascending order by name
            } else {
                return b.name.localeCompare(a.name); // Descending order by name
            }
        });

    const pageCount = Math.ceil(filteredToiletChildOptionss.length / ToiletChildOptionssPerPage);

    const getCurrentPageToiletChildOptionss = () => {
        const startIndex = currentPage * ToiletChildOptionssPerPage;
        const endIndex = startIndex + ToiletChildOptionssPerPage;
        return filteredToiletChildOptionss.slice(startIndex, endIndex);
    };

    const handleCancel = () => {
        setFormData({
            id: 0,
            name: "",
            tname: "",
            displayOrder: 0,
            activeStatus: true,
        });
        setIsModalOpen(false);
        setIsEditModalOpen(false);
        setIsDeleteModalOpen(false);
        setToiletChildOptionsToDelete(null);
        setErrors({
            name: "",
            tname: "",
            displayOrder: "",
            activeStatus: "",
        });
    };

    const handleAddToiletChildOptions = async () => {
        const isValid = validateForm();
        if (!isValid) return;
        setIsModalOpen(false);
        setLoading(true);
        try {
            const response = await createToiletChildOption(formData);
            console.log(response.data);
            setAlert({
                visible: true,
                message: "ToiletChildOptions added successfully!",
                type: "success",
            });

            handleCancel();
            fetchDigestion();
        } catch (error) {
            console.error("Error adding ToiletChildOptions:", error);

            setAlert({
                visible: true,
                message: "Error adding ToiletChildOptions. Please try again.",
                type: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleEditToiletChildOptions = async (id) => {
        setIsEditModalOpen(false);
        console.log(formData);
        try {
            const response = await getToiletChildOptionById(id);
            setFormData(response.data);
            setIsEditModalOpen(true);
        } catch (error) {
            console.error("Error fetching ToiletChildOptions details:", error);
        }
    };

    console.log(formData);

    const handleSaveEditToiletChildOptions = async () => {
        if (!validateForm()) {
            return;
        }
        setIsEditModalOpen(false);
        setLoading(true);
        try {
            const response = await updateToiletChildOption(formData.id, formData);
            console.log(response.data);
            setAlert({
                visible: true,
                message: "ToiletChildOptions updated successfully!",
                type: "success",
            });

            handleCancel();
            fetchDigestion();
        } catch (error) {
            console.error("Error updating ToiletChildOptions:", error);
            setAlert({
                visible: true,
                message: "Error adding ToiletChildOptions. Please try again.",
                type: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteToiletChildOptions = async () => {
        if (!ToiletChildOptionsToDelete) return;
        setIsDeleteModalOpen(false);
        setLoading(true);
        try {
            await deleteToiletChildOption(ToiletChildOptionsToDelete.id);
            handleCancel();
            setAlert({
                visible: true,
                message: "ToiletChildOptions deleted successfully!",
                type: "success",
            });
            fetchDigestion();
        } catch (error) {
            console.error("Error deleting ToiletChildOptions:", error);
            setAlert({
                visible: true,
                message: "Error deleting ToiletChildOptions. Please try again.",
                type: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteIconClick = (ToiletChildOptions) => {
        setToiletChildOptionsToDelete(ToiletChildOptions);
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
                        <h2>Toilet Child Options</h2>
                        <div className="btns">
                            <span className="add-btn" onClick={toggleModal}>
                                <IoIosAddCircleOutline />
                                <p>Add Toilet Child Options</p>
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
                                placeholder="Search by toilet "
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
                  <th className="w-5">S.NO </th>

                                        <th
                                            onClick={handleSortByName}
                                            style={{ cursor: "pointer" }}
                                        >
                                            Toilet Options{" "}
                                            {sortAscending ? (
                                                <RiSortAlphabetAsc />
                                            ) : (
                                                <RiSortAlphabetDesc />
                                            )}
                                        </th>
                                        <th>Tamil Name</th>
                                        {/* <th>Display Order</th> */}
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
  {getCurrentPageToiletChildOptionss().length > 0 ? (
    getCurrentPageToiletChildOptionss().map((item, index) => {
      const serialNumber = (currentPage ) * ToiletChildOptionssPerPage + index + 1;
      return (
        <tr key={item.id || index}>
          <td className="text-center">{serialNumber}</td> {/* Serial Number */}
          <td className="text-left">
            {item.name?.length > 15 ? item.name.slice(0, 15) + "..." : item.name}
          </td>
          <td className="text-left">
            {item.tname?.length > 15 ? item.tname.slice(0, 15) + "..." : item.tname}
          </td>
          <td className="text-center">
            <p className={item.activeStatus ? "active" : "inactive"}>
              {item.activeStatus ? "Active" : "Inactive"}
            </p>
          </td>
          <td className="text-center">
            <LuFileEdit onClick={() => handleEditToiletChildOptions(item.id)} />
            <FaRegTrashCan onClick={() => handleDeleteIconClick(item)} />
          </td>
        </tr>
      );
    })
  ) : (
    <tr>
      <td colSpan="5" className="text-center">No Toilet Child Options found</td>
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

            {/* Add ToiletChildOptions Modal */}
            {isModalOpen && (
                <div className="screen">
                    <div className="screen-container">
                        <div className="add-form-head">
                            <h3>Add Toilet Child Options</h3>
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
                                    maxLength={100}
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className={errors.name ? "input-error" : ""}
                                />
                            </div>
                            <div className={`add-form ${errors.tname ? "error" : ""}`}>
                                <label htmlFor="displayOrder">Tamil Name</label>
                                <input
                                    type="text"
                                    name="tname"
                                    maxLength={100}
                                    value={formData.tname}
                                    onChange={handleInputChange}
                                    className={errors.tname ? "input-error" : ""}
                                />
                            </div>
                            <div className={`add-form ${errors.displayOrder ? "error" : ""}`}>
                                <label htmlFor="displayOrder">Display Order</label>
                                <input
                                    type="text"
                                    name="displayOrder"
                                    maxLength={5}
                                    value={
                                        formData.displayOrder === 0 ? "" : formData.displayOrder
                                    }
                                    onChange={handleInputChange}
                                    className={errors.displayOrder ? "input-error" : ""}
                                />
                            </div>

                            <div className="btn-container">
                                <div className="addforbtns">
                                    <div className="btn-cancel" onClick={toggleModal}>
                                        Cancel
                                    </div>
                                    <button
                                        className="btn"
                                        onClick={handleAddToiletChildOptions}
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

            {/* Edit ToiletChildOptions Modal */}
            {isEditModalOpen && (
                <div className="screen">
                    <div className="screen-container">
                        <div className="add-form-head">
                            <h3>Edit Toilet Child Options</h3>
                            <span className="close-icon" onClick={toggleEditModal}>
                                <ImCross />
                            </span>
                        </div>
                        <div className="add-forms">
                            <div className="add-form">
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
                                <label htmlFor="displayOrder">Tamil Name</label>
                                <input
                                    type="text"
                                    name="tname"
                                    maxLength={100}
                                    value={formData.tname}
                                    onChange={handleInputChange}
                                    className={errors.tname ? "input-error" : ""}
                                />
                            </div>
                            <div className={`add-form ${errors.displayOrder ? "error" : ""}`}>
                                <label htmlFor="displayOrder">Display Order</label>
                                <input
                                    type="text"
                                    name="displayOrder"
                                    maxLength={5}
                                    value={
                                        formData.displayOrder === 0 ? "" : formData.displayOrder
                                    }
                                    onChange={handleInputChange}
                                    className={errors.displayOrder ? "input-error" : ""}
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
                                        onClick={handleSaveEditToiletChildOptions}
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
                            onClick={handleDeleteToiletChildOptions}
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

export default ToiletChildOptions;
