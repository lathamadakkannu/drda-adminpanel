import axios from 'axios';
export const API_URL = process.env.REACT_APP_API_URL;
export const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Error handler
const handleApiError = (error) => {
  if (error.response) {
    console.error('API Response Error:', error);
    return { error: error };
  } else if (error.request) {
    console.error('API Request Error:', error.request);
    return { error: 'No response from server. Please try again later.' };
  } else {
    console.error('Error:', error.message);
    return { error: error.message };
  }
};


export const fetchDailySummary = async () => {
  try {
    const response = await api.get('/Motivators/DailySummary');
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};
export const fetchDrilldownReportforToday = async () => {
  try {
    const response = await api.get('/Reports/DrilldownReportforToday');
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};
export const fetchDrilldownReports = async (fromDate, toDate) => {
  try {
    const response = await api.get('/Reports/DrilldownReports', {
      params: { fromDate, toDate }
    });
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchBlockReports = async (fromDate, toDate, isReported) => {
  try {
    const response = await api.get('/Reports/BlockReports', {
      params: { fromDate, toDate, isReported }
    });
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchPanchayatReports = async (fromDate, toDate, isReported, blockID) => {
  try {
    const response = await api.get('/Reports/PanchayatReports', {
      params: { fromDate, toDate, isReported, blockID }
    });
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchHabitationReports = async (fromDate, toDate, isReported, blockID, panchayatId) => {
  try {
    const response = await api.get('/Reports/HabitationReports', {
      params: { fromDate, toDate, isReported, blockID, panchayatId }
    });
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchMotivatorReports = async (fromDate, toDate, isReported, blockID, panchayatId) => {
  try {
    const response = await api.get('/Reports/MotivatorReports', {
      params: { fromDate, toDate, isReported, blockID, panchayatId }
    });
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchGetTodayReportedCounts = async () => {
  try {
    const response = await api.get('/Dashboard/GetTodayReportedCounts');
    console.log('Raw API response for reported counts:', response.data);
    return response;
  } catch (error) {
    console.error('Error fetching today\'s reported counts:', error);
    return handleApiError(error);
  }
};
export const getMotivatorByMobile = async (mobileNo) => {
  try {
    const response = await api.get(`/Motivators/ByMobile/${mobileNo}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};
//   Blocks ///
export const getMotivatorCounts = async () => {
  try {
    const response = await api.get(`/Motivators/Counts`);
    return response.data;
  } catch (error) {
    console.error("Error fetching motivator counts:", error);
    return { error: "Failed to fetch data" };
  }
};
export const createBlock = async (data) => {
  try {
    const response = await api.post('/Blocks', data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchBlocks = async () => {
  try {
    const response = await api.get('/Blocks');
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchBlockById = async (id) => {
  try {
    const response = await api.get(`/Blocks/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateBlock = async (id, data) => {
  try {
    const response = await api.put(`/Blocks/${id}`, data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteBlock = async (id) => {
  try {
    const response = await api.delete(`/Blocks/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};


//  Panchayats ///

export const createPanchayat = async (data) => {
  try {
    const response = await api.post('/Panchayats', data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchPanchayats = async () => {
  try {
    const response = await api.get('/Panchayats');
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};
export const fetchPanchayatByBlockId = async (id) => {
  try {
    const response = await api.get(`/Panchayats/ByBlock/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};
export const fetchMotivatorByRoleID = async (roleId, panchayatId, blockId) => {
  try {
    const response = await api.get(
      `/Motivators/MotivatorByRoleID/${roleId}/${panchayatId}/${blockId}`
    );
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchPanchayatById = async (id) => {
  try {
    const response = await api.get(`/Panchayats/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updatePanchayat = async (id, data) => {
  try {
    const response = await api.put(`/Panchayats/${id}`, data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deletePanchayat = async (id) => {
  try {
    const response = await api.delete(`/Panchayats/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

//  Habitations  //

export const createHabitation = async (data) => {
  try {
    const response = await api.post('/Habitations', data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchHabitations = async () => {
  try {
    const response = await api.get('/Habitations');
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};
export const fetchHabitationss = async () => {
  try {
    const response = await api.get('/Habitations/HabitationDetails');
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchHabitationByBlockAndPanchayatID = async (blockId,panchayatId) => {
  try {
    const response = await api.get(`/Habitations/ByBlockAndPanchayatID/${blockId}/${panchayatId }`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchHabitationById = async (id) => {
  try {
    const response = await api.get(`/Habitations/${id}`);
    return response; // Return the data directly
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateHabitation = async (id, data) => {
  try {
    const response = await api.put(`/Habitations/${id}`, data);
    return response; // Return the data directly
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteHabitation = async (id) => {
  try {
    const response = await api.delete(`/Habitations/${id}`);
    return response; // Return the data directly
  } catch (error) {
    return handleApiError(error);
  }
};


//  Motivators //

export const createMotivator = async (data) => {
  console.log(data);
  try {
    const response = await api.post('/Motivators', data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchMotivators = async () => {
  try {
    const response = await api.get('/Motivators');
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchMotivatorById = async (id) => {
  try {
    const response = await api.get(`/Motivators/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateMotivator = async (id, data) => {
  try {
    const response = await api.put(`/Motivators/${id}`, data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteMotivator = async (id) => {
  try {
    const response = await api.delete(`/Motivators/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchMotiveHabitations = async (id) => {
  try {
    const response = await api.get(`/Motivators/Habitations/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const loginMotivator = async (credentials) => {
  try {
    const response = await api.post('/Motivators/Login', credentials);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const forgotPasswordMotivator = async (email) => {
  try {
    const response = await api.post('/Motivators/ForgotPassword', email);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const resetPasswordMotivator = async (resetData) => {
  try {
    const response = await api.post('/Motivators/ResetPassword', resetData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const changePasswordMotivator = async (changePasswordData) => {
  try {
    const response = await api.post('/Motivators/ChangePassword', changePasswordData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};



export const fetchPanchayatSecretary = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/Motivators/GetPanchayatSecretary/${id}`);
    return response.data; // Returns the data from the response
  } catch (error) {
    console.error('Error fetching Panchayat Secretary data:', error);
    throw error; // Rethrow the error for further handling if needed
  }
};
export const fetchGrs = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/Motivators/GetGRS/${id}`);
    return response.data; // Returns the data from the response
  } catch (error) {
    console.error('Error fetching Panchayat Secretary data:', error);
    throw error; // Rethrow the error for further handling if needed
  }
};
//  MotivatorHabitations  //
export const fetchGetMotivator = async (panchayatId, blockId) => {
  try {
    const response = await api.get(`/Motivators/GetMotivator?panchayatId=${panchayatId}&blockId=${blockId}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};
export const fetchBlockCoordinators = async () => {
  try {
    const response = await api.get(`/Motivators/GetBlockCoordinators`);
    return response; // Returning only the data part of the response
  } catch (error) {
    return handleApiError(error);
  }
};

export const createMotivatorHabitation = async (data) => {
  console.log(data);
  
  try {
    const response = await api.post('/MotivatorHabitations', data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchMotivatorHabitations = async () => {
  try {
    const response = await api.get('/MotivatorHabitations');
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchMotivatorHabitationById = async (id) => {
  try {
    const response = await api.get(`/MotivatorHabitations/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateMotivatorHabitation = async (id, data) => {
  try {
    const response = await api.put(`/MotivatorHabitations/${id}`, data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteMotivatorHabitation = async (id) => {
  try {
    const response = await api.delete(`/MotivatorHabitations/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

//  Schemes //

export const getSchemes = async () => {
  try {
    const response = await api.get("/Schemes");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getSchemeById = async (id) => {
  try {
    const response = await api.get(`/Schemes/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createScheme = async (schemeData) => {
  try {
    const response = await api.post("/Schemes", schemeData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateScheme = async (id, schemeData) => {
  try {
    const response = await api.put(`/Schemes/${id}`, schemeData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteScheme = async (id) => {
  try {
    const response = await api.delete(`/Schemes/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};


//  Scheme Reports  ///

export const getSchemeReports = async () => {
  try {
    const response = await api.get("/SchemeReports");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getSchemeReportById = async (id) => {
  try {
    const response = await api.get(`/SchemeReports/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getSchemeReportsByMotivator = async (motivatorId) => {
  try {
    const response = await api.get(`/SchemeReports/Motivator/${motivatorId}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createSchemeReport = async (reportData) => {
  try {
    const response = await api.post("/SchemeReports", reportData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateSchemeReport = async (id, reportData) => {
  try {
    const response = await api.put(`/SchemeReports/${id}`, reportData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteSchemeReport = async (id) => {
  try {
    const response = await api.delete(`/SchemeReports/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const uploadBulkSchemeReports = async (data) => {
  const response = await axios.post("/api/upload-bulk-scheme-reports", data);
  return response;
};



// DigestionMethods //


export const getDigestionMethods = async () => {
  try {
    const response = await api.get("/DigestionMethods");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getDigestionMethodById = async (id) => {
  try {
    const response = await api.get(`/DigestionMethods/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createDigestionMethod = async (digestionMethodData) => {
  try {
    const response = await api.post("/DigestionMethods", digestionMethodData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateDigestionMethod = async (id, digestionMethodData) => {
  try {
    const response = await api.put(`/DigestionMethods/${id}`, digestionMethodData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteDigestionMethod = async (id) => {
  try {
    const response = await api.delete(`/DigestionMethods/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};



// All HouseTypes //

export const getHouseTypes = async () => {
  try {
    const response = await api.get("/HouseTypes");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getHouseTypeById = async (id) => {
  try {
    const response = await api.get(`/HouseTypes/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createHouseType = async (houseTypeData) => {
  try {
    const response = await api.post("/HouseTypes", houseTypeData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateHouseType = async (id, houseTypeData) => {
  try {
    const response = await api.put(`/HouseTypes/${id}`, houseTypeData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteHouseType = async (id) => {
  try {
    const response = await api.delete(`/HouseTypes/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};


// All SchoolTypes //

export const getSchoolTypes = async () => {
  try {
    const response = await api.get("/SchoolTypes");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getSchoolTypeById = async (id) => {
  try {
    const response = await api.get(`/SchoolTypes/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createSchoolType = async (schoolTypeData) => {
  try {
    const response = await api.post("/SchoolTypes", schoolTypeData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateSchoolType = async (id, schoolTypeData) => {
  try {
    const response = await api.put(`/SchoolTypes/${id}`, schoolTypeData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteSchoolType = async (id) => {
  try {
    const response = await api.delete(`/SchoolTypes/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};


// All SiteLocations //

export const getSiteLocations = async () => {
  try {
    const response = await api.get("/SiteLocations");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getSiteLocationById = async (id) => {
  try {
    const response = await api.get(`/SiteLocations/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createSiteLocation = async (siteLocationData) => {
  try {
    const response = await api.post("/SiteLocations", siteLocationData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateSiteLocation = async (id, siteLocationData) => {
  try {
    const response = await api.put(`/SiteLocations/${id}`, siteLocationData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteSiteLocation = async (id) => {
  try {
    const response = await api.delete(`/SiteLocations/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};


// All WaterSpecialties //


export const getWaterSpecialties = async () => {
  try {
    const response = await api.get("/WaterSpecialties");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getWaterSpecialtyById = async (id) => {
  try {
    const response = await api.get(`/WaterSpecialties/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createWaterSpecialty = async (waterSpecialtyData) => {
  try {
    const response = await api.post("/WaterSpecialties", waterSpecialtyData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateWaterSpecialty = async (id, waterSpecialtyData) => {
  try {
    const response = await api.put(`/WaterSpecialties/${id}`, waterSpecialtyData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteWaterSpecialty = async (id) => {
  try {
    const response = await api.delete(`/WaterSpecialties/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};


// All ToiletChildOptions //

export const getToiletChildOptions = async () => {
  try {
    const response = await api.get("/ToiletChildOptions");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getToiletChildOptionById = async (id) => {
  try {
    const response = await api.get(`/ToiletChildOptions/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createToiletChildOption = async (toiletChildOptionData) => {
  try {
    const response = await api.post("/ToiletChildOptions", toiletChildOptionData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateToiletChildOption = async (id, toiletChildOptionData) => {
  try {
    const response = await api.put(`/ToiletChildOptions/${id}`, toiletChildOptionData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteToiletChildOption = async (id) => {
  try {
    const response = await api.delete(`/ToiletChildOptions/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};


// All ToiletLocations //

export const getToiletLocations = async () => {
  try {
    const response = await api.get("/ToiletLocations");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getToiletLocationById = async (id) => {
  try {
    const response = await api.get(`/ToiletLocations/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createToiletLocation = async (toiletLocationData) => {
  try {
    const response = await api.post("/ToiletLocations", toiletLocationData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateToiletLocation = async (id, toiletLocationData) => {
  try {
    const response = await api.put(`/ToiletLocations/${id}`, toiletLocationData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteToiletLocation = async (id) => {
  try {
    const response = await api.delete(`/ToiletLocations/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

// All ToiletStands //

export const getToiletStands = async () => {
  try {
    const response = await api.get("/ToiletStands");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getToiletStandById = async (id) => {
  try {
    const response = await api.get(`/ToiletStands/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createToiletStand = async (toiletStandData) => {
  try {
    const response = await api.post("/ToiletStands", toiletStandData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateToiletStand = async (id, toiletStandData) => {
  try {
    const response = await api.put(`/ToiletStands/${id}`, toiletStandData);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteToiletStand = async (id) => {
  try {
    const response = await api.delete(`/ToiletStands/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};


// All ScemeReports // 

export const getScemeReports = async (params) => {
  console.log(params, "param");
  try {
    const response = await api.get("/ScemeReport",{ params });
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getScemeReportById = async (schemeId,reportId) => {
  try {
    console.log(reportId,schemeId);
    const response = await api.get(`/ScemeReport/${reportId}/${schemeId}`);
    console.log(response);
    
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};


// Routines
export const createRoutines = async (data) => {
  try {
    const response = await api.post('/Routines', data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchRoutines = async () => {
  try {
    const response = await api.get('/Routines');
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchRoutineById = async (id) => {
  try {
    const response = await api.get(`/Routines/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateRoutine = async (id, data) => {
  try {
    const response = await api.put(`/Routines/${id}`, data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteRoutine = async (id) => {
  try {
    const response = await api.delete(`/Routines/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

// vehicle
export const createVehicle = async (data) => {
  try {
    const response = await api.post('/VehicleTypes', data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchVehicles = async () => {
  try {
    const response = await api.get('/VehicleTypes');
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchVehicleById = async (id) => {
  try {
    const response = await api.get(`/VehicleTypes/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateVehicle = async (id, data) => {
  try {
    const response = await api.put(`/VehicleTypes/${id}`, data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteVehicle = async (id) => {
  try {
    const response = await api.delete(`/VehicleTypes/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};







//  Steet ///

export const createStreet = async (data) => {
  try {
    const response = await api.post('/Streets', data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchStreets = async () => {
  try {
    const response = await api.get('/Streets');
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};


export const fetchStreetsById = async (id) => {
  try {
    const response = await api.get(`/Streets/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateStreets = async (id, data) => {
  try {
    const response = await api.put(`/Streets/${id}`, data);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteStreets = async (id) => {
  try {
    const response = await api.delete(`/Streets/${id}`);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
};










