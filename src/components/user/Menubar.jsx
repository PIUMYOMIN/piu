import React, { useState } from "react";
import { FaCaretDown, FaCaretUp } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { getDashboardPathForRole, resolveUserRole } from "../../utils/authRouting";

function getUserRole(user) {
  return resolveUserRole(user);
}

function getProfilePathByRole(role) {
  if (role === "admin" || role === "registrar") return "/piu/admin/profile";
  if (role === "teacher") return "/piu/teacher/profile";
  return getDashboardPathForRole(role);
}

export default function Menu({ isOpen, onClose }) {
  const [newsHovered, setNewsHovered] = useState(false);
  const [academicHovered, setAcademicHovered] = useState(false);
  
  const { isAuthenticated, user, logout } = useAuth();
  const role = getUserRole(user);

  const handleMobileLogout = () => {
    logout();
    onClose();
  };

  return (
    <div className="relative max-w-7xl mx-auto z-10 font-robotoSlab">
      <div className="lg:bg-green-700 text-white lg:py-2 lg:pl-3">
        <div className="relative lg:flex lg:items-center lg:justify-between lg:py-5">
          <ul 
            id="primary-navigation"
            className={`lg:flex lg:items-center lg:pb-0 pb-6 absolute lg:static lg:z-auto z-20 left-0 w-full lg:w-auto lg:pl-0 pl-5 transition-all duration-300 ease-in ${isOpen ? "top-full bg-green-700 text-white" : "-top-[600px]"} gap-8`}
          >
            <li className="lg:my-0 my-5">
              <Link to="/" onClick={onClose}>HOME</Link>
            </li>

            <li className="lg:my-0 my-5">
              <Link to="/courses" onClick={onClose}>COURSES</Link>
            </li>
            
            <li 
              className="relative lg:my-0 my-5" 
              onMouseEnter={() => setAcademicHovered(true)} 
              onMouseLeave={() => setAcademicHovered(false)}
            >
              <button 
                type="button" 
                id="menu-button" 
                aria-expanded={academicHovered} 
                className="flex justify-center items-center" 
                onClick={() => setAcademicHovered(!academicHovered)}
              >
                ACADEMIC {academicHovered ? <FaCaretUp /> : <FaCaretDown />}
              </button>
              
              <div 
                className={`lg:absolute bg-green-700 w-48 ${academicHovered ? "block" : "hidden"} transition-all duration-500 ease-in lg:pt-3 z-10`} 
                role="menu" 
                aria-orientation="vertical" 
                aria-labelledby="menu-button" 
                tabIndex="-1"
              >
                <ul className="px-2">
                  <li className="my-5 hover:text-gray-400" role="menuitem" tabIndex="-1" id="menu-item-0">
                    <Link to="/courses?category=2" onClick={onClose}>Postgraduate Program</Link>
                  </li>
                  <li className="my-5 hover:text-gray-400" role="menuitem" tabIndex="-1" id="menu-item-1">
                    <Link to="/courses?category=3" onClick={onClose}>Undergraduate Program</Link>
                  </li>
                  <li className="my-5 hover:text-gray-400" role="menuitem" tabIndex="-1" id="menu-item-2">
                    <Link to="/courses?category=1" onClick={onClose}>Certificate Program</Link>
                  </li>
                </ul>
              </div>
            </li>
            
            <li 
              className="relative lg:my-0 my-5" 
              onMouseEnter={() => setNewsHovered(true)} 
              onMouseLeave={() => setNewsHovered(false)}
            >
              <button 
                type="button" 
                id="menu-button" 
                aria-expanded={newsHovered} 
                className="flex justify-center items-center" 
                onClick={() => setNewsHovered(!newsHovered)}
              >
                NEWS{newsHovered ? <FaCaretUp /> : <FaCaretDown />}
              </button>
              
              <div 
                className={`lg:absolute bg-green-700 w-48 ${newsHovered ? "block" : "hidden"} transition-all duration-500 ease-in lg:pt-3 z-10`} 
                role="menu" 
                aria-orientation="vertical" 
                aria-labelledby="menu-button" 
                tabIndex="-1"
              >
                <ul className="px-2">
                  <li className="my-5 hover:text-gray-400" role="menuitem" tabIndex="-1" id="menu-item-0">
                    <Link to="/news?tab=all" onClick={onClose}>News & Events</Link>
                  </li>
                  <li className="my-5 hover:text-gray-400" role="menuitem" tabIndex="-1" id="menu-item-1">
                    <Link to="/news?tab=news" onClick={onClose}>News</Link>
                  </li>
                  <li className="my-5 hover:text-gray-400" role="menuitem" tabIndex="-1" id="menu-item-2">
                    <Link to="/news?tab=events" onClick={onClose}>Events</Link>
                  </li>
                </ul>
              </div>
            </li>
            
            <li className="lg:my-0 my-5">
              <Link to="/about-us" onClick={onClose}>ABOUT</Link>
            </li>

            <li className="lg:my-0 my-5">
              <Link to="/faculties" onClick={onClose}>FACULTIES</Link>
            </li>

            <li className="lg:my-0 my-5">
              <Link to="/admissions/application-form" onClick={onClose}>ADMISSION</Link>
            </li>

            <li className="lg:my-0 my-5">
              <Link to="/contact-us" onClick={onClose}>CONTACT</Link>
            </li>
            
            {/* Mobile Login/Logout - Only shown on mobile */}
            <li className="lg:hidden block lg:my-0 my-5">
              {isAuthenticated ? (
                <div className="flex flex-col">
                  <div className="mb-2 text-sm">
                    <span className="font-medium">{user?.name || 'User'}</span>
                  </div>

                  <Link
                    to={getProfilePathByRole(role)}
                    onClick={onClose}
                    className="text-left hover:text-gray-400 transition-colors mb-2"
                  >
                    PROFILE
                  </Link>

                  {(role === "admin" || role === "teacher" || role === "registrar") && (
                    <Link
                      to="/piu/admin"
                      onClick={onClose}
                      className="text-left hover:text-gray-400 transition-colors mb-2"
                    >
                      DASHBOARD
                    </Link>
                  )}

                  <button 
                    onClick={handleMobileLogout}
                    className="text-left hover:text-gray-400 transition-colors"
                  >
                    LOGOUT
                  </button>
                </div>
              ) : (
                <Link to="/login" onClick={onClose}>
                  LOGIN
                </Link>
              )}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
