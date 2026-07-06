
import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import f1 from '../../../../assets/f4.png';

const ManualDonationTap = ({ setopendashboard }) => {
  const [role, setrole] = useState('');
  const [emproleid, setemproleid] = useState('');

  useEffect(() => {
    setopendashboard(true);
    setrole(Number(sessionStorage.getItem('userrole')));
    setemproleid(Number(sessionStorage.getItem('empRoleid')));
  }, []);

  return (
    <>
      <div className="mobilewidth dashboarmain">
        <div className="container1">
          <div
            className="bloc-tabs1"
            style={{ background: 'linear-gradient(to right, #B2FFFC, #C9E4CA)' }}
          >

            {/* Manual Cash Report */}
            <NavLink
              to="/admin-panel/manual/report/cash"
              className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
              style={({ isActive }) => ({
                background: isActive ? '' : 'transparent',
              })}
            >
              <img
                style={{ marginRight: '4%', width: '20px' }}
                src={f1}
                alt="fast"
              />
              Manual Cash Report
            </NavLink>

            {/* Manual Electronic Report */}
            <NavLink
              to="/admin-panel/manual/report/elec"
              className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
              style={({ isActive }) => ({
                width: '17%',
                background: isActive ? '' : 'transparent',
              })}
            >
              <img
                style={{ marginRight: '0%', width: '20px' }}
                src={f1}
                alt="fast"
              />
              Manual Electronic Report
            </NavLink>

            {/* Manual Cheque Report */}
            <NavLink
              to="/admin-panel/manual/report/cheque"
              className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
              style={({ isActive }) => ({
                width: '17%',
                background: isActive ? '' : 'transparent',
              })}
            >
              <img
                style={{ marginRight: '4%', width: '20px' }}
                src={f1}
                alt="fast"
              />
              Manual Cheque Report
            </NavLink>

            {/* Manual Item Report */}
            <NavLink
              to="/admin-panel/manual/report/item"
              className={({ isActive }) => (isActive ? 'tabs2' : 'tabs1')}
              style={({ isActive }) => ({
                background: isActive ? '' : 'transparent',
              })}
            >
              <img
                style={{ marginRight: '4%', width: '20px' }}
                src={f1}
                alt="fast"
              />
              Manual Item Report
            </NavLink>

          </div>
        </div>
      </div>
    </>
  );
};

export default ManualDonationTap;
