import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Loading from "../../components/Loading/Loading";
import { createStreet, fetchHabitations } from "../../services/api";
import { loadInitialData } from "../../redux/slices/housingSlice";
import StreetBulkUpload from "./StreetBulkUpload/StreetBulkUpload";

const AddStreet = () => {
  const dispatch = useDispatch();
  const history = useHistory();
  
  const initialStreetData = {
    id: 0,
    blockId: 0,
    panchayatId: 0,
    habitationId: 0,
    name: "",
    tName: "",
    activeStatus: true, // Default set to true
  };

  const [formData, setFormData] = useState(initialStreetData);
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" });
  const [loading, setLoading] = useState(false);
  const [allHabitations, setAllHabitations] = useState([]);
  
  // Add default empty arrays in case the data is undefined
  const { blocks = [], panchayats = [] } = useSelector((state) => state.housingData || {});

  useEffect(() => {
    dispatch(loadInitialData());
    fetchAllHabitations();
  }, [dispatch]);

  const fetchAllHabitations = async () => {
    try {
      const response = await fetchHabitations();
      setAllHabitations(response.data || []);
    } catch (error) {
      console.error("Error fetching habitations:", error);
      setAllHabitations([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData((prevData) => ({
      ...prevData,
      [name]: name.endsWith("Id") ? Number(value) : value,
      ...(name === "blockId" && { panchayatId: 0, habitationId: 0 }),
      ...(name === "panchayatId" && { habitationId: 0 }),
    }));
    
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
      isValid = false;
    }

    if (!formData.tName.trim()) {
      newErrors.tName = "Tamil Name is required";
      isValid = false;
    }

    if (formData.blockId === 0) {
      newErrors.blockId = "Block is required";
      isValid = false;
    }

    if (formData.panchayatId === 0) {
      newErrors.panchayatId = "Panchayat is required";
      isValid = false;
    }

    if (formData.habitationId === 0) {
      newErrors.habitationId = "Habitation is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await createStreet({
        ...formData,
        activeStatus: true // Ensure activeStatus is always true
      });
      
      if (response.status !== 200 && response.status !== 201) {
        throw new Error(`Failed to submit the form. Status: ${response.status}`);
      }

      setAlert({
        visible: true,
        message: "Street added successfully!",
        type: "success",
      });

      setFormData(initialStreetData);
      setTimeout(() => {
        history.push("/street");
      }, 2000);
    } catch (error) {
      console.error("API Error:", error.response || error.message);
      setAlert({
        visible: true,
        message: "Error adding street. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const getSortedOptions = (options = []) => {
    return options
      .filter((option) => option && option.name && option.name.trim() !== "")
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  const filteredPanchayats = getSortedOptions(
    (panchayats || []).filter(
      (panchayat) => panchayat && panchayat.blockId === formData.blockId
    )
  );

  const filteredHabitations = getSortedOptions(
    (allHabitations || []).filter(
      (habitation) => habitation && habitation.panchayatId === formData.panchayatId
    )
  );

  const handleCancel = () => {
    setFormData(initialStreetData);
    history.push("/street");
  };

  return (
    <section>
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
            <h2>Add Street</h2>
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
                {errors.name && (
                  <span className="error-message">{errors.name}</span>
                )}
              </div>

              <div className={`inputs-details ${errors.tName ? "error" : ""}`}>
                <label>Tamil Name</label>
                <input
                  type="text"
                  name="tName"
                  value={formData.tName}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="Tamil Name"
                  className={errors.tName ? "input-error" : ""}
                />
                {errors.tName && (
                  <span className="error-message">{errors.tName}</span>
                )}
              </div>
            </div>

            <div className="details-row">
              <div className={`inputs-details ${errors.blockId ? "error" : ""}`}>
                <label>Block</label>
                <select
                  name="blockId"
                  value={formData.blockId}
                  onChange={handleChange}
                  className={errors.blockId ? "input-error" : ""}
                >
                  <option value={0}>Select Block</option>
                  {getSortedOptions(blocks).map((block) => (
                    <option key={block.id} value={block.id}>
                      {block.name}
                    </option>
                  ))}
                </select>
                {errors.blockId && (
                  <span className="error-message">{errors.blockId}</span>
                )}
              </div>

              <div className={`inputs-details ${errors.panchayatId ? "error" : ""}`}>
                <label>Panchayat</label>
                <select
                  name="panchayatId"
                  value={formData.panchayatId}
                  onChange={handleChange}
                  className={errors.panchayatId ? "input-error" : ""}
                  disabled={!formData.blockId}
                >
                  <option value={0}>Select Panchayat</option>
                  {filteredPanchayats.map((panchayat) => (
                    <option key={panchayat.id} value={panchayat.id}>
                      {panchayat.name}
                    </option>
                  ))}
                </select>
                {errors.panchayatId && (
                  <span className="error-message">{errors.panchayatId}</span>
                )}
              </div>
            </div>

            <div className="details-row">
              <div className={`inputs-details ${errors.habitationId ? "error" : ""}`}>
                <label>Habitation</label>
                <select
                  name="habitationId"
                  value={formData.habitationId}
                  onChange={handleChange}
                  className={errors.habitationId ? "input-error" : ""}
                  disabled={!formData.panchayatId}
                >
                  <option value={0}>Select Habitation</option>
                  {filteredHabitations.map((habitation) => (
                    <option key={habitation.id} value={habitation.id}>
                      {habitation.name}
                    </option>
                  ))}
                </select>
                {errors.habitationId && (
                  <span className="error-message">{errors.habitationId}</span>
                )}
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
      <div className="file-upload-container">
        <StreetBulkUpload />
      </div>
    </section>
  );
};

export default AddStreet;