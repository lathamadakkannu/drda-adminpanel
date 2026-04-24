import React from "react";
import "./MainRouting.scss";
import {
  HashRouter as Router,
  Route,
  Switch,
  Redirect,
} from "react-router-dom";

import SideNav from "../../components/SideNav/SideNav";
import Navbar from "../../components/Navbar/Navbar";
import Habitation from "../../pages/Habitations/Habitations";
import BlockManagement from "../../pages/BlockManagement/BlockManagement";
import Panchayat from "../../pages/Panchayat/Panchayat";
import Motivators from "../../pages/Motivators/Motivators";
import MotivatorHabitations from "../../pages/MotivatorHabitations/MotivatorHabitations";
import Schemes from "../../pages/schemes/schemes";
import SchemeReports from "../../pages/SchemeReports/SchemeReports";
import AddMotivator from "../../pages/Motivators/AddMotivators/AddMotivators";
import BulkUpload from "../../pages/Motivators/AddMotivators/BulkUpload/BulkUpload";
import Dashboard from "../../pages/Dashboard/Dashboard";
import Digestion from "../../pages/Digestion/Digestion";
import HouseTypes from "../../pages/HouseTypes/HouseTypes";
import SchoolTypes from "../../pages/SchoolTypes/SchoolTypes";
import SiteLocations from "../../pages/SiteLocations/SiteLocations";
import WaterSpecialties from "../../pages/WaterSpecialties/WaterSpecialties";
import ToiletChildOptions from "../../pages/ToiletChildOptions/ToiletChildOptions";
import ToiletLocations from "../../pages/ToiletLocations/ToiletLocations";
import ToiletStands from "../../pages/ToiletStands/ToiletStands";
import ReportView from "../../pages/SchemeReports/ReportView/ReportView";
import BlockBulkUpload from "../../pages/BlockManagement/BlockBulkUpload/BlockBulkUpload";
import AddExcelBlock from "../../pages/BlockManagement/AddExcelBlock";
import PanchayatBulkUpload from "../../pages/Panchayat/PanchayatBulkUpload/PanchayatBulkUpload";
import AddExcelPanchayat from "../../pages/Panchayat/AddExcelPanchayat";
import HabitationBulkUplod from "../../pages/Habitations/HabitationBulkUplod/HabitationBulkUplod";
import AddExcelHabitation from "../../pages/Habitations/AddExcelHabitation";
import MotivatorView from "../../pages/Motivators/MotivatorView";
import BlockCoordinator from "../../pages/BlockCoordinator/BlockCoordinator";
import AddBlockCoordinator from "../../pages/BlockCoordinator/AddBlockCoordinator";
import PanchayatSecreatary from "../../pages/PanchayatSecreatary/PanchayatSecreatary";
import AddPanchayatSecreatary from "../../pages/PanchayatSecreatary/AddPanchayatSecreatary";
import GRS from "../../pages/GRS/GRS";
import AddGRS from "../../pages/GRS/AddGRS";
import Routines from "../../pages/Routines/Routines";
import VehicleTypes from "../../pages/VehicleTypes/VehicleTypes";
import Street from "../../pages/Street/Street";
import AddStreet from "../../pages/Street/AddStreet";
import DrillDownReports from "../../pages/DrillDownReports/DrillDownReports";
import StreetBulkUpload from "../../pages/Street/StreetBulkUpload/StreetBulkUpload";
import BlockReport from "../../pages/BlockReport/BlockReport";
import MotivatorReport from "../../pages/MotivatorReport/MotivatorReport";
import HabitationReport from "../../pages/HabitationReport/HabitationReport";
import PanchayatReport from "../../pages/PanchayatReport/PanchayatReport";

const MainRouting = () => {
  // const auth = useSelector(selectAuth);

  // if (!auth.isAuthenticated) {
  //   return <Redirect to="/" />;
  // }

  return (
    <Router>
      <div className="app">
        <div className="sidenav">
          <SideNav />
        </div>

        <div className="main">
          <div className="main-nav">
            <Navbar />
          </div>

          <div className="main-contents">
            <Switch>
              <Route exact path="/" component={Dashboard} />
              <Route path="/blockmanagement" component={BlockManagement} />
              <Route path="/block-excel" component={AddExcelBlock} />
              <Route path='/block-bulk-upload' component={BlockBulkUpload}/>
              <Route path="/digestion" component={Digestion} />
              <Route path="/panchayat" component={Panchayat} />
              <Route path="/excel-panchayat" component={AddExcelPanchayat} />
              <Route path="/panchayat-excel" component={PanchayatBulkUpload} />
              <Route path="/houseTypes" component={HouseTypes} />
              <Route path="/siteLocations" component={SiteLocations} />
              <Route path="/habitation" component={Habitation} />
              <Route path="/habitation-bulk" component={HabitationBulkUplod} />
              <Route path="/excel-habitation" component={AddExcelHabitation} />
              <Route path="/motivator-view/:motivatorId" component={MotivatorView} />
              <Route path="/block-coordinator" component={BlockCoordinator} />
              <Route path="/add-block-coordinator" component={AddBlockCoordinator} />
              <Route path="/panchayat-secretary" component={PanchayatSecreatary} />
              <Route path="/add-panchayat-secreatary" component={AddPanchayatSecreatary} />
              <Route path='/grs' component={GRS}/>
              <Route path='/add-grs' component={AddGRS}/>
              <Route path='/routines' component={Routines}/>
              <Route path='/vehicle-types' component={VehicleTypes}/>
              <Route path='/drill-down-reports' component={DrillDownReports}/>

              <Route path="/waterSpecialties" component={WaterSpecialties} />
              <Route path="/toiletChildOptions" component={ToiletChildOptions} />
              <Route path="/toiletLocations" component={ToiletLocations} />
              <Route path="/toiletStands" component={ToiletStands} />
              <Route path="/street" component={Street} />
              <Route path="/add-street" component={AddStreet} />


              <Route path="/motivators" component={Motivators} />
              <Route path='/add-motivators' component={AddMotivator}/>
              <Route path='/bulk-upload' component={BulkUpload}/>
              <Route
                path="/habitationmotivators"
                component={MotivatorHabitations}
              />
              <Route path="/schemes" component={Schemes} />
              <Route path="/schemes-report" component={SchemeReports} />
              <Route path="/report-view" component={ReportView} />
              <Route path="/schoolType" component={SchoolTypes} />
              <Route path="/street-bulkupload" component={StreetBulkUpload}/>
              <Route path='/block-report' component={BlockReport}/>
                <Route path='/panchayat-report' component={PanchayatReport}/>
                  <Route path='/habitation-report' component={HabitationReport}/>
                  <Route path='/motivator-report' component={MotivatorReport}/>
              <Redirect to="/" />
            </Switch>
          </div>
        </div>
      </div>
    </Router>
  );
};

export default MainRouting;
