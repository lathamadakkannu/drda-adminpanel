import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Loading from "../../components/Loading/Loading";

import { createMotivator, createMotivatorHabitation } from "../../services/api";
import { FaRegTrashCan } from "react-icons/fa6";
import { loadInitialData } from "../../redux/slices/housingSlice";

const AddGRS = () => {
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
    roleId: 5,
    blockId: 0,
    panchayatId: 0,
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

console.log(panchayats);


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
        roleId: formData?.roleId || 5,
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
console.log(formData);

      const updatedHabitation = {
        id: 0,
        motivatorId: motivatorId || 0,  // Ensure it's a number
        habitationId:null, // Default to 0 if undefined/null
        panchayatId: formData?.panchayatId || 0, // Default to 0 if undefined/null
        blockId: formData?.blockId || 0, // Default to 0 if undefined/null
        activeStatus: formData?.activeStatus ?? true,
      };
      
      console.log("Sending GRS Habitations:", [updatedHabitation]);

      // Step 2: Post the MotivatorHabitations data
      const habitationsResponse = await createMotivatorHabitation([updatedHabitation]);
console.log(habitationsResponse.data);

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
      // Handle any errors that occur during the process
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



  const handleMoveDetails = () => {
    setTimeout(() => {
      history.push("/grs");
    }, 2000);
  };

  const handleCancel = () => {
    setFormData(initialMotivatorData);
    history.push("/grs");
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
              <h2>Add GRS</h2>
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
            <div className="inputs-details">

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
      {/* <div className="file-upload-container">
        <BulkUpload />
      </div> */}
    </section>
  );
};

export default AddGRS;