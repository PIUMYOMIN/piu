import React, { useState, useEffect } from "react";
import { FaBars } from "react-icons/fa";
import logo from "../../assets/logo.png";

const TeacherNavbar = ({ toggleSidebar, teacherName }) => {
  return (
    <nav className="bg-[#002147] text-white px-3 sm:px-6 py-2 flex justify-between items-center shadow-md z-50 fixed top-0 left-0 right-0 h-16 sm:h-[72px]">
      
      {/* LEFT SIDE */}
      <div className="flex items-center space-x-3">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-md hover:bg-[#001933] mr-2"
        >
          <FaBars size={20} />
        </button>

        <img
          src={logo}
          alt="University Logo"
          className="h-10 w-10 sm:h-12 sm:w-12 object-contain"
        />

        <span className="text-sm sm:text-base md:text-lg font-semibold hidden sm:block">
          Phaung Daw Oo <br className="hidden md:block" />
          International University
        </span>

      </div>

      {/* RIGHT – Dynamic Teacher Dashboard */}
      <h1 className="text-sm sm:text-lg md:text-xl font-semibold tracking-wide max-w-[32vw] sm:max-w-[48vw] truncate text-right">
        {teacherName ? `${teacherName}'s Dashboard` : "Teacher Dashboard"}
      </h1>
    </nav>
  );
};

export default TeacherNavbar;
