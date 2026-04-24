import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadInitialData } from '../../../../redux/slices/housingSlice';
import * as XLSX from 'xlsx';
import './BulkUpload.scss';
import { useHistory } from 'react-router-dom/cjs/react-router-dom';
import { AiOutlineCloudUpload } from "react-icons/ai";
import { createMotivator, createMotivatorHabitation ,API_URL} from '../../../../services/api';
import axios from 'axios';


const BulkUpload = () => {
    const dispatch = useDispatch();
    const { loading, habitss } = useSelector(state => state.housingData);
    const [fileName, setFileName] = useState('');
    const history = useHistory();

    const [excelData, setExcelData] = useState([]);
    const [mappedData, setMappedData] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [errorRows, setErrorRows] = useState([]);
    const [uploadComplete, setUploadComplete] = useState(false);

    useEffect(() => {
        dispatch(loadInitialData());
    }, [dispatch]);

    useEffect(() => {
        if (!loading && excelData.length > 0) {
            console.log("Mapping Excel Data:", excelData);
            console.log(habitss);
            
            const mapped = mapExcelDataToIds(excelData, { habitss });
            setMappedData(mapped);
            console.log("Mapped Data:", mapped);
        }
    }, [loading, habitss, excelData]);
    
    // Check if motivator exists by phone number
    const checkMotivatorExists = async (phoneNumber) => {
        try {
            const response = await axios.get(`${API_URL}/Motivators/ByMobile/${phoneNumber}`);
            if (response.status === 200) {
                return response.data;
            }
            return null;
        } catch (error) {
            // 404 means motivator doesn't exist, which is expected in some cases
            if (error.response && error.response.status === 404) {
                return null;
            }
            console.error(`Error checking motivator with phone ${phoneNumber}:`, error);
            return null;
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setSelectedFile(file);
        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = (event) => {
            const binaryStr = event.target.result;
            const workbook = XLSX.read(binaryStr, { type: 'binary' });
            const worksheet = workbook.Sheets[workbook.SheetNames[0]];
            const parsedData = XLSX.utils.sheet_to_json(worksheet);
            setExcelData(parsedData);
        };
        reader.readAsBinaryString(file);
        
        // Reset states when new file is uploaded
        setUploadComplete(false);
        setErrorRows([]);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        handleFileChange({ target: { files: [file] } });
    };

    const handleDragOver = (e) => e.preventDefault();

   // Modify the handleUpload function to better track error rows
const handleUpload = async () => {
    console.log(mappedData);
    
  if (mappedData.length === 0) {
      alert('No data to submit');
      return;
  }

  // Separate valid and error rows
  const validRows = mappedData.filter(row => !row.hasError);
  const initialErrorRows = mappedData.filter(row => row.hasError);
  
  if (validRows.length === 0) {
      // Format error rows properly for download
      setErrorRows(initialErrorRows.map(row => ({
          ...row.originalRow,
          Errors: Array.isArray(row.errors) ? row.errors.join(", ") : row.errors
      })));
      alert('No valid data to submit. Please download the error file.');
      setUploadComplete(true);
      return;
  }

  setUploading(true);
  let newErrorRows = [...initialErrorRows];
  try {
    // Group data by motivator phone number (only valid rows)
    const motivatorGroups = {};

    validRows.forEach(row => {
        const phone = row.mobileNo;
        if (!phone) return;
        
        if (!motivatorGroups[phone]) {
            motivatorGroups[phone] = {
                motivator: {
                    name: row.name,
                    tname: row.tname || row.name,
                    mobileNo: phone,
                    activeStatus: true,
                    otp: row.otp || "1234",
                    password: row.password || "password123",
                    roleId: 4,
                },
                habitation: {
                    habitationId: null,
                    blockId: row.blockId,
                    panchayatId: row.panchayatId,
                }
            };
        }
    });

    console.log("Motivator Groups:", motivatorGroups);

    // Process each motivator group
    for (const phone of Object.keys(motivatorGroups)) {
        const group = motivatorGroups[phone];

        try {
            // Check if motivator already exists
            let motivator = await checkMotivatorExists(phone);
            let motivatorId = motivator ? motivator.id : null;

            if (motivator) {
                console.log(`Motivator with phone ${phone} already exists (ID: ${motivator.id})`);

                setErrorRows(prevErrors => [
                    ...prevErrors,
                    {
                        ...group.motivator, // Include full data
                        Errors: "User already exists",
                        hasError: true
                    }
                ]);
            } else {
                // Create new motivator if not existing
                console.log(`Creating new motivator: ${group.motivator.name}`);
                const createResponse = await createMotivator(group.motivator);
                motivator = createResponse.data;
                motivatorId = motivator.id;
                console.log(`Created motivator with ID: ${motivatorId}`);
            }

          
            if (motivatorId) {
                console.log("srsrt");
                
                const habitationLinks = {
                    id: 0,
                    motivatorId,
                    habitationId: null,
                    blockId: group.habitation.blockId,  // FIXED: Used correct reference
                    panchayatId: group.habitation.panchayatId,
                    activeStatus: true
                };

                console.log("Habitation links:", habitationLinks);
                const response = await createMotivatorHabitation([habitationLinks]);
                console.log("Habitation link response:", response.data);
            }

        } catch (error) {
              console.error(`Error processing motivator ${phone}:`, error);
              const rowsWithPhone = validRows.filter(r => r.mobileNo === phone);
              rowsWithPhone.forEach(row => {
                  newErrorRows.push({
                      ...row,
                      originalRow: row.originalRow,
                      hasError: true,
                      errors: [error.response?.data?.message || "API error: " + (error.message || "Unknown error")]
                  });
              });
          }
      }
      
      setUploadComplete(true);
      
      // Format all error rows properly for export
      const formattedErrorRows = newErrorRows.map(row => ({
          ...row.originalRow,
          Errors: Array.isArray(row.errors) ? row.errors.join(", ") : row.errors || "Unknown error"
      }));
      
      setErrorRows(formattedErrorRows);
      
      if (newErrorRows.length === 0) {
          alert('All data successfully uploaded');
      } else if (newErrorRows.length === initialErrorRows.length) {
          alert('Upload completed. Some rows had validation errors. Please download the error file.');
      } else {
          alert('Upload completed. Some rows had errors. Please download the error file.');
      }
      
  } catch (error) {
      console.error("Unexpected error:", error);
      alert("An unexpected error occurred.");
      setUploadComplete(true);
  }

  setUploading(false);
};

// Update the exportErrorRowsToExcel function to handle error data more consistently
const exportErrorRowsToExcel = (errorRows) => {
  // Create a clean copy of the error data for Excel export
  const exportData = errorRows.map(row => {
      const cleanRow = {...row};
      
      // Make sure errors are formatted correctly
      if (!cleanRow.Errors) {
          if (Array.isArray(cleanRow.errors)) {
              cleanRow.Errors = cleanRow.errors.join(", ");
          } else if (typeof cleanRow.errors === 'string') {
              cleanRow.Errors = cleanRow.errors;
          } else {
              cleanRow.Errors = "Unknown error";
          }
      }
      
      // Remove internal error properties to keep the Excel file clean
      delete cleanRow.errors;
      delete cleanRow.hasError;
      
      return cleanRow;
  });
  
  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Errors");
  XLSX.writeFile(workbook, "upload_errors.xlsx");
};

    const handleCancel = () => {
        setSelectedFile(null);
        setExcelData([]);
        setMappedData([]);
        setErrorRows([]);
        setUploadComplete(false);
    };

    const handleDownloadErrorFile = () => {
      console.log("yt");

        exportErrorRowsToExcel(errorRows);
        console.log(errorRows);
        
    };

    // Reset states for a new upload
    const handleReset = () => {
        setSelectedFile(null);
        setFileName('');
        setExcelData([]);
        setMappedData([]);
        setErrorRows([]);
        setUploadComplete(false);
    };

    return (
        <div className='bulkupload'>
            <div className='bulkupload-container'>
                <div className='bulkupload-head'>
                    <h2>Bulk Upload</h2>
                    <a className='save-btn' href="/BulkUpload-user.xlsx" download>Download Template</a>
                </div>

                {uploadComplete && errorRows.length > 0 ? (
                    <div className='upload-complete'>
                        <div className='error-message'>
                            <h3>Upload Complete with Errors</h3>
                            <p>{errorRows.length} rows could not be uploaded due to errors.</p>
                            <div className='action-buttons'>
                                <button className='save-btn' onClick={handleDownloadErrorFile}>
                                    Download Error File
                                </button>
                                <button className='close-btn' onClick={handleReset}>
                                    Upload Another File
                                </button>
                                <button className='secondary-btn' onClick={() => history.goBack()}>
                                    Return to List
                                </button>
                            </div>
                        </div>
                    </div>
                ) : uploadComplete && errorRows.length === 0 ? (
                    <div className='upload-complete'>
                        <div className='success-message'>
                            <h3>Upload Successful</h3>
                            <p>All records were uploaded successfully.</p>
                            <div className='action-buttons'>
                                <button className='save-btn' onClick={handleReset}>
                                    Upload Another File
                                </button>
                                <button className='secondary-btn' onClick={() => history.goBack()}>
                                    Return to List
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className='bulkupload-content'>
                        <div onDragOver={handleDragOver} onDrop={handleDrop} className='drop-box'>
                            <input
                                id="fileInput"
                                type="file"
                                accept=".xls,.xlsx"
                                onChange={handleFileChange}
                                style={{ display: 'none' }}
                            />
                            <label htmlFor="fileInput">
                                {selectedFile ? (
                                    <div className='upload-box'>
                                        <p>{fileName}</p>
                                        <div className='details-button'>
                                            <button className='save-btn' onClick={handleUpload} disabled={uploading}>
                                                {uploading ? 'Uploading...' : 'Upload'}
                                            </button>
                                            <button className='close-btn' onClick={handleCancel}>Cancel</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className='pre'>
                                        <AiOutlineCloudUpload />
                                        <p>Drag & drop files here or</p>
                                        <button onClick={() => document.getElementById('fileInput').click()}>Browse</button>
                                    </div>
                                )}
                            </label>
                        </div>

                        {excelData.length > 0 && (
                            <div className='excel-data table-container'>
                                <h3>Excel Data Preview:</h3>
                                <table className='custom-table'>
                                    <thead>
                                        <tr>
                                            {Object.keys(excelData[0]).map((key) => (
                                                key !== '__rowNum__' && <th key={key}>{key}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {excelData.slice(0, 5).map((row, index) => (
                                            <tr key={index}>
                                                {Object.keys(excelData[0]).map((key) => (
                                                    key !== '__rowNum__' && (
                                                        <td key={key}>
                                                            {row[key] !== undefined ? row[key] : 'N/A'}
                                                        </td>
                                                    )
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {excelData.length > 5 && (
                                    <p className="text-muted">Showing {Math.min(5, excelData.length)} of {excelData.length} rows</p>
                                )}
                            </div>
                        )}

                        {mappedData.length > 0 && mappedData.some(row => row.hasError) && (
                            <div className='validation-errors table-container'>
                                <h3>Validation Errors:</h3>
                                <table className='custom-table'>
                                    <thead>
                                        <tr>
                                            <th>Block</th>
                                            <th>Panchayat</th>
                                            <th>Habitation</th>
                                            <th>Motivator</th>
                                            <th>Phone</th>
                                            <th>Error</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {mappedData
                                            .filter(row => row.hasError)
                                            .map((row, index) => (
                                                <tr key={index}>
                                                    <td>{row.originalRow.BlockName || 'N/A'}</td>
                                                    <td>{row.originalRow.VillagePanchayatsName || 'N/A'}</td>
                                                    <td>{row.originalRow.HabitationName || 'N/A'}</td>
                                                    <td>{row.originalRow.NameMotivator || 'N/A'}</td>
                                                    <td>{row.originalRow.MotivatorPhoneNumber || 'N/A'}</td>
                                                    <td className="text-danger">{Array.isArray(row.errors) ? row.errors.join(", ") : row.errors}</td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

// Updated mapExcelDataToIds function to handle the API response structure and column name differences
const mapExcelDataToIds = (excelData, apiData) => {
    const { habitss = [] } = apiData; // Get habitation data from API
console.log(excelData);

    return excelData.map(row => {
        // Check for required fields
        const missingFields = [];
      
        if (!row.BlockName) missingFields.push("BlockName");
        if (!row.VillagePanchayatsName) missingFields.push("VillagePanchayatsName");
        if (!row.NameMotivator) missingFields.push("NameMotivator");
        if (!row.MotivatorPhoneNumber) missingFields.push("MotivatorPhoneNumber");
        
        if (missingFields.length > 0) {
            return {
                originalRow: row,
                errors: [`Missing required fields: ${missingFields.join(", ")}`],
                hasError: true
            };
        }

        // Clean up input data by trimming whitespace
     
        const blockName = String(row.BlockName).trim();
        const panchayatName = String(row.VillagePanchayatsName).trim();

        // Find matching habitation based on all three criteria
        const habitation = habitss.find(h => 

            h.blockName.trim().toLowerCase() === blockName.toLowerCase() &&
            h.panchayatName.trim().toLowerCase() === panchayatName.toLowerCase()
        );

        if (!habitation) {
            return {
                originalRow: row,
                errors: [`Habitation not found: Block=${blockName}, Panchayat=${panchayatName}`],
                hasError: true
            };
        }

        // Return the mapped data with correct IDs
        return {
            blockId: habitation.blockID,
            panchayatId: habitation.panchayatID,
            habitationId: habitation.habitationID,
            name: row.NameMotivator.trim(), // Changed from MotivatorName to NameMotivator
            tname: row.NameMotivator.trim(),
            mobileNo: String(row.MotivatorPhoneNumber).trim(),
            activeStatus: true,
            roleId:4,
            otp: row.otp || "1234",
            password: row.password || "password123",
            originalRow: row,
            hasError: false
        };
    });
};

export default BulkUpload;