import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as XLSX from 'xlsx';
import './StreetBulkUpload.scss';
import { useHistory } from 'react-router-dom/cjs/react-router-dom';
import { AiOutlineCloudUpload } from "react-icons/ai";
import { loadInitialData } from '../../../redux/slices/housingSlice';
import { createStreet } from '../../../services/api';

const StreetBulkUpload = () => {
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
            const mapped = mapExcelDataToIds(excelData, { habitss });
            setMappedData(mapped);
        }
    }, [loading, habitss, excelData]);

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

        setUploadComplete(false);
        setErrorRows([]);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        handleFileChange({ target: { files: [file] } });
    };

    const handleDragOver = (e) => e.preventDefault();

    const handleUpload = async () => {
        if (mappedData.length === 0) {
            alert('No data to submit');
            return;
        }

        const validRows = mappedData.filter(row => !row.hasError);
        const initialErrorRows = mappedData.filter(row => row.hasError);

        if (validRows.length === 0) {
            setErrorRows(initialErrorRows.map(row => ({
                ...row.originalRow,
                Row: row.rowNumber,
                Errors: Array.isArray(row.errors) ? row.errors.join(", ") : row.errors
            })));
            alert('No valid data to submit. Please download the error file.');
            setUploadComplete(true);
            return;
        }

        setUploading(true);
        let newErrorRows = [...initialErrorRows];
        let successCount = 0;

        try {
            // Process in batches for better performance
            const batchSize = 10;
            for (let i = 0; i < validRows.length; i += batchSize) {
                const batch = validRows.slice(i, i + batchSize);

                // Process batch in parallel
                const results = await Promise.allSettled(
                    batch.map(async (row) => {
                        try {
                            const streetData = {
                                id: 0,
                                blockId: row.blockId,
                                panchayatId: row.panchayatId,
                                habitationId: row.habitationId,
                                name: row.name,
                                tName: row.tName,
                                activeStatus: true
                            };

                            await createStreet(streetData);
                            return { success: true, row };
                        } catch (error) {
                            return {
                                success: false,
                                row,
                                error: error.response?.data?.message || error.message || "Unknown error"
                            };
                        }
                    })
                );

                // Process results
                results.forEach(result => {
                    if (result.value.success) {
                        successCount++;
                    } else {
                        newErrorRows.push({
                            ...result.value.row,
                            originalRow: result.value.row.originalRow,
                            hasError: true,
                            errors: [result.value.error],
                            rowNumber: result.value.row.rowNumber
                        });
                    }
                });

                // Update progress (you could add a progress bar)
                console.log(`Processed ${Math.min(i + batchSize, validRows.length)}/${validRows.length} rows`);
            }

            setUploadComplete(true);

            const formattedErrorRows = newErrorRows.map(row => ({
                ...row.originalRow,
                Row: row.rowNumber,
                Errors: Array.isArray(row.errors) ? row.errors.join(", ") : row.errors || "Unknown error"
            }));

            setErrorRows(formattedErrorRows);

            // Show comprehensive summary
            alert(`Upload complete:
    - Successful: ${successCount}
    - Failed: ${newErrorRows.length}
    ${newErrorRows.length > 0 ? 'Please download the error file for details.' : ''}`);
        } catch (error) {
            console.error("Unexpected error:", error);
            alert("An unexpected error occurred during upload.");
            setUploadComplete(true);
        }

        setUploading(false);
    };

    const exportErrorRowsToExcel = (errorRows) => {
        const exportData = errorRows.map(row => {
            const cleanRow = { ...row };

            if (!cleanRow.Errors) {
                if (Array.isArray(cleanRow.errors)) {
                    cleanRow.Errors = cleanRow.errors.join(", ");
                } else if (typeof cleanRow.errors === 'string') {
                    cleanRow.Errors = cleanRow.errors;
                } else {
                    cleanRow.Errors = "Unknown error";
                }
            }

            delete cleanRow.errors;
            delete cleanRow.hasError;

            return cleanRow;
        });

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Errors");
        XLSX.writeFile(workbook, "street_upload_errors.xlsx");
    };

    const handleCancel = () => {
        setSelectedFile(null);
        setExcelData([]);
        setMappedData([]);
        setErrorRows([]);
        setUploadComplete(false);
    };

    const handleDownloadErrorFile = () => {
        exportErrorRowsToExcel(errorRows);
    };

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
                    <h2>Street Bulk Upload</h2>
                    <a className='save-btn' href="StreetBulkUpload.xlsx" download>Download Template</a>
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
                            <p>All streets were uploaded successfully.</p>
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
                                <h3>Excel Data Preview (Validated):</h3>
                                <table className='custom-table'>
                                    <thead>
                                        <tr>
                                            <th>Row</th>
                                            {Object.keys(excelData[0]).map((key) => (
                                                key !== '__rowNum__' && <th key={key}>{key}</th>
                                            ))}
                                            {/* Show mapped IDs if needed */}
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {excelData.map((row, index) => {
                                            const mappedRow = mappedData[index] || {};
                                            const isError = mappedRow.hasError;

                                            return (
                                                <tr key={index} className={isError ? 'error-row' : ''}>
                                                    <td>{index + 2}</td> {/* Excel row numbers (header=1) */}

                                                    {/* Original Excel Data */}
                                                    {Object.keys(excelData[0]).map((key) => (
                                                        key !== '__rowNum__' && (
                                                            <td key={key}>
                                                                {row[key] !== undefined ? row[key] : 'N/A'}
                                                            </td>
                                                        )
                                                    ))}

                                                    {/* Validation Status */}
                                                    <td className={isError ? 'text-center' : 'text-center'}>
                                                        {isError ? '❌ Error' : '✔ Valid'}

                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>

                                {excelData.length > 0 && (
                                    <p className="text-muted">
                                        Showing {Math.min(excelData.length)} of {excelData.length} rows
                                    </p>
                                )}

                                {/* Validation Summary */}
                                <div className="validation-summary">
                                    <p>
                                        <strong>Validation Results:</strong>
                                        <span className="text-success">
                                            {mappedData.filter(r => !r.hasError).length} valid
                                        </span>,
                                        <span className="text-danger">
                                            {mappedData.filter(r => r.hasError).length} with errors
                                        </span>
                                    </p>
                                </div>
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
                                            <th>Street Name</th>
                                            <th>Street Name Tamil</th>
                                            <th>Error</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {mappedData
                                            .filter(row => row.hasError)
                                            .map((row, index) => (
                                                <tr key={index}>
                                                    <td>{row.originalRow.BlockName || 'N/A'}</td>
                                                    <td>{row.originalRow.PanchayatName || 'N/A'}</td>
                                                    <td>{row.originalRow.HabitationName || 'N/A'}</td>
                                                    <td>{row.originalRow.StreetName || 'N/A'}</td>
                                                    <td>{row.originalRow.StreetNameTamil || 'N/A'}</td>
                                                    <td className="text-left w-5">
                                                        {Array.isArray(row.errors)
                                                            ? row.errors.join(", ").slice(0, 40) + (row.errors.join(", ").length > 40 ? "..." : "")
                                                            : row.errors.length > 40
                                                                ? row.errors.slice(0, 40) + "..."
                                                                : row.errors}
                                                    </td>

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

const mapExcelDataToIds = (excelData, apiData) => {
    const { habitss = [] } = apiData;

    // Create a lookup map for faster searching
    const habitationMap = new Map();
    habitss.forEach(hab => {
        const key = `${hab.blockName.toLowerCase().trim()}|${hab.panchayatName.toLowerCase().trim()}|${hab.habitationName.toLowerCase().trim()}`;
        habitationMap.set(key, hab);
    });

    return excelData.map((row, index) => {
        const errors = [];

        // Check required fields
        if (!row.BlockName) errors.push("BlockName is required");
        if (!row.PanchayatName) errors.push("PanchayatName is required");
        if (!row.HabitationName) errors.push("HabitationName is required");
        if (!row.StreetName) errors.push("StreetName is required");
        if (!row.StreetNameTamil) errors.push("StreetNameTamil is required");

        if (errors.length > 0) {
            return {
                originalRow: row,
                errors,
                hasError: true,
                rowNumber: index + 2 // +2 because Excel rows start at 1 and header is row 1
            };
        }

        // Clean and prepare search values
        const blockName = String(row.BlockName).trim().toLowerCase();
        const panchayatName = String(row.PanchayatName).trim().toLowerCase();
        const habitationName = String(row.HabitationName).trim().toLowerCase();

        const searchKey = `${blockName}|${panchayatName}|${habitationName}`;
        const habitation = habitationMap.get(searchKey);

        if (!habitation) {
            // Try to find similar habitations for better error message
            const similar = habitss.filter(h =>
                h.blockName.toLowerCase().includes(blockName) ||
                h.panchayatName.toLowerCase().includes(panchayatName) ||
                h.habitationName.toLowerCase().includes(habitationName)
            ).slice(0, 3); // Show max 3 similar

            let errorMsg = `Habitation not found: ${row.HabitationName}`;
            if (similar.length > 0) {
                errorMsg += `. Similar habitations: ${similar.map(h =>
                    `${h.blockName}/${h.panchayatName}/${h.habitationName}`
                ).join('; ')}`;
            }

            errors.push(errorMsg);
            return {
                originalRow: row,
                errors,
                hasError: true,
                rowNumber: index + 2
            };
        }

        return {
            blockId: habitation.blockID,
            panchayatId: habitation.panchayatID,
            habitationId: habitation.habitationID,
            name: String(row.StreetName).trim(),
            tName: String(row.StreetNameTamil).trim(),
            activeStatus: true,
            originalRow: row,
            hasError: false,
            rowNumber: index + 2
        };
    });
};

export default StreetBulkUpload;