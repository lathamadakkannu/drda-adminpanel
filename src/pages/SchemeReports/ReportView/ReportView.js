import React, { useEffect, useState } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import "./ReportView.scss";
import { getScemeReportById } from '../../../services/api';
import Loading from '../../../components/Loading/Loading';
import { useLocation } from 'react-router-dom/cjs/react-router-dom.min';

const ReportView = () => {
    const { id, schemeID } = useParams();
    const location = useLocation();
    const [Report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const history = useHistory();
    const [reportId, setReportId] = useState(id);
    const [schemeIds, setSchemeIds] = useState(schemeID);
    const [item, setItem] = useState([]);
    const [images, setImages] = useState([]);

    const API_URL = "http://103.146.234.75:3011/api/"

    console.log("Params:", reportId, schemeIds);

    useEffect(() => {
        const getReport = async () => {
            setLoading(true);
            try {
                console.log("Fetching Report with Params:");
                const response = await getScemeReportById(schemeIds, reportId);
                setReport(response.data);
                setImages(response.data.images || []); // Initialize images from the response
                console.log(response.data.images);

                console.log(response.data);
            } catch (error) {
                console.error("Error fetching report:", error);
                setError(error.response?.data?.message || "Error fetching Report data");
            } finally {
                setLoading(false);
            }
        };

        if (schemeIds && reportId) {
            getReport();
        }
    }, [schemeIds, reportId]);

    useEffect(() => {
        if (location.state?.item) {
            setItem({ ...location.state.item });
            setReportId(location.state.item.id);
            setSchemeIds(location.state.item.schemeID); // Fix `schemeID` -> `schemeId`
        }
    }, [location.state]);


    const handleBack = () => {
        history.push('/schemes-report');
    };

    const formatDate = (dateString) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        return new Intl.DateTimeFormat("en-GB").format(date); // Formats as DD/MM/YYYY
    };

    console.log(schemeIds);



    return (
        <section>
            {loading && <Loading />}
            {error && <p>{error}</p>}
            {!loading && Report && (
                <>

                    <div className="details-container card">
                        <div className="container-head p-15">
                            <h2>Inspective Details</h2>
                            <div className="btns">
                                <span className="add-btn" onClick={handleBack}>
                                    <p>Back</p>
                                </span>
                            </div>
                        </div>

                        <>
                            {schemeIds === 1 && (
                                <form>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Scheme Name:</label>
                                            <input value={Report.schemeName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Reported Date:</label>
                                            <input value={formatDate(Report.reportedDate)} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Block Name:</label>
                                            <input value={Report.blockName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Panchayat Name:</label>
                                            <input value={Report.panchayatName || ''} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Motivator Name:</label>
                                            <input value={Report.motivatorName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Habitation Name:</label>
                                            <input value={Report.habitationName || ''} readOnly />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`1. IWSC Are there toilets and bathrooms in the premises?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q1 === true ? "Yes" : Report.q1 === false ? "No" : "N/A"}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`2. IWSC Are there toilet facilities for disabled and elderly in the campus?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q2 === true ? "Yes" : Report.q2 === false ? "No" : "N/A"}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`3. IWSC is there a toilet facility for children in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q3 === true ? "Yes" : Report.q3 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`4. IWSC Are all the toilets in the campus equipped with doors, latches, buckets and water taps?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q4 === true ? "Yes" : Report.q4 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`5. IWSC the waste discharged from the toilets in the campus is digested in which of the following ways?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.digestionMethod} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`6. Study time IWSC  Are water facilities in use in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q6 === true ? "Yes" : Report.q6 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`7. IWSC Details of water facilities in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q7WaterSpecialtie} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`8. IWSC Are there hand washing facilities in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q8 === true ? "Yes" : Report.q8 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`9. IWSC Are there cloth washing facilities in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q9 === true ? "Yes" : Report.q9 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`10. IWSC Is there electricity facility in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q10 === true ? "Yes" : Report.q10 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`11. IWSC Are there incinerator facilities in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q11 === true ? "Yes" : Report.q11 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`12. IWSC Campus Application Group Profile?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q12} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`13. IWSC Are people appointed to carry out daily maintenance of the premises?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q13} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`14. If yes, name details?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q14Name} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`15. IWSC Details of the number of people using the premises daily?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q15UserCount} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`16. IWSC Details of the amount required to maintain the premises per month?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q16MaintanceCost} readOnly />
                                        </div>
                                    </div>
                                </form>
                            )}
                        </>
                        <>
                            {schemeIds === 2 && (
                                <form>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Scheme Name:</label>
                                            <input value={Report.schemeName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Reported Date:</label>
                                            <input value={formatDate(Report.reportedDate)} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Block Name:</label>
                                            <input value={Report.blockName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Panchayat Name:</label>
                                            <input value={Report.panchayatName || ''} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Motivator Name:</label>
                                            <input value={Report.motivatorName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Habitation Name:</label>
                                            <input value={Report.habitationName || ''} readOnly />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`1. IWSC Are there toilets and bathrooms in the premises?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q1 === true ? "Yes" : Report.q1 === false ? "No" : "N/A"}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`2. IWSC Are there toilet facilities for disabled and elderly in the campus?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q2 === true ? "Yes" : Report.q2 === false ? "No" : "N/A"}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`3. IWSC is there a toilet facility for children in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q3 === true ? "Yes" : Report.q3 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`4. IWSC Are all the toilets in the campus equipped with doors, latches, buckets and water taps?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q4 === true ? "Yes" : Report.q4 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`5. IWSC the waste discharged from the toilets in the campus is digested in which of the following ways?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.digestionMethod} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`6. Study time IWSC  Are water facilities in use in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q6 === true ? "Yes" : Report.q6 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`7. IWSC Details of water facilities in the campus?    ${Report.q7WaterSpecialtie}`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q7WaterSpecialtie} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`8. IWSC Are there hand washing facilities in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q8 === true ? "Yes" : Report.q8 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`9. IWSC Are there cloth washing facilities in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q9 === true ? "Yes" : Report.q9 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`10. IWSC Is there electricity facility in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q10 === true ? "Yes" : Report.q10 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`11. IWSC Campus Application Group Profile?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q12} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`12. IWSC Are people appointed to carry out daily maintenance of the premises?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q13} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`13. If yes, name details?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q14Name} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`14. IWSC Details of the number of people using the premises daily?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q15UserCount} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`15. IWSC Details of the amount required to maintain the premises per month?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q16MaintanceCost} readOnly />
                                        </div>
                                    </div>
                                </form>
                            )}
                        </>

                        <>
                            {schemeIds === 3 && (
                                <form>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Scheme Name:</label>
                                            <input value={Report.schemeName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Reported Date:</label>
                                            <input value={formatDate(Report.reportedDate)} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Block Name:</label>
                                            <input value={Report.blockName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Panchayat Name:</label>
                                            <input value={Report.panchayatName || ''} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Motivator Name:</label>
                                            <input value={Report.motivatorName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Habitation Name:</label>
                                            <input value={Report.habitationName || ''} readOnly />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`1. CSC  Name of Campus Location?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q1 === true ? "Yes" : Report.q1 === false ? "No" : "N/A"}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`2. CSC Are there male and female toilets in the campus?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q2 === true ? "Yes" : Report.q2 === false ? "No" : "N/A"}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`3. CSC Are there toilets in the premises?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q3 === true ? "Yes" : Report.q3 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`4. CSC Are there toilet facilities for disabled and elderly in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q4 === true ? "Yes" : Report.q4 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`5. CSC Are all the toilets in the campus equipped with doors, latches, buckets and water taps?    ${Report.q5 === true ? "Yes" : Report.q5 === false ? "No" : "N/A"}`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q5 === true ? "Yes" : Report.q5 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`6. CSC The waste discharged from the toilets in the campus is digested in which of the following ways?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q6 === true ? "Yes" : Report.q6 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`7. Study Time CSC Are water facilities in use in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q7 === true ? "Yes" : Report.q7 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`8. CSC  Details of water facilities in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.waterSpecialtie} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`9. CSC Are there hand washing facilities in the premises?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q9 === true ? "Yes" : Report.q9 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`10. CSC Is there electricity facility in CSC campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q10 === true ? "Yes" : Report.q10 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`11. CSC Campus Application Group Profile?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q11} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`12. CSC  Are people appointed for daily maintenance of the premises?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q12 === true ? "Yes" : Report.q12 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`13. If yes, name details?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q13Name} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`14. CSC  Details of the number of people using the premises daily?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q14UserCount} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`15. CSC  Details of the amount required to maintain the premises per month?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q15MaintanceCost} readOnly />
                                        </div>
                                    </div>
                                </form>
                            )}
                        </>

                        <>
                            {schemeIds === 4 && (
                                <form>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Scheme Name:</label>
                                            <input value={Report.schemeName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Reported Date:</label>
                                            <input value={formatDate(Report.reportedDate)} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Block Name:</label>
                                            <input value={Report.blockName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Panchayat Name:</label>
                                            <input value={Report.panchayatName || ''} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Motivator Name:</label>
                                            <input value={Report.motivatorName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Habitation Name:</label>
                                            <input value={Report.habitationName || ''} readOnly />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`1. MINI - CSC Name of Campus Location?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q1}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`2. MINI - CSC Are there male and female toilets in the campus?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q2 === true ? "Yes" : Report.q2 === false ? "No" : "N/A"}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`3. MINI - CSC Are there toilets in the premises?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q3 === true ? "Yes" : Report.q3 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`4. MINI - CSC Are there toilet facilities for disabled and elderly in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q4 === true ? "Yes" : Report.q4 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`5. MINI - CSC Are all the toilets in the campus equipped with doors, latches, buckets and water taps?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q5 === true ? "Yes" : Report.q5 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`6. MINI - CSC The waste discharged from the toilets in the campus is digested in which of the following ways?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.digestionMethod} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`7. Study period MINI - CSC Are water facilities in use in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q7 === true ? "Yes" : Report.q7 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`8. MINI - CSC Details of water facilities in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.waterSpecialtie} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`9. MINI - CSC Are there hand washing facilities in the premises?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q9 === true ? "Yes" : Report.q9 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`10. MINI - CSC Is there electricity facility in the campus?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q10 === true ? "Yes" : Report.q10 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`11. MINI - CSC Campus Application Group Profile?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q11} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`12. MINI - CSC Are people appointed to carry out daily maintenance of the premises?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q12 === true ? "Yes" : Report.q12 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`13.If yes, name details?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q13Name} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`14. MINI - CSC Details of the number of people using the premises daily?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q14UserCount} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`15. MINI - CSC Details of the amount required to maintain the premises per month?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q15MaintanceCost} readOnly />
                                        </div>
                                    </div>
                                </form>
                            )}
                        </>

                        <>
                            {schemeIds === 5 && (
                                <form>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Scheme Name:</label>
                                            <input value={Report.schemeName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Reported Date:</label>
                                            <input value={formatDate(Report.reportedDate)} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Block Name:</label>
                                            <input value={Report.blockName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Panchayat Name:</label>
                                            <input value={Report.panchayatName || ''} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Motivator Name:</label>
                                            <input value={Report.motivatorName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Habitation Name:</label>
                                            <input value={Report.habitationName || ''} readOnly />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`1. Beneficiary Name Beneficiary IMIS ID No?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q1 === true ? "Yes" : Report.q1 === false ? "No" : "N/A"}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`2. Year of administrative sanction granted?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q2 === true ? "Yes" : Report.q2 === false ? "No" : "N/A"}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`3. Are two suction pits set up?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q3 === true ? "Yes" : Report.q3 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`4. Measurements of depth and width of suction pit (as per technical guidelines)?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q4 === true ? "Yes" : Report.q4 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`5. Are the two suction pits at least 1 meter apart?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q5 === true ? "Yes" : Report.q5 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`6. Is the junction chamber built? And is the connection of a sinkhole closed?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q6 === true ? "Yes" : Report.q6 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`7. Has a soak pit been constructed? And are they connected to the digestion tank?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q7 === true ? "Yes" : Report.q7 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`8. Is there a vent pipe?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q8 === true ? "Yes" : Report.q8 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`9. Is the base of the toilet 9 inches above floor level?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q9 === true ? "Yes" : Report.q9 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`10. Is the P-trap attached to the toilet bowl? Does it have a water seal?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q10 === true ? "Yes" : Report.q10 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`11. Is the door set up to fit the latch on the inside?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q11 === true ? "Yes" : Report.q11 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`12. Is the toilet adequately ventilated?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q12 === true ? "Yes" : Report.q12 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`13. Are the toilet doors in accordance with height guidelines?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q13 === true ? "Yes" : Report.q13 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`14. Are all toilet works fully completed during field inspection?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q14 === true ? "Yes" : Report.q14 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`15. Details of amount disbursed to beneficiary?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q15FundAmount} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`16. Is the toilet in use?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q16 === true ? "Yes" : Report.q16 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`17. If not, the reason for not using the toilet?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q17 === true ? "Yes" : Report.q17 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`18. Were there any serious defects in the construction of the toilet during the inspection?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q18 === true ? "Yes" : Report.q18 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`19. Character of the house?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.houseType} readOnly />
                                        </div>
                                    </div>
                                </form>
                            )}
                        </>

                        <>
                            {schemeIds === 6 && (
                                <form>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Scheme Name:</label>
                                            <input value={Report.schemeName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Reported Date:</label>
                                            <input value={formatDate(Report.reportedDate)} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Block Name:</label>
                                            <input value={Report.blockName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Panchayat Name:</label>
                                            <input value={Report.panchayatName || ''} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Motivator Name:</label>
                                            <input value={Report.motivatorName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Habitation Name:</label>
                                            <input value={Report.habitationName || ''} readOnly />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`1. Anganwadi  Center Code No?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q1 === true ? "Yes" : Report.q1 === false ? "No" : "N/A"}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`2. Number of children in Anganwadi Centre?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.numberofChildren}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`3. Anganwadi central toilet location?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.toiletLocation} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`4. Is Anganwadi center toilet in use?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q4 === true ? "Yes" : Report.q4 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`5. Toilet stand if not?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.toiletStand} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`6. Is the Anganwadi center toilet constructed as a child friendly toilet?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q6 === true ? "Yes" : Report.q6 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`7. If yes ?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.toiletChildOptionName} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`8. Are the Anganwadi center washrooms painted in the type of colors that children like?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q8 === true ? "Yes" : Report.q8 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`9. Are the suction pits of Anganwadi center toilets properly installed?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q9 === true ? "Yes" : Report.q9 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`10. Are there hand washing facilities for children in the Anganwadi center toilet?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q10 === true ? "Yes" : Report.q10 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`11. Does the Anganwadi center toilet have water facility for children to use?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q11 === true ? "Yes" : Report.q11 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`12. Does the Anganwadi center have drinking water facility?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q12 === true ? "Yes" : Report.q12 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`13. Does the Anganwadi center have electricity facility?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q13 === true ? "Yes" : Report.q13 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`14. Are the equipments related to health education displayed in the Anganwadi center?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q14 === true ? "Yes" : Report.q14 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`15. Is there a garden set up in the Anganwadi Centre?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q15 === true ? "Yes" : Report.q15 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                </form>
                            )}
                        </>

                        <>
                            {schemeIds === 7 && (
                                <form>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Scheme Name:</label>
                                            <input value={Report.schemeName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Reported Date:</label>
                                            <input value={formatDate(Report.reportedDate)} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Block Name:</label>
                                            <input value={Report.blockName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Panchayat Name:</label>
                                            <input value={Report.panchayatName || ''} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row d-flex">
                                        <div className="inputs-details">
                                            <label>Motivator Name:</label>
                                            <input value={Report.motivatorName || ''} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <label>Habitation Name:</label>
                                            <input value={Report.habitationName || ''} readOnly />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`1. Profile of the School?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={Report.q1}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`2. Number of students in the school?`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="inputs-details">
                                            <input
                                                style={{ border: "none" }}
                                                value={`${Report.q2boys}, ${Report.q2girls}`}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`3. Does the school need additional toilets?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q3 === true ? "Yes" : Report.q3 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`4. Detail of toilet in school?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`${Report.q4boys} , ${Report.q4girls}`} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`5. Is the school toilet in use?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q5 === true ? "Yes" : Report.q5 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`6. Toilet stand if not?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q6} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`7. Are the suction pits of the school toilets properly installed?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q7 === true ? "Yes" : Report.q7 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`8. Are there facilities for students to wash their hands in the school toilet?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q8 === true ? "Yes" : Report.q8 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`9. Does the school toilet have water facility for students to use?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q9 === true ? "Yes" : Report.q9 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`10. Does the school have purified drinking water facility?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q10 === true ? "Yes" : Report.q10 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`11. Are there any health education wall advertisements written in the school toilet?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q11 === true ? "Yes" : Report.q11 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`12. Is there a garden in the school?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q12 === true ? "Yes" : Report.q12 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`13. Is there a cesspool in the school?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q13 === true ? "Yes" : Report.q13 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`14. Is a health committee constituted in the school?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q14 === true ? "Yes" : Report.q14 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`15. Are there health facilities for adolescent girls in the school?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q15 === true ? "Yes" : Report.q15 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                    <div className="details-row1 d-flex">
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={`16. Do the students use the colonies while using the toilets?`} readOnly />
                                        </div>
                                        <div className="inputs-details">
                                            <input style={{ border: "none" }} value={Report.q16 === true ? "Yes" : Report.q16 === false ? "No" : "N/A"} readOnly />
                                        </div>
                                    </div>
                                </form>
                            )}
                        </>

                        <div className="transaction-images">
                            {Report?.images?.length > 0 && (
                                <>
                                    <img
                                        src={`http://103.146.234.75:3011/${Report.images[0].imageUrl}`}
                                        alt="Report-img"
                                        className="single-image"
                                    />

                                    <div className="image-gallery">
                                        {Report.images.slice(1).map((img, index) => (
                                            <img
                                                key={index}
                                                src={`http://103.146.234.75:3011/${img.imageUrl}`}
                                                alt={`Report-img-${index}`}
                                                className="gallery-image"
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </>
            )}
        </section>
    );
};

export default ReportView;
