import React, { useEffect, useState } from 'react';
import DashbordTap from './DashbordTap';
import Group224 from '../../../assets/Group224.png';
import Group225 from '../../../assets/Group225.png';
import Group227 from '../../../assets/Group227.png';
import Group228 from '../../../assets/Group228.png';
import { serverInstance } from '../../../API/ServerInstance';
import { backendApiUrl } from '../../../config/config';
import DonationTotal from '../TotalDashboardFun/DonationTotal';
import ManaulTotal from '../TotalDashboardFun/ManaulTotal';
import OnlineTotal from '../TotalDashboardFun/OnlineTotal';
import EmpelecTotal from '../TotalDashboardFun/EmpelecTotal';
import EmpmanulTotal from '../TotalDashboardFun/EmpmanulTotal';
import LoadingSpinner1 from '../../../components/Loading/LoadingSpinner1';
import Bookingadmin from '../TotalDashboardFun/Bookingadmin';
import BookingEmpTotal from '../TotalDashboardFun/BookingEmpTotal';
import {
  buildManualDashboardSummary,
  getTodayDateParam,
} from './manualDonationSummary';
import { buildDonationDashboardSummary } from './donationSummary';
import { useNavigate } from 'react-router-dom';
import OnlineRoomAvailabilityModal from './OnlineRoomAvailabilityModal';
import './Dashboard.css';

