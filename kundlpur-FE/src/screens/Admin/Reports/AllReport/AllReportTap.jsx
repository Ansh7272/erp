import React, { useState, useEffect } from 'react';
import f1 from '../../../../assets/f4.png';
import { NavLink } from 'react-router-dom';

const AllReportTap = ({ setopendashboard }) => {
  const [role, setrole] = useState('');

  useEffect(() => {
    setopendashboard(true);
    setrole(Number(sessionStorage.getItem('userrole')));
  }, []);

  return (
    <>
      <div className="mobilewidth dashboarmain">
        <div className="container1">
          <div className="bloc-tabsonline">

            {role === 3 ? (
              <>
                {/* All Consolidated */}
                <NavLink
                  to="/admin-panel/room/AllConsolidedReport"
                  className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
                  style={({ isActive }) => ({
                    width: '20rem',
                    background: isActive ? '' : 'transparent',
                  })}
                >
                  <img style={{ marginRight: '4%', width: '20px' }} src={f1} alt="fast" />
                  All Consolidated
                </NavLink>

                {/* Consolidated */}
                <NavLink
                  to="/admin-panel/allreport/allconsolidated"
                  className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
                  style={({ isActive }) => ({
                    width: '20rem',
                    background: isActive ? '' : 'transparent',
                  })}
                >
                  <img style={{ marginRight: '4%', width: '20px' }} src={f1} alt="fast" />
                  Consolidated
                </NavLink>

                {/* Consolidated(Room Booking) */}
                <NavLink
                  to="/admin-panel/Room/Consolided"
                  className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
                  style={({ isActive }) => ({
                    width: '20rem',
                    background: isActive ? '' : 'transparent',
                  })}
                >
                  <img style={{ marginRight: '4%', width: '20px' }} src={f1} alt="fast" />
                  Consolidated(Room Booking)
                </NavLink>
              </>
            ) : (
              <>
                {/* All Consolidated */}
                <NavLink
                  to="/admin-panel/room/AllConsolidedReport"
                  className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
                  style={({ isActive }) => ({
                    width: '20rem',
                    background: isActive ? '' : 'transparent',
                  })}
                >
                  <img style={{ marginRight: '4%', width: '20px' }} src={f1} alt="fast" />
                  All Consolidated
                </NavLink>

                {/* Head Report */}
                <NavLink
                  to="/admin-panel/allreport/allhead"
                  className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
                  style={({ isActive }) => ({
                    width: '20rem',
                    background: isActive ? '' : 'transparent',
                  })}
                >
                  <img style={{ marginRight: '4%', width: '20px' }} src={f1} alt="fast" />
                  Head Report
                </NavLink>

                {/* Consolidated */}
                <NavLink
                  to="/admin-panel/allreport/allconsolidated"
                  className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
                  style={({ isActive }) => ({
                    width: '20rem',
                    background: isActive ? '' : 'transparent',
                  })}
                >
                  <img style={{ marginRight: '4%', width: '20px' }} src={f1} alt="fast" />
                  Consolidated
                </NavLink>

                {/* Online Donator */}
                <NavLink
                  to="/admin-panel/allreport/allonline"
                  className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
                  style={({ isActive }) => ({
                    width: '20rem',
                    background: isActive ? '' : 'transparent',
                  })}
                >
                  <img style={{ marginRight: '4%', width: '20px' }} src={f1} alt="fast" />
                  Online(Donator)
                </NavLink>

                {/* Consolidated(Room Booking) */}
                <NavLink
                  to="/admin-panel/Room/Consolided"
                  className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
                  style={({ isActive }) => ({
                    width: '20rem',
                    background: isActive ? '' : 'transparent',
                  })}
                >
                  <img style={{ marginRight: '4%', width: '20px' }} src={f1} alt="fast" />
                  Consolidated(Room Booking)
                </NavLink>
              </>
            )}

          </div>
        </div>
      </div>
    </>
  );
};

export default AllReportTap;
