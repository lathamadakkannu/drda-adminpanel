import React, { useState, useEffect } from 'react';
import { FaChevronDown, FaChevronRight, FaSearch, FaFileExport } from 'react-icons/fa';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { fetchDrilldownReportforToday } from '../../services/api';
import Loading from '../../components/Loading/Loading';
import AlertMsg from '../../components/AlertMsg/AlertMsg';
import './DrillDownReports.scss';

const DrillDownReports = () => {
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [expandedBlocks, setExpandedBlocks] = useState({});
  const [alert, setAlert] = useState({ visible: false, message: '', type: '' });

  // Structure the data hierarchically
  const structuredData = rawData.reduce((acc, item) => {
    let scheme = acc.find(s => s.schemeId === item.schemeId);
    if (!scheme) {
      scheme = {
        schemeId: item.schemeId,
        schemeName: item.schemeName,
        blocks: []
      };
      acc.push(scheme);
    }

    let block = scheme.blocks.find(b => b.blockId === item.blockId);
    if (!block) {
      block = {
        blockId: item.blockId,
        blockName: item.blockName,
        panchayats: []
      };
      scheme.blocks.push(block);
    }

    let panchayat = block.panchayats.find(p => p.panchayatId === item.panchayatId);
    if (!panchayat) {
      panchayat = {
        panchayatId: item.panchayatId,
        panchayatName: item.panchayatName,
        habitations: []
      };
      block.panchayats.push(panchayat);
    }

    let habitation = panchayat.habitations.find(h => h.habitationId === item.habitationId);
    if (!habitation) {
      habitation = {
        habitationId: item.habitationId,
        habitationName: item.habitationName,
        motivators: []
      };
      panchayat.habitations.push(habitation);
    }

    habitation.motivators.push({
      motivatorId: item.motivatorId,
      motivatorName: item.motivatorName,
      noofReported: item.noofReported
    });

    return acc;
  }, []);

  // Get unique scheme names
  const schemeNames = [...new Set(structuredData.map(scheme => scheme.schemeName))];

  // Filter data based on selected scheme and search term
  const filteredData = selectedScheme 
    ? structuredData.find(scheme => scheme.schemeName === selectedScheme)?.blocks || []
    : [];

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await fetchDrilldownReportforToday();
      setRawData(response.data);
      // Select first scheme by default if available
      if (response.data.length > 0) {
        const firstSchemeName = structuredData[0]?.schemeName;
        if (firstSchemeName) {
          setSelectedScheme(firstSchemeName);
        }
      }
    } catch (error) {
      console.error('Error fetching drilldown reports:', error);
      setAlert({
        visible: true,
        message: 'Failed to fetch reports. Please try again.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const toggleBlock = (blockId) => {
    setExpandedBlocks(prev => ({
      ...prev,
      [blockId]: !prev[blockId]
    }));
  };

  const isBlockExpanded = (blockId) => {
    return expandedBlocks[blockId] || false;
  };

  const exportToExcel = () => {
    try {
      const exportData = structuredData
        .filter(scheme => scheme.schemeName === selectedScheme)
        .flatMap(scheme => 
          scheme.blocks.flatMap(block => 
            block.panchayats.flatMap(panchayat => 
              panchayat.habitations.flatMap(habitation => 
                habitation.motivators.map(motivator => ({
                  'Scheme': scheme.schemeName,
                  'Block': block.blockName,
                  'Panchayat': panchayat.panchayatName,
                  'Habitation': habitation.habitationName,
                  'Motivator': motivator.motivatorName,
                  'Reported': motivator.noofReported
                }))
              )
            )
          )
        );

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Drilldown Report');
      
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const file = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(file, 'Drilldown_Report.xlsx');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      setAlert({
        visible: true,
        message: 'Failed to export report. Please try again.',
        type: 'error'
      });
    }
  };

  const renderBlockRow = (block) => {
    const expanded = isBlockExpanded(block.blockId);
    
    return (
      <React.Fragment key={`block-${block.blockId}`}>
        <tr 
          className="block-row"
          onClick={() => toggleBlock(block.blockId)}
        >
          <td>
            <span className="toggle-icon">
              {expanded ? <FaChevronDown /> : <FaChevronRight />}
            </span>
            {block.blockName}
          </td>
          <td colSpan="4"></td>
        </tr>
        {expanded && block.panchayats.map(panchayat => 
          renderPanchayatRow(panchayat, block.blockId)
        )}
      </React.Fragment>
    );
  };

  const renderPanchayatRow = (panchayat, blockId) => {
    return (
      <React.Fragment key={`panchayat-${panchayat.panchayatId}`}>
        <tr className="panchayat-row">
          <td></td>
          <td>{panchayat.panchayatName}</td>
          <td colSpan="3"></td>
        </tr>
        {panchayat.habitations.map(habitation => 
          renderHabitationRow(habitation, panchayat.panchayatId)
        )}
      </React.Fragment>
    );
  };

  const renderHabitationRow = (habitation, panchayatId) => {
    return (
      <React.Fragment key={`habitation-${habitation.habitationId}`}>
        <tr className="habitation-row">
          <td colSpan="2"></td>
          <td>{habitation.habitationName}</td>
          <td colSpan="2"></td>
        </tr>
        {habitation.motivators.map(renderMotivatorRow)}
      </React.Fragment>
    );
  };

  const renderMotivatorRow = (motivator) => {
    return (
      <tr key={`motivator-${motivator.motivatorId}`} className="motivator-row">
        <td colSpan="3"></td>
        <td>{motivator.motivatorName}</td>
        <td className="text-center">{motivator.noofReported}</td>
      </tr>
    );
  };

  return (
    <div className="drilldown-reports">
      {loading && <Loading />}
      {alert.visible && (
        <AlertMsg
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, visible: false })}
        />
      )}
      
      <div className="drilldown-header">
        <h2>Drilldown Report</h2>
        <div className="controls">
          <div className="scheme-selector">
            <label>Scheme:</label>
            <select 
              value={selectedScheme || ''}
              onChange={(e) => setSelectedScheme(e.target.value)}
            >
              {schemeNames.map(scheme => (
                <option key={scheme} value={scheme}>{scheme}</option>
              ))}
            </select>
          </div>
          
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search across all levels..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <button className="export-btn" onClick={exportToExcel}>
            <FaFileExport /> Export
          </button>
        </div>
      </div>

      <div className="drilldown-table-container">
        <table className="drilldown-table">
          <thead>
            <tr>
              <th style={{ width: '20%' }}>Block</th>
              <th style={{ width: '20%' }}>Panchayat</th>
              <th style={{ width: '20%' }}>Habitation</th>
              <th style={{ width: '15%' }}>Motivator</th>
              <th style={{ width: '5%' }} className="text-center">Reported</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map(renderBlockRow)
            ) : (
              <tr>
                <td colSpan="5" className="no-results">
                  {searchTerm ? 'No matching results found' : 'No data available'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DrillDownReports;