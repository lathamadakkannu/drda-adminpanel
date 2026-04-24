import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FaRegEye } from "react-icons/fa";
import { MdDeleteOutline } from "react-icons/md";
import { deleteMotivatorHabitation } from "../../services/api";
import AlertMsg from "../../components/AlertMsg/AlertMsg";
import Pagination from "../../utils/Pagination";

const MotivatorView = () => {
  const { motivatorId } = useParams(); // Get motivatorId from URL
  const [motivator, setMotivator] = useState(null);
  const [habitations, setHabitations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [motivatorToDelete, setMotivatorToDelete] = useState(null);
   const [isLoading, setIsLoading] = useState(false);
   const [alert, setAlert] = useState({ visible: false, message: "", type: "" });
   const [currentPage, setCurrentPage] = useState(0);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const fetchMotivatorDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch motivator details
        const motivatorResponse = await fetch(
          `http://103.146.234.75:3011/api/Motivators/${motivatorId}`
        );
        if (!motivatorResponse.ok) {
          throw new Error(
            `Failed to fetch motivator details. Status: ${motivatorResponse.status}`
          );
        }
        const motivatorData = await motivatorResponse.json();
        setMotivator(motivatorData);
        setCurrentPage(0);

        // Fetch motivator habitations
        const habitationResponse = await fetch(
          `http://103.146.234.75:3011/api/MotivatorHabitations/ByMotivatorID/${motivatorId}`
        );
        if (!habitationResponse.ok) {
          throw new Error(
            `Failed to fetch habitation data. Status: ${habitationResponse.status}`
          );
        }
        const habitationData = await habitationResponse.json();
        setHabitations(habitationData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {

    if (motivatorId) {
      fetchMotivatorDetails();
    }
  }, [motivatorId]);


    const handleDeleteMotivator = async () => {
      if (!motivatorToDelete) return;
      setIsDeleteModalOpen(false);
      setLoading(true);
      try {
        await deleteMotivatorHabitation(motivatorToDelete.id);
    setCurrentPage(0);

        handleCancel();
        setAlert({
          visible: true,
          message: "Motivator Habitation deleted successfully!",
          type: "success",
        });
       
      fetchMotivatorDetails();

      } catch (error) {
        console.error("Error deleting motivator Habitation:", error);
        setAlert({
          visible: true,
          message: "Error deleting motivator Habitation . Please try again.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };
  
    const handleDeleteIconClick = (motivator) => {
        console.log(motivator);
        
      setMotivatorToDelete(motivator);
      setIsDeleteModalOpen(true);
    };
   const toggleDeleteModal = () => {
    setIsDeleteModalOpen(!isDeleteModalOpen);
    setMotivatorToDelete(null);
  };
  const handleCancel = () => {
   
    setIsDeleteModalOpen(false);
    setMotivatorToDelete(null);
 
  };
  const motivatorsPerPage = 15;

  const pageCount = Math.ceil(habitations.length / motivatorsPerPage);
  console.log(habitations);
  console.log(pageCount);
  
    const getCurrentPageMotivators = () => {
      const startIndex = currentPage * motivatorsPerPage;
      const endIndex = startIndex + motivatorsPerPage;
      return habitations.slice(startIndex, endIndex);
    };
  console.log(getCurrentPageMotivators);
  
  return (
    <div>
      <h2>Motivator Details</h2>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      {alert.visible && (
            <AlertMsg
              message={alert.message}
              type={alert.type}
              onClose={() => setAlert({ ...alert, visible: false })}
            />
          )}
      {motivator && (
        <div className="details-container">
        <form>
          <div className="details-row">
            <div className={`inputs-details`}>
              <label>Name</label>
              <input
                type="text"
                name="name"
                value={motivator?.name || ""}
                readOnly
              />
            </div>

            <div className={`inputs-details `}>
              <label>Tamil Name</label>
              <input type="text" name="tname" value={motivator?.tname || ""} />
            </div>
          </div>

          <div className="details-row">
            {/* Mobile No Field (Only Numbers, Max 10 Digits) */}
            <div className={`inputs-details`}>
              <label>Mobile No</label>
              <input
                type="text"
                name="mobileNo"
                value={motivator?.mobileNo || ""}
              />
            </div>
              <div className="inputs-details">
              <label>Status</label>
              <input
                type="text"
                value={motivator?.activeStatus ? "Active" : "Inactive"}
                readOnly
                className={
                  motivator?.activeStatus ? "status-active" : "status-inactive"
                }
              />
            </div>
          </div>

          
        </form>
        </div>
      )}

      <div className="motivators-content box-shadow" style={{ overflowX: "auto" }}>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
   <th className="w-5">S.NO </th>

                <th>Block</th>
                <th>Panchayat</th>
                <th>Habitations</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {getCurrentPageMotivators().length > 0
                ? getCurrentPageMotivators().map((item, index) => (
                    <tr key={item.habitationID}>
   <td className="text-center w-5">{index + 1}</td>

                      <td>
                        {item.blockName} 
                        {/* ({item.tBlock}) */}
                      </td>
                      <td>
                        {item.panchayatName}
                         {/* ({item.tPanchayat}) */}
                      </td>
                      <td>
                        {item.habitationName}
                         {/* ({item.tHabitation}) */}
                      </td>
                      <td>
                          <MdDeleteOutline     onClick={() => handleDeleteIconClick(item)}/>
                      </td>
                    </tr>
                  ))
                : !loading && (
                    <tr>
                      <td colSpan="5" style={{ textAlign: "center" }}>
                        No habitations assigned.
                      </td>
                    </tr>
                  )}
            </tbody>
          </table>
        </div>
          <Pagination
                        currentPage={currentPage}
                        pageCount={pageCount}
                        setCurrentPage={setCurrentPage}
                      />
      </div>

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

export default MotivatorView;
