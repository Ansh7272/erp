import React, { useState, useEffect } from 'react';
import Donation from './Donation/Donation';
import ManualDonation from './Donation/ManualDonation';
import OnlineDonation from './Donation/OnlineDonation';
import RoomBooking from './RoomBooking/RoomBooking';
import OnlineRoomBooking from './RoomBooking/OnlineRoomBooking';
import GuestInRoom from './RoomBooking/GuestInRoom';
import EmployeeElectronic from './EmployeeDetails/EmployeeElectronic';
import EmployeeGuestInRoom from './EmployeeDetails/EmployeeGuestInRoom';
import EmployeeManualDonation from './EmployeeDetails/EmployeeManualDonation';
import EmployeeRoombooking from './EmployeeDetails/EmployeeRoombooking';
import Print from '../../../assets/Print.png';
import Dialog from '@mui/material/Dialog';
import PrintAlladmin from '../Dashboard/PrintAll/PrintAlladmin';
import { serverInstance } from '../../../API/ServerInstance';
const DashbordTap = ({
  setopendashboard,
  adminElectronicSummary,
  adminManualSummary,
  employeeElectronicSummary,
  employeeManualSummary,
  dashboardLoading,
}) => {
  const [empid, setempid] = useState('');
  const [userrole, setuserrole] = useState('');
  const [open5, setOpen5] = React.useState(false);
  const [emproleid, setemproleid] = useState('');
  const handleOpen5 = () => setOpen5(true);
  const handleClose5 = () => setOpen5(false);
  const [profiledata, setprofiledata] = useState('');

  console.log('employee profile', profiledata);

  const getprofile = () => {
    serverInstance('admin/update-employee-prof', 'get').then((res) => {
      if (res?.data) {
        setprofiledata(res?.data);
      }
    });
  };

  useEffect(() => {
    getprofile();
  }, []);

  useEffect(() => {
    setopendashboard(true);
    setuserrole(Number(sessionStorage.getItem('userrole')));
    setemproleid(Number(sessionStorage.getItem('empRoleid')));
    setempid(Number(sessionStorage.getItem('empRoleid')));
  }, []);

  return (
    <>
      <Dialog
        open={open5}
        onClose={handleClose5}
        maxWidth="lg"
        fullWidth
        disableEnforceFocus
        disableAutoFocus
        scroll="paper"
        PaperProps={{
          sx: { borderRadius: '15px', maxHeight: '92vh' },
        }}
      >
        <PrintAlladmin handleClose={handleClose5} />
      </Dialog>
      <div style={{ marginLeft: '5.3%', marginRight: '1%', marginTop: '1rem' }}>
        {userrole === 1 ||profiledata?.admin === true  ? (
          <>
            <div style={{ marginBottom: '2rem', marginTop: '11.5rem' }}>
              <div className="print_all_today">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleOpen5();
                  }}
                  className="print_all_today_iner"
                  title="Open print preview for today's dashboard summary"
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    font: 'inherit',
                    color: 'inherit',
                    display: 'flex',
                    alignItems: 'center',
                    position: 'relative',
                    zIndex: 2,
                  }}
                >
                  <p style={{ marginTop: '0px', marginBottom: '0px' }}>
                    Print All
                  </p>
                  <img src={Print} alt="" style={{ width: '25px' }} />
                </button>
              </div>
              <Donation
                setopendashboard={setopendashboard}
                summaryRows={adminElectronicSummary}
                externalLoading={dashboardLoading}
              />
            </div>
            <div style={{ marginBottom: '2rem' }}>
              <ManualDonation
                setopendashboard={setopendashboard}
                summaryRows={adminManualSummary}
                externalLoading={dashboardLoading}
              />
            </div>
            <div style={{ marginBottom: '2rem' }}>
              <OnlineDonation setopendashboard={setopendashboard} />
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <RoomBooking setopendashboard={setopendashboard} />
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <OnlineRoomBooking setopendashboard={setopendashboard} />
            </div>
            <div style={{ marginBottom: '2rem' }}>
              <GuestInRoom setopendashboard={setopendashboard} />
            </div>
          </>
        ) : (
          <>
            {emproleid === 3 ? (
              <></>
            ) : (
              <>
                <div
                  style={{
                    marginBottom: '1rem',
                    marginTop: '11rem',
                  }}
                >
                  <div className="print_all_today">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleOpen5();
                      }}
                      className="print_all_today_iner"
                      title="Open print preview for today's dashboard summary"
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        font: 'inherit',
                        color: 'inherit',
                        display: 'flex',
                        alignItems: 'center',
                        position: 'relative',
                        zIndex: 2,
                      }}
                    >
                      <p style={{ marginTop: '0px', marginBottom: '0px' }}>
                        Print All
                      </p>
                      <img src={Print} alt="" style={{ width: '25px' }} />
                    </button>
                  </div>
                </div>
              </>
            )}

            {profiledata?.electronicDonation === true && (
              <>
                <div style={{ marginBottom: '2rem' }}>
                  <EmployeeElectronic
                    setopendashboard={setopendashboard}
                    summaryRows={employeeElectronicSummary}
                    externalLoading={dashboardLoading}
                  />
                </div>
              </>
            )}
              {profiledata?.donation === true && (
              <>
                <div style={{ marginBottom: '2rem' }}>
                  <EmployeeElectronic
                    setopendashboard={setopendashboard}
                    summaryRows={employeeElectronicSummary}
                    externalLoading={dashboardLoading}
                  />
                </div>
              </>
            )}

            {emproleid === 1 && (
              <>
                <div style={{ marginBottom: '2rem' }}>
                  <EmployeeElectronic
                    setopendashboard={setopendashboard}
                    summaryRows={employeeElectronicSummary}
                    externalLoading={dashboardLoading}
                  />
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <EmployeeManualDonation
                    setopendashboard={setopendashboard}
                    summaryRows={employeeManualSummary}
                    externalLoading={dashboardLoading}
                  />
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <EmployeeRoombooking setopendashboard={setopendashboard} />
                </div>
                <div style={{ marginBottom: '2rem' }}>
                  <EmployeeGuestInRoom setopendashboard={setopendashboard} />
                </div>
              </>
            )}

            {profiledata?.manualDonation === true  && (
              <>
                <div style={{ marginBottom: '2rem' }}>
                  <EmployeeManualDonation
                    setopendashboard={setopendashboard}
                    summaryRows={employeeManualSummary}
                    externalLoading={dashboardLoading}
                  />
                </div>
              </>
            )}

            {profiledata?.roomBooking  === true && (
              <>
                <div style={{ marginBottom: '2rem' }}>
                  <EmployeeRoombooking setopendashboard={setopendashboard} />
                </div>
                <div style={{ marginBottom: '2rem' }}>
                  <EmployeeGuestInRoom setopendashboard={setopendashboard} />
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default DashbordTap;
