import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { logout } from "../../redux/slices/authSlice";
import { useHistory, useLocation } from "react-router-dom";
import "./SideNav.scss";
import { RxHamburgerMenu } from "react-icons/rx";
import { MdOutlineCancel } from "react-icons/md";
import { RxDashboard } from "react-icons/rx";
import { TbMessageReport } from "react-icons/tb";
import { AiOutlineBlock } from "react-icons/ai";
import { RiLogoutBoxLine } from "react-icons/ri";
import { GiDamagedHouse } from "react-icons/gi";
import { LuSchool } from "react-icons/lu";
import { GoOrganization } from "react-icons/go";
import { SiReactivex } from "react-icons/si";
import { TbBrandFramerMotion } from "react-icons/tb";
import { FaMapLocationDot } from "react-icons/fa6";
import { GiFamilyHouse } from "react-icons/gi";
import { FaHandHoldingWater } from "react-icons/fa";
import { SiDeutschepost } from "react-icons/si";
import { PiToiletBold } from "react-icons/pi";
import { FaStreetView } from "react-icons/fa";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";

const SideNav = () => {
  const dispatch = useDispatch();
  const history = useHistory();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showMasters, setShowMasters] = useState(false);
  const [showReports, setShowReports] = useState(false);

  const toggleNav = () => setIsOpen(!isOpen);
  const closeNav = () => setIsOpen(false);
  const toggleMasters = () => setShowMasters(!showMasters);
  const toggleReports = () => setShowReports(!showReports);

  // Route handlers
  const handleNavigation = (path) => {
    closeNav();
    history.push(path);
  };

  const handleLogout = () => {
    dispatch(logout());
    history.push("/");
  };

  // Check if current route is a master route
  const isMasterRoute = () => {
    const masterRoutes = [
      '/houseTypes',
      '/schoolType',
      '/siteLocations',
      '/waterSpecialties',
      '/toiletChildOptions',
      '/toiletLocations',
      '/toiletStands',
      '/routines',
      '/vehicle-types'
    ];
    return masterRoutes.includes(location.pathname);
  };

  // Check if current route is a report route
  const isReportRoute = () => {
    const reportRoutes = [
      '/block-report',
      '/panchayat-report',
      '/habitation-report',
      '/motivator-report'
    ];
    return reportRoutes.includes(location.pathname);
  };

  const isActive = (path) => {
    if (path === '/masters') return isMasterRoute() ? 'active' : '';
    if (path === '/reports') return isReportRoute() ? 'active' : '';
    return location.pathname === path ? 'active' : '';
  };

  return (
    <div className={`side-nav-container ${isOpen ? "active" : ""}`}>
      <button className="toggle-button" onClick={toggleNav}>
        {isOpen ? <MdOutlineCancel /> : <RxHamburgerMenu />}
      </button>

      <div className="side-nav-logo">
        <img src="images/favicon.png" alt="" />
      </div>
      
      <div className="side-nav-content">
        <div className="side-nav-links">
          {/* Dashboard */}
          <div className={`side-nav-details ${isActive("/")}`} onClick={() => handleNavigation("/")}>
            <RxDashboard />
            <p>Dashboard</p>
          </div>

          {/* Block */}
          <div className={`side-nav-details ${isActive("/blockmanagement")}`} 
               onClick={() => handleNavigation("/blockmanagement")}>
            <AiOutlineBlock />
            <p>Block</p>
          </div>
         
          {/* Panchayat */}
          <div className={`side-nav-details ${isActive("/panchayat")}`} 
               onClick={() => handleNavigation("/panchayat")}>
            <GoOrganization />
            <p>Panchayat</p>
          </div>
          
          {/* Habitation */}
          <div className={`side-nav-details ${isActive("/habitation")}`} 
               onClick={() => handleNavigation("/habitation")}>
            <SiReactivex />
            <p>Habitation</p>
          </div>
          
          {/* Street */}
          <div className={`side-nav-details ${isActive("/street")}`} 
               onClick={() => handleNavigation("/street")}>
            <FaStreetView />
            <p>Street</p>
          </div>
          
          {/* Motivators */}
          <div className={`side-nav-details ${isActive("/motivators")}`} 
               onClick={() => handleNavigation("/motivators")}>
            <TbBrandFramerMotion />
            <p>Motivators</p>
          </div>
          
          {/* Block Coordinator */}
          <div className={`side-nav-details ${isActive("/block-coordinator")}`} 
               onClick={() => handleNavigation("/block-coordinator")}>
            <TbBrandFramerMotion />
            <p>Block Coordinator</p>
          </div>
          
          {/* Panchayat Secretary */}
          <div className={`side-nav-details ${isActive("/panchayat-secretary")}`} 
               onClick={() => handleNavigation("/panchayat-secretary")}>
            <TbBrandFramerMotion />
            <p>Panchayat Secretary</p>
          </div>
          
          {/* GRS */}
          <div className={`side-nav-details ${isActive("/grs")}`} 
               onClick={() => handleNavigation("/grs")}>
            <TbBrandFramerMotion />
            <p>GRS</p>
          </div>
          
          {/* Masters Dropdown */}
          <div className="masters-dropdown">
            <div className={`side-nav-details ${isActive("/masters")} ${showMasters ? 'dropdown-open' : ''}`} 
                 onClick={toggleMasters}>
              <div className="masters-title">
                <TbBrandFramerMotion />
                <p>Master Data</p>
              </div>
              {showMasters ? <IoIosArrowUp /> : <IoIosArrowDown />}
            </div>
            
            {showMasters && (
              <div className="masters-submenu">
                {/* House Type */}
                <div className={`side-nav-details ${isActive("/houseTypes")}`} 
                     onClick={() => handleNavigation("/houseTypes")}>
                  <GiFamilyHouse />
                  <p>House Type</p>
                </div>
                
                {/* School Type */}
                <div className={`side-nav-details ${isActive("/schoolType")}`} 
                     onClick={() => handleNavigation("/schoolType")}>
                  <LuSchool />
                  <p>School Type</p>
                </div>
                
                {/* Site Locations */}
                <div className={`side-nav-details ${isActive("/siteLocations")}`} 
                     onClick={() => handleNavigation("/siteLocations")}>
                  <FaMapLocationDot />
                  <p>Site Locations</p>
                </div>
                
                {/* Water Specialties */}
                <div className={`side-nav-details ${isActive("/waterSpecialties")}`} 
                     onClick={() => handleNavigation("/waterSpecialties")}>
                  <FaHandHoldingWater />
                  <p>Water Specialties</p>
                </div>
                   {/* Digestion */}
          <div className={`side-nav-details ${isActive("/digestion")}`} 
               onClick={() => handleNavigation("/digestion")}>
            <GiDamagedHouse />
            <p>Digestion</p>
          </div>
                {/* Toilet Child Options */}
                <div className={`side-nav-details ${isActive("/toiletChildOptions")}`} 
                     onClick={() => handleNavigation("/toiletChildOptions")}>
                  <PiToiletBold />
                  <p>Toilet Child Options</p>
                </div>
                
                {/* Toilet Location */}
                <div className={`side-nav-details ${isActive("/toiletLocations")}`} 
                     onClick={() => handleNavigation("/toiletLocations")}>
                  <PiToiletBold />
                  <p>Toilet Location</p>
                </div>
                
                {/* Toilet Stands */}
                <div className={`side-nav-details ${isActive("/toiletStands")}`} 
                     onClick={() => handleNavigation("/toiletStands")}>
                  <PiToiletBold />
                  <p>Toilet Stands</p>
                </div>
                
                {/* Routine */}
                <div className={`side-nav-details ${isActive("/routines")}`} 
                     onClick={() => handleNavigation("/routines")}>
                  <LuSchool />
                  <p>Routine</p>
                </div>
                
                {/* VehicleType */}
                <div className={`side-nav-details ${isActive("/vehicle-types")}`} 
                     onClick={() => handleNavigation("/vehicle-types")}>
                  <LuSchool />
                  <p>VehicleType</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Reports Dropdown */}
          <div className="masters-dropdown">
            <div className={`side-nav-details ${isActive("/reports")} ${showReports ? 'dropdown-open' : ''}`} 
                 onClick={toggleReports}>
              <div className="masters-title">
                <TbMessageReport />
                <p>Reports</p>
              </div>
              {showReports ? <IoIosArrowUp /> : <IoIosArrowDown />}
            </div>
            
            {showReports && (
              <div className="masters-submenu">
                {/* Block Report */}
                <div className={`side-nav-details ${isActive("/block-report")}`} 
                     onClick={() => handleNavigation("/block-report")}>
                  <AiOutlineBlock />
                  <p>Block Report</p>
                </div>
                
                {/* Panchayat Report */}
                <div className={`side-nav-details ${isActive("/panchayat-report")}`} 
                     onClick={() => handleNavigation("/panchayat-report")}>
                  <GoOrganization />
                  <p>Panchayat Report</p>
                </div>
                
                {/* Habitation Report */}
                <div className={`side-nav-details ${isActive("/habitation-report")}`} 
                     onClick={() => handleNavigation("/habitation-report")}>
                  <SiReactivex />
                  <p>Habitation Report</p>
                </div>
                
                {/* Motivator Report */}
                <div className={`side-nav-details ${isActive("/motivator-report")}`} 
                     onClick={() => handleNavigation("/motivator-report")}>
                  <TbBrandFramerMotion />
                  <p>Motivator Report</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Schemes Report (kept as standalone if needed) */}
          <div className={`side-nav-details ${isActive("/schemes-report")}`} 
               onClick={() => handleNavigation("/schemes-report")}>
            <TbMessageReport />
            <p>Schemes Report</p>
          </div>
             {/* <div className={`side-nav-details ${isActive("/drill-down-reports")}`} 
               onClick={() => handleNavigation("/drill-down-reports")}>
            <TbMessageReport />
            <p>Reports</p>
          </div> */}
        </div>
        
        <div className="logout-button">
          <button onClick={handleLogout}>
            <RiLogoutBoxLine />
            <p>Logout</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SideNav;