const Dashboard = ({ setopendashboard }) => {
  const navigate = useNavigate();
  const [loader, setloader] = useState(true);
  const [empid, setempid] = useState('');
  const [userrole, setuserrole] = useState('');
  const [emproleid, setemproleid] = useState('');
  const [isDataadmin, setisDataadmin] = useState('');
  const [isDataemp, setisDataemp] = useState('');
  const [bookingadmin, setbookingadmin] = useState('');
  const [bookemp, setbookemp] = useState('');
  const [isData1, setisData1] = useState([]);
  const [isData2, setisData2] = useState([]);
  const [isData3, setisData3] = useState([]);
  const [isData4, setisData4] = useState([]);
  const [isData5, setisData5] = useState([]);
  const [onlineamount, setonlineamount] = useState('');
  const [profiledata, setprofiledata] = useState('');
  const [loadingProgress, setLoadingProgress] = useState({
    donations: false,
    rooms: false,
    overall: false
  });
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [roomAvailOpen, setRoomAvailOpen] = useState(false);
  const [dailyGuestReport, setDailyGuestReport] = useState([]);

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
  const getallelec = () => {
    const today = getTodayDateParam();

    return serverInstance(
      `user/add-elecDonation?fromDate=${today}&toDate=${today}&limit=500`,
      'get',
    ).then((res) => {
      const records = Array.isArray(res?.data) ? res.data : [];
      const filteredRecords = records.filter(
        (item) =>
          item?.isActive === true && item?.donation_date?.slice?.(0, 10) === today,
      );
      const summary = buildDonationDashboardSummary(filteredRecords);

      if (summary.length) {
        setisData1(summary);
        console.log('Setting isData1:', summary);
      } else {
        setisData1([]);
        console.log('No data received for electronic donations, setting empty array');
      }
    }).catch((error) => {
      console.error('Error fetching electronic donations:', error);
      setisData1([]);
      throw error; // Re-throw to be caught by Promise.allSettled
    });
  };

  const getallmanual = () => {
    const today = getTodayDateParam();

    return serverInstance(
      `admin/manual-donation?fromDate=${today}&toDate=${today}&limit=500`,
      'get',
    ).then((res) => {
      const records = Array.isArray(res?.data) ? res.data : [];
      const filteredRecords = records.filter((item) => {
        const donationDate = item?.donation_date?.slice?.(0, 10);
        return donationDate === today;
      });
      const summary = buildManualDashboardSummary(filteredRecords);

      if (summary.length) {
        setisData2(summary);
        console.log('Setting isData2:', summary);
      } else {
        setisData2([]);
        console.log('No data received for manual donations, setting empty array');
      }
    }).catch((error) => {
      console.error('Error fetching manual donations:', error);
      setisData2([]);
      throw error;
    });
  };

  const getallonline = () => {
    return serverInstance('admin/dash-admin-total-online', 'get').then((res) => {
      if (res.data && res.data.data) {
        setisData3(res.data.data);
      } else {
        setisData3([]);
      }
    }).catch((error) => {
      console.error('Error fetching online donations:', error);
      setisData3([]);
      throw error;
    });
  };

  const getallempelec = () => {
    const today = getTodayDateParam();
    const employeeId = Number(sessionStorage.getItem('empid'));

    return serverInstance(
      `user/add-elecDonation?fromDate=${today}&toDate=${today}&limit=500`,
      'get',
    ).then((res) => {
      const records = Array.isArray(res?.data) ? res.data : [];
      const filteredRecords = records.filter(
        (item) =>
          item?.isActive === true &&
          item?.donation_date?.slice?.(0, 10) === today &&
          Number(item?.created_by) === employeeId,
      );
      const summary = buildDonationDashboardSummary(filteredRecords);

      if (summary.length) {
        setisData4(summary);
      } else {
        setisData4([]);
      }
    }).catch((error) => {
      console.error('Error fetching employee electronic donations:', error);
      setisData4([]);
      throw error;
    });
  };

  const getallempmanual = () => {
    return serverInstance('admin/dash-employee-total-manual', 'get').then((res) => {
      console.log('Employee manual donation API response:', res);
      console.log('Employee manual donation data:', res.data?.data);
      if (res.data && res.data.data) {
        setisData5(res.data.data);
        console.log('Setting isData5:', res.data.data);
      } else {
        setisData5([]);
        console.log('No data received for employee manual donations, setting empty array');
      }
    }).catch((error) => {
      console.error('Error fetching employee manual donations:', error);
      setisData5([]);
      throw error;
    });
  };
  const getAllguestadmin = () => {
    return serverInstance('room/get-guests', 'GET').then((res) => {
      setisDataadmin(res?.data);
    }).catch((error) => {
      console.error('Error fetching admin guests:', error);
      setisDataadmin([]);
      throw error;
    });
  };

  const getAllempguest = () => {
    return serverInstance('room/employee-get-guests', 'GET').then((res) => {
      setisDataemp(res?.data);
    }).catch((error) => {
      console.error('Error fetching employee guests:', error);
      setisDataemp([]);
      throw error;
    });
  };

  const getempbooking = () => {
    return serverInstance('room/employee-booking-stats-1', 'GET').then((res) => {
      setbookemp(res?.data);
    }).catch((error) => {
      console.error('Error fetching employee booking stats:', error);
      setbookemp([]);
      throw error;
    });
  };

  const getadminbooking = () => {
    return serverInstance('room/room-booking-stats-1', 'GET').then((res) => {
      setbookingadmin(res?.data);
    }).catch((error) => {
      console.error('Error fetching admin booking stats:', error);
      setbookingadmin([]);
      throw error;
    });
  };

  const getOnlineBooingAmount = () => {
    return serverInstance('room/room-booking-report', 'GET').then((res) => {
      setonlineamount(res?.data);
    }).catch((error) => {
      console.error('Error fetching online booking amount:', error);
      setonlineamount([]);
      throw error;
    });
  };

  const getDailyGuestReportData = () => {
    return serverInstance('room/daily-guest-report', 'GET').then((res) => {
      setDailyGuestReport(res?.data || []);
    }).catch((error) => {
      console.error('Error fetching daily guest report:', error);
      setDailyGuestReport([]);
      throw error;
    });
  };

  // Check backend connectivity
  const checkBackendConnectivity = async () => {
    try {
      const response = await fetch(backendApiUrl + 'admin/dash-admin-total-elec', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        signal: AbortSignal.timeout(5000) // 5 second timeout for connectivity check
      });
      return response.ok;
    } catch (error) {
      console.error('Backend connectivity check failed:', error);
      return false;
    }
  };

  // Optimized dashboard data loading with sequential batching and timeout protection
  const loadDashboardData = async () => {
    // Set a master timeout to ensure loading always completes
    const masterTimeout = setTimeout(() => {
      console.warn('Dashboard loading timed out after 30 seconds - forcing completion');
      setloader(false);
      setLoadingProgress({ donations: false, rooms: false, overall: false });
    }, 30000);

    try {
      // Check backend connectivity first
      console.log('Checking backend connectivity...');
      const isBackendReachable = await checkBackendConnectivity();
      if (!isBackendReachable) {
        console.error('Backend server is not reachable!');
        setLoadingTimeout(true);
        // Still try to load data, but with warning
      }
      setloader(true);
      setLoadingProgress({ donations: true, rooms: true, overall: true });

      console.log('Starting donation API calls...');

      // Load donation data in smaller batches with individual timeouts
      const donationBatch1 = await Promise.allSettled([
        Promise.race([getallelec(), new Promise((_, reject) =>
          setTimeout(() => reject(new Error('getallelec timeout')), 8000))]),
        Promise.race([getallmanual(), new Promise((_, reject) =>
          setTimeout(() => reject(new Error('getallmanual timeout')), 8000))])
      ]);

      const donationBatch2 = await Promise.allSettled([
        Promise.race([getallonline(), new Promise((_, reject) =>
          setTimeout(() => reject(new Error('getallonline timeout')), 8000))]),
        Promise.race([getallempelec(), new Promise((_, reject) =>
          setTimeout(() => reject(new Error('getallempelec timeout')), 8000))]),
        Promise.race([getallempmanual(), new Promise((_, reject) =>
          setTimeout(() => reject(new Error('getallempmanual timeout')), 8000))])
      ]);

      console.log('Donation API calls completed');
      setLoadingProgress(prev => ({ ...prev, donations: false }));

      console.log('Starting room/guest API calls...');

      // Load room data in smaller batches with individual timeouts
      const roomBatch1 = await Promise.allSettled([
        Promise.race([getAllempguest(), new Promise((_, reject) =>
          setTimeout(() => reject(new Error('getAllempguest timeout')), 8000))]),
        Promise.race([getAllguestadmin(), new Promise((_, reject) =>
          setTimeout(() => reject(new Error('getAllguestadmin timeout')), 8000))])
      ]);

      const roomBatch2 = await Promise.allSettled([
        Promise.race([getempbooking(), new Promise((_, reject) =>
          setTimeout(() => reject(new Error('getempbooking timeout')), 8000))]),
        Promise.race([getadminbooking(), new Promise((_, reject) =>
          setTimeout(() => reject(new Error('getadminbooking timeout')), 8000))]),
        Promise.race([getOnlineBooingAmount(), new Promise((_, reject) =>
          setTimeout(() => reject(new Error('getOnlineBooingAmount timeout')), 8000))]),
        Promise.race([getDailyGuestReportData(), new Promise((_, reject) =>
          setTimeout(() => reject(new Error('getDailyGuestReportData timeout')), 8000))])
      ]);

      console.log('Room/guest API calls completed');
      setLoadingProgress(prev => ({ ...prev, rooms: false }));

      // Log any failed requests for debugging
      const allPromises = [...donationBatch1, ...donationBatch2, ...roomBatch1, ...roomBatch2];
      const failedPromises = allPromises.filter(result => result.status === 'rejected');
      if (failedPromises.length > 0) {
        console.warn(`${failedPromises.length} API calls failed:`, failedPromises);
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Ensure loading states are reset even on error
      setLoadingProgress({ donations: false, rooms: false, overall: false });
    } finally {
      clearTimeout(masterTimeout);
      setloader(false);
      setLoadingProgress(prev => ({ ...prev, overall: false }));
    }
  };

  useEffect(() => {
    setopendashboard(true);
    setuserrole(Number(sessionStorage.getItem('userrole')));
    setemproleid(Number(sessionStorage.getItem('empRoleid')));
    setempid(Number(sessionStorage.getItem('empRoleid')));
    loadDashboardData();

    // Set a warning timeout for slow loading
    const warningTimeout = setTimeout(() => {
      if (loadingProgress.overall) {
        console.warn('Dashboard loading is taking longer than expected...');
        setLoadingTimeout(true);
      }
    }, 15000);

    return () => clearTimeout(warningTimeout);
  }, []);

  return (
    <>
      {/* Loading Progress Indicator */}
      {loadingProgress.overall && (
        <div style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: loadingTimeout ? 'rgba(255,165,0,0.9)' : 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '20px',
          borderRadius: '10px',
          zIndex: 9999,
          textAlign: 'center',
          maxWidth: '400px'
        }}>
          <div style={{ marginBottom: '10px' }}>
            <div className="spinner" style={{
              width: '40px',
              height: '40px',
              border: '4px solid #f3f3f3',
              borderTop: loadingTimeout ? '4px solid #ff6b35' : '4px solid #3498db',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 10px'
            }}></div>
          </div>
          <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px' }}>
            {loadingTimeout ? 'Loading Taking Longer Than Expected...' : 'Loading Dashboard Data...'}
          </div>
          <div style={{ fontSize: '12px', marginBottom: '10px', opacity: 0.8 }}>
            {loadingProgress.donations ? 'Loading donations...' : 'Donations loaded ✓'}
            {' • '}
            {loadingProgress.rooms ? 'Loading room data...' : 'Room data loaded ✓'}
          </div>
          {loadingTimeout && (
            <div style={{
              fontSize: '11px',
              color: '#ffeb3b',
              marginTop: '10px',
              padding: '8px',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '5px'
            }}>
              ⚠️ Loading is taking longer than usual. This might be due to:<br/>
              • Slow network connection<br/>
              • Backend server issues<br/>
              • Large amount of data<br/>
              <br/>
              <button
                onClick={() => {
                  setLoadingTimeout(false);
                  loadDashboardData();
                }}
                style={{
                  background: '#4CAF50',
                  color: 'white',
                  border: 'none',
                  padding: '5px 10px',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  fontSize: '11px',
                  marginTop: '5px'
                }}
              >
                Retry Loading
              </button>
              <span style={{ marginLeft: '10px', opacity: 0.7 }}>
                or refresh the page
              </span>
            </div>
          )}
        </div>
      )}

      {/* Add spinner animation CSS */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>

      <div style={{ position: 'fixed', width: '100%', paddingTop: '0.5rem' }}>
        <div
          className="dashboarddiv"
          style={{
            marginLeft: '5.3%',
            marginRight: '1%',
            display: 'flex',
            justifyContent: 'flex-start',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          {userrole === 1 ||  profiledata?.admin === true ? (
            <>
              <div
                onClick={() => navigate('/admin-panel/donation')}
                className="main_card_amount"
                style={{ background: '#FE0000', color: 'white' }}
              >
                <p>Donation</p>
                <div
                  className="main_repue_img"
                  style={{ color: '#05313C', fontWeight: 700 }}
                >
                  <DonationTotal data={isData1} />
                  <img src={Group225} alt="dd" />
                </div>
              </div>
              <div
                onClick={() => navigate('/admin-panel/manualdonation')}
                className="main_card_amount"
                style={{ background: '#FECE00', color: 'white' }}
              >
                <p>Manual Donation</p>
                <div
                  className="main_repue_img"
                  style={{ color: '#05313C', fontWeight: 700 }}
                >
                  <ManaulTotal data={isData2} />
                  <img src={Group225} alt="dd" />
                </div>
              </div>
              <div
                onClick={() => navigate('/admin-panel/manualdonation-entry')}
                className="main_card_amount"
                style={{ background: '#E07A1A', color: 'white' }}
              >
                <p>Manual Receipt Entry</p>
                <div
                  className="main_repue_img"
                  style={{ color: '#05313C', fontWeight: 700 }}
                >
                  <ManaulTotal data={isData2} />
                  <img src={Group225} alt="dd" />
                </div>
              </div>
              <div
                onClick={() => navigate('/admin-panel/online/report/online')}
                className="main_card_amount"
                style={{ background: '#009430', color: 'white' }}
              >
                <p>Online Donation</p>
                <div
                  className="main_repue_img"
                  style={{ color: '#05313C', fontWeight: 700 }}
                >
                  <OnlineTotal data={isData3} />
                  <img src={Group224} alt="dd" />
                </div>
              </div>
              <div
                onClick={() => navigate('/admin-panel/room/Newcheckin')}
                className="main_card_amount"
                style={{ background: '#3C5FFE', color: 'white' }}
              >
                <p>Room Booking</p>
                <div className="main_repue_img">
                  <Bookingadmin data={bookingadmin} />
                  <img src={Group227} alt="dd" />
                </div>
              </div>
              <div
                onClick={() => navigate('/admin-panel/room/roomshift')}
                className="main_card_amount"
                style={{ background: '#FF6332', color: 'white' }}
              >
                <p>Online Room Booking</p>
                <div className="main_repue_img">
                  <p>
                    ₹
                    {onlineamount[1]?.modeOfBooking === 2
                      ? onlineamount[1]?.total_amount
                      : '0'}.00
                  </p>
                  <img src={Group225} alt="dd" />
                </div>
              </div>
              <div
                className="main_card_amount"
                style={{ background: '#808080', color: 'white' }}
              >
                <p>Guest in Room</p>
                <div className="main_repue_img">
                  <p>
                    {Number(isDataadmin[0]?.male) +
                      Number(isDataadmin[0]?.female) +
                      Number(isDataadmin[0]?.child)}
                  </p>
                  <img src={Group228} alt="dd" />
                </div>
              </div>
              {/* Daily Guest Report - Online Booking */}
              <div
                className="main_card_amount"
                style={{ background: '#2E7D32', color: 'white' }}
              >
                <p>Online Guests (Today)</p>
                <div className="main_repue_img">
                  <p>
                    {(() => {
                      const online = Array.isArray(dailyGuestReport)
                        ? dailyGuestReport.find(r => Number(r.modeOfBooking) === 2)
                        : null;
                      return online
                        ? Number(online.total_male) + Number(online.total_female) + Number(online.total_child)
                        : 0;
                    })()}
                  </p>
                  <img src={Group224} alt="dd" />
                </div>
              </div>
              {/* Daily Guest Report - Offline Booking */}
              <div
                className="main_card_amount"
                style={{ background: '#E65100', color: 'white' }}
              >
                <p>Offline Guests (Today)</p>
                <div className="main_repue_img">
                  <p>
                    {(() => {
                      const offline = Array.isArray(dailyGuestReport)
                        ? dailyGuestReport.find(r => Number(r.modeOfBooking) === 1)
                        : null;
                      return offline
                        ? Number(offline.total_male) + Number(offline.total_female) + Number(offline.total_child)
                        : 0;
                    })()}
                  </p>
                  <img src={Group225} alt="dd" />
                </div>
              </div>
              <div
                onClick={() => setRoomAvailOpen(true)}
                className="main_card_amount"
                style={{ background: '#1565c0', color: 'white', cursor: 'pointer' }}
              >
                <p>Room Availability</p>
                <div className="main_repue_img">
                  <p style={{ fontSize: '0.7rem' }}>View Report</p>
                  <img src={Group227} alt="dd" />
                </div>
              </div>
              <OnlineRoomAvailabilityModal
                open={roomAvailOpen}
                onClose={() => setRoomAvailOpen(false)}
              />
            </>
          ) : (
            <>
              {profiledata?.electronicDonation === true && (
                <>
                  {
                    <div
                      onClick={() => navigate('/admin-panel/donation')}
                      className="main_card_amount"
                      style={{
                        background: '#FE0000',
                        color: 'white',
                        width: '23%',
                      }}
                    >
                      <p>Donation</p>
                      <div
                        className="main_repue_img"
                        style={{ color: '#05313C', fontWeight: 700 }}
                      >
                        <EmpelecTotal data={isData4} />
                        <img src={Group225} alt="dd" />
                      </div>
                    </div>
                  }
                </>
              )}

              {profiledata?.donation === true && (
                <>
                  {
                    <div
                      onClick={() => navigate('/admin-panel/donation')}
                      className="main_card_amount"
                      style={{
                        background: '#FE0000',
                        color: 'white',
                        width: '23%',
                      }}
                    >
                      <p>Donation</p>
                      <div
                        className="main_repue_img"
                        style={{ color: '#05313C', fontWeight: 700 }}
                      >
                        <EmpelecTotal data={isData4} />
                        <img src={Group225} alt="dd" />
                      </div>
                    </div>
                  }
                </>
              )}

              {emproleid === 1 && (
                <>
                  <div
                    onClick={() => navigate('/admin-panel/donation')}
                    className="main_card_amount"
                    style={{
                      background: '#FE0000',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Donation</p>
                    <div
                      className="main_repue_img"
                      style={{ color: '#05313C', fontWeight: 700 }}
                    >
                      <EmpelecTotal data={isData4} />
                      <img src={Group225} alt="dd" />
                    </div>
                  </div>

                  <div
                    onClick={() => navigate('/admin-panel/manualdonation')}
                    className="main_card_amount"
                    style={{
                      background: '#FECE00',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Manual Donation</p>
                    <div
                      className="main_repue_img"
                      style={{ color: '#05313C', fontWeight: 700 }}
                    >
                      <EmpmanulTotal data={isData5} />
                      <img src={Group225} alt="dd" />
                    </div>
                  </div>
                  <div
                    onClick={() => navigate('/admin-panel/manualdonation-entry')}
                    className="main_card_amount"
                    style={{
                      background: '#E07A1A',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Manual Receipt Entry</p>
                    <div
                      className="main_repue_img"
                      style={{ color: '#05313C', fontWeight: 700 }}
                    >
                      <EmpmanulTotal data={isData5} />
                      <img src={Group225} alt="dd" />
                    </div>
                  </div>

                  <div
                    onClick={() => navigate('/admin-panel/room/Newcheckin')}
                    className="main_card_amount"
                    style={{
                      background: '#3C5FFE',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Room Booking</p>
                    <div className="main_repue_img">
                      <BookingEmpTotal data={bookemp} />
                      <img src={Group227} alt="dd" />
                    </div>
                  </div>

                  <div
                    className="main_card_amount"
                    style={{
                      background: '#808080',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Guest in Room</p>
                    <div className="main_repue_img">
                      <p>
                        {Number(isDataemp[0]?.male) +
                          Number(isDataemp[0]?.female) +
                          Number(isDataemp[0]?.child)}
                      </p>
                      <img src={Group228} alt="dd" />
                    </div>
                  </div>
                  {/* Daily Guest Report - Online Booking */}
                  <div
                    className="main_card_amount"
                    style={{
                      background: '#2E7D32',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Online Guests (Today)</p>
                    <div className="main_repue_img">
                      <p>
                        {(() => {
                          const online = Array.isArray(dailyGuestReport)
                            ? dailyGuestReport.find(r => Number(r.modeOfBooking) === 2)
                            : null;
                          return online
                            ? Number(online.total_male) + Number(online.total_female) + Number(online.total_child)
                            : 0;
                        })()}
                      </p>
                      <img src={Group224} alt="dd" />
                    </div>
                  </div>
                  {/* Daily Guest Report - Offline Booking */}
                  <div
                    className="main_card_amount"
                    style={{
                      background: '#E65100',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Offline Guests (Today)</p>
                    <div className="main_repue_img">
                      <p>
                        {(() => {
                          const offline = Array.isArray(dailyGuestReport)
                            ? dailyGuestReport.find(r => Number(r.modeOfBooking) === 1)
                            : null;
                          return offline
                            ? Number(offline.total_male) + Number(offline.total_female) + Number(offline.total_child)
                            : 0;
                        })()}
                      </p>
                      <img src={Group225} alt="dd" />
                    </div>
                  </div>
                </>
              )}

              {profiledata?.manualDonation === true && (
                <>
                  <div
                    onClick={() => navigate('/admin-panel/manualdonation')}
                    className="main_card_amount"
                    style={{
                      background: '#FECE00',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Manual Donation</p>
                    <div
                      className="main_repue_img"
                      style={{ color: '#05313C', fontWeight: 700 }}
                    >
                      <EmpmanulTotal data={isData5} />
                      <img src={Group225} alt="dd" />
                    </div>
                  </div>
                  <div
                    onClick={() => navigate('/admin-panel/manualdonation-entry')}
                    className="main_card_amount"
                    style={{
                      background: '#E07A1A',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Manual Receipt Entry</p>
                    <div
                      className="main_repue_img"
                      style={{ color: '#05313C', fontWeight: 700 }}
                    >
                      <EmpmanulTotal data={isData5} />
                      <img src={Group225} alt="dd" />
                    </div>
                  </div>
                </>
              )}

              {profiledata?.roomBooking === true && (
                <>
                  <div
                    onClick={() => navigate('/admin-panel/room/Newcheckin')}
                    className="main_card_amount"
                    style={{
                      background: '#3C5FFE',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Room Booking</p>
                    <div className="main_repue_img">
                      <BookingEmpTotal data={bookemp} />
                      <img src={Group227} alt="dd" />
                    </div>
                  </div>

                  <div
                    className="main_card_amount"
                    style={{
                      background: '#808080',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Guest in Room</p>
                    <div className="main_repue_img">
                      <p>
                        {Number(isDataemp[0]?.male) +
                          Number(isDataemp[0]?.female) +
                          Number(isDataemp[0]?.child)}
                      </p>
                      <img src={Group228} alt="dd" />
                    </div>
                  </div>
                  {/* Daily Guest Report - Online Booking */}
                  <div
                    className="main_card_amount"
                    style={{
                      background: '#2E7D32',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Online Guests (Today)</p>
                    <div className="main_repue_img">
                      <p>
                        {(() => {
                          const online = Array.isArray(dailyGuestReport)
                            ? dailyGuestReport.find(r => Number(r.modeOfBooking) === 2)
                            : null;
                          return online
                            ? Number(online.total_male) + Number(online.total_female) + Number(online.total_child)
                            : 0;
                        })()}
                      </p>
                      <img src={Group224} alt="dd" />
                    </div>
                  </div>
                  {/* Daily Guest Report - Offline Booking */}
                  <div
                    className="main_card_amount"
                    style={{
                      background: '#E65100',
                      color: 'white',
                      width: '23%',
                    }}
                  >
                    <p>Offline Guests (Today)</p>
                    <div className="main_repue_img">
                      <p>
                        {(() => {
                          const offline = Array.isArray(dailyGuestReport)
                            ? dailyGuestReport.find(r => Number(r.modeOfBooking) === 1)
                            : null;
                          return offline
                            ? Number(offline.total_male) + Number(offline.total_female) + Number(offline.total_child)
                            : 0;
                        })()}
                      </p>
                      <img src={Group225} alt="dd" />
                    </div>
                  </div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <DashbordTap
        setopendashboard={setopendashboard}
        adminElectronicSummary={isData1}
        adminManualSummary={isData2}
        employeeElectronicSummary={isData4}
        employeeManualSummary={isData5}
        dashboardLoading={loader}
      />
      {loader && <LoadingSpinner1 />}
    </>
  );
};

export default Dashboard;
