import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import AlertMsg from "../../../components/AlertMsg/AlertMsg";
import Loading from "../../../components/Loading/Loading";
import BulkUpload from "./BulkUpload/BulkUpload";
import { createMotivator, createMotivatorHabitation } from "../../../services/api";
import { FaRegTrashCan } from "react-icons/fa6";
import { loadInitialData } from "../../../redux/slices/housingSlice";

const AddMotivator = () => {
  const dispatch = useDispatch();

  const [motivatorIds, setMotivatorIds] = useState(0);
  const [habitationIds, setHabitationIdIds] = useState(0);
  const [motivatorHabitations, setMotivatorHabitations] = useState([]);
  const history = useHistory();
  const initialMotivatorData = {
    id: 0,
    name: "",
    tname: "",
    mobileNo: "",
    roleId: 2,
    blockId: 0,
    panchayatId: 0,
    habitationId: [0],
    otp: "1234",
    password: "password123",
    activeStatus: true,
  };


  const [formData, setFormData] = useState(initialMotivatorData);
  
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" });
  const [loading, setLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedData, setSelectedData] = useState([]);
  const { blocks, panchayats, habits } = useSelector((state) => state.housingData);

console.log(blocks, panchayats, habits );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: name.endsWith("Id") ? Number(value) : value,
      ...(name === "blockId" && { panchayatId: "", habitationId: [] }),
      ...(name === "panchayatId" && { habitationId: [] }),
    }));
    setErrors({});
  };

  const handleHabitChange = (id) => {
    const newSelectedIds = formData.habitationId.includes(id)
      ? formData.habitationId.filter((selectedId) => selectedId !== id)
      : [...formData.habitationId, id];

    setFormData((prevData) => ({
      ...prevData,
      habitationId: newSelectedIds,
    }));

    // Update habitationIds state
    setHabitationIdIds(newSelectedIds);
  };

  const createMotivatorHabitations = (motivatorIds, habitationIds) => {
    return habitationIds.map((habitationId) => ({
      id: 0, // Assign unique IDs (you can use a better ID generation logic if needed)
      motivatorId: motivatorIds,
      habitationId: habitationId,
      panchayatId: formData.panchayatId,
      blockId: formData.blockId,
    }));
  };

  useEffect(() => {
    if (formData.habitationId.length > 0) {
      const newMotivatorHabitations = createMotivatorHabitations(motivatorIds, formData.habitationId);
      setMotivatorHabitations(newMotivatorHabitations); // Update state with new habitations
      console.log("Motivator Habitations:", newMotivatorHabitations);
    }
  }, [formData.habitationId, motivatorIds]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name) {
      newErrors.name = "Name is required";
    }

    if (!formData.tname) {
      newErrors.tname = "Tamil Name is required";
    }

    if (!formData.mobileNo) {
      newErrors.mobileNo = "Please enter your Mobile No";
    }

    if (!formData.blockId) {
      newErrors.blockId = "Please select a block";
    }

    if (!formData.panchayatId) {
      newErrors.panchayatId = "Please select a panchayat";
    }

    if (formData.habitationId.length === 0) {
      newErrors.habitationId = "Please select at least one habit";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {

      const updatedFormData = {
        id: 0,
        name: formData?.name || "",  // Ensure `formData` exists to prevent errors
        tname: formData?.tname || "",
        roleId: formData?.roleId || 2,
        mobileNo: formData?.mobileNo || "",
        otp: formData?.otp || "",
        password: formData?.password || "",
        activeStatus: formData?.activeStatus ?? true,
      };
  console.log(updatedFormData);
  
      const motivatorResponse = await createMotivator(updatedFormData);
      if (motivatorResponse.status !== 200 && motivatorResponse.status !== 201) {
        throw new Error(`Failed to submit the form. Status: ${motivatorResponse.status}`);
      }

      // Assuming the response contains the created motivator ID
      const motivatorId = motivatorResponse.data.id;
      setMotivatorIds(motivatorId);

      // Log the data being sent
      console.log("Sending Motivator Habitations:", motivatorHabitations);
      const updatedHabitations = motivatorHabitations.map(habitation => ({
        ...habitation,
        motivatorId: motivatorId,
      }));

      console.log("Sending Motivator Habitations:", updatedHabitations);

      // Step 2: Post the MotivatorHabitations data
      const habitationsResponse = await createMotivatorHabitation(updatedHabitations);

      // Validate response
      if (habitationsResponse.status !== 200 && habitationsResponse.status !== 201) {
        throw new Error(`Failed to submit habitations. Status: ${habitationsResponse.status}`);
      }

      // Show success message
      setAlert({
        visible: true,
        message: "Motivator and habitations added successfully!",
        type: "success",
      });

      // Reset form data
      setFormData(initialMotivatorData);
      setMotivatorIds(0);
      handleMoveDetails();
    } catch (error) {
      // Handle any errors that occurx during the process
      console.error("API Error:", error.response || error.message);
      setAlert({
        visible: true,
        message: "Error adding motivator or habitations. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };


  const getSortedOptions = (options) => {
    return options
      .filter((option) => option && option.name.trim() !== "")
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  const handleAddToTable = () => {
    if (!validateForm()) {
      return;
    }

    const selectedBlock = blocks.find((block) => block.id === formData.blockId);
    const selectedPanchayat = panchayats.find((panchayat) => panchayat.id === formData.panchayatId);
    const selectedHabits = habits
      .filter((habit) => formData.habitationId.includes(habit.id))
      .map((habit) => habit.name);

    setSelectedData([
      ...selectedData,
      {
        block: selectedBlock ? selectedBlock.name : "",
        panchayat: selectedPanchayat ? selectedPanchayat.name : "",
        habits: selectedHabits.join(", "),
      },
    ]);
  };

  const handleMoveDetails = () => {
    setTimeout(() => {
      history.push("/motivators");
    }, 2000);
  };

  const handleCancel = () => {
    setFormData(initialMotivatorData);
    history.push("/motivators");
  };

  const handleDeleteRow = (index) => {
    const newSelectedData = selectedData.filter((_, i) => i !== index);
    setSelectedData(newSelectedData);
  };
   useEffect(() => {
        dispatch(loadInitialData());
    }, [dispatch]);
  return (
    <section>
      <>
        {loading && <Loading />}
        {!loading && (
          <div className="details-container">
            {alert.visible && (
              <AlertMsg
                message={alert.message}
                type={alert.type}
                onClose={() => setAlert({ ...alert, visible: false })}
              />
            )}
            <div className="container-head p-15">
              <h2>Add Motivator</h2>
            </div>
            <form onSubmit={(e) => e.preventDefault()}>
              <div className="details-row">
                <div className={`inputs-details ${errors.name ? "error" : ""}`}>
                  <label>Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    maxLength={100}
                    placeholder="Name"
                    className={errors.name ? "input-error" : ""}
                  />
                </div>

                <div className={`inputs-details ${errors.tname ? "error" : ""}`}>
                  <label>Tamil Name</label>
                  <input
                    type="text"
                    name="tname"
                    value={formData.tname}
                    onChange={handleChange}
                    maxLength={100}
                    placeholder="Tamil Name"
                    className={errors.tname ? "input-error" : ""}
                  />
                </div>
              </div>

              <div className="details-row">
                <div className={`inputs-details ${errors.mobileNo ? "error" : ""}`}>
                  <label>Mobile No</label>
                  <input
                    type="text"
                    name="mobileNo"
                    value={formData.mobileNo}
                    maxLength={10}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^\d*$/.test(value)) {
                        handleChange(e);
                      }
                    }}
                    placeholder="Mobile No"
                    className={errors.mobileNo ? "input-error" : ""}
                  />
                </div>

                <div className="inputs-details">
                  <label>Block</label>
                  <select
                    name="blockId"
                    value={formData.blockId}
                    onChange={handleChange}
                    className={errors.blockId ? "input-error" : ""}
                  >
                    <option value="">Select Block</option>
                    {getSortedOptions(blocks).map((block) => (
                      <option key={block.id} value={block.id}>
                        {block.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="details-row">
                <div className="inputs-details">
                  <label>Panchayat</label>
                  <select
                    name="panchayatId"
                    value={formData.panchayatId}
                    onChange={handleChange}
                    className={errors.panchayatId ? "input-error" : ""}
                    disabled={!formData.blockId}
                  >
                    <option value="">Select Panchayat</option>
                    {getSortedOptions(
                      panchayats.filter(
                        (panchayat) => Number(panchayat.blockId) === Number(formData.blockId)
                      )
                    ).map((panchayat) => (
                      <option key={panchayat.id} value={panchayat.id}>
                        {panchayat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="inputs-details-first">
                  <label>Habitations</label>
                  <div className="custom-dropdown">
                    <div
                      className="dropdown-header"

                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    >
                      {formData.habitationId.length > 0
                        ? `${formData.habitationId.length} selected`
                        : "Select Habits"}
                    </div>
                    {isDropdownOpen && (
                      <div className="dropdown-options">
                        <div className="dropdown-option">
                          <input
                            type="checkbox"
                            className="select-drop"
                            id="select-all"
                            disabled={!formData.panchayatId}
                            checked={
                              formData.habitationId.length ===
                              habits.filter((habit) => Number(habit.panchayatId) === Number(formData.panchayatId)).length
                            }
                            onChange={(e) => {
                              const allhabitationIds = habits
                                .filter((habit) => Number(habit.panchayatId) === Number(formData.panchayatId))
                                .map((habit) => habit.id);
                              if (e.target.checked) {
                                setFormData((prevData) => ({
                                  ...prevData,
                                  habitationId: allhabitationIds,
                                }));
                              } else {
                                setFormData((prevData) => ({
                                  ...prevData,
                                  habitationId: [],
                                }));
                              }
                            }}
                          />
                          <label htmlFor="select-all">Select All</label>
                        </div>

                        {getSortedOptions(
                          habits.filter(
                            (habit) => Number(habit.panchayatId) === Number(formData.panchayatId)
                          )
                        ).map((habit) => (
                          <div key={habit.id} className="dropdown-option">
                            <input
                              type="checkbox"
                              className="select-drop"
                              id={`option-${habit.id}`}
                              checked={formData.habitationId.includes(habit.id)}
                              onChange={() => handleHabitChange(habit.id)}
                            />
                            <label htmlFor={`option-${habit.id}`}>{habit.name}</label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {errors.habitationId && <span className="error-message">{errors.habitationId}</span>}
                </div>
                </div>
                <div className="details-row">
                  <div className="inputs-details">
                    <div className="details-button j-end">
                      <button
                        type="button"
                        className="save-btn"
                        onClick={handleAddToTable}
                      >
                        Add to Table
                      </button>
                    </div>
                  </div>
                </div>
              

              <div className="motivators-content" style={{ overflowX: "auto" }}>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Block</th>
                        <th>Panchayat</th>
                        <th>Habitations</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedData.length > 0 ? (
                        selectedData.map((data, index) => (
                          <tr key={index}>
                            <td className="text-left">{data.block}</td>
                            <td className="text-left">{data.panchayat}</td>
                            <td className="text-left">{data.habits}</td>
                            <td className="text-center">
                              <FaRegTrashCan
                                onClick={() => handleDeleteRow(index)}
                              />
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="text-center">
                            No motivators found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="details-row">
                <div className="inputs-details">
                  <div className="details-button j-end">
                    <button type="button" className="close-btn" onClick={handleCancel}>
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="save-btn"
                      onClick={handleSubmit}
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}
      </>
      <div className="file-upload-container">
        <BulkUpload />
      </div>
    </section>
  );
};

export default AddMotivator;