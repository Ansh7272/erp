import React, { useEffect, useState } from 'react';
import { serverInstance } from '../../../../API/ServerInstance';
import Swal from 'sweetalert2';
import { useNavigate, Link } from 'react-router-dom';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableFooter from '@mui/material/TableFooter';
import TablePagination from '@mui/material/TablePagination';
import { Box, Button } from '@mui/material';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import CloseIcon from '@mui/icons-material/Close';
import exportFromJSON from 'export-from-json';
// import Moment from 'moment-js';
import Print from '../../../../assets/Print.png';
import ExportPdf from '../../../../assets/ExportPdf.png';
import ExportExcel from '../../../../assets/ExportExcel.png';
import EditIcon from '@mui/icons-material/Edit';
import Tooltip from '@mui/material/Tooltip';
import TableContainer from '@mui/material/TableContainer';
import IconButton from '@mui/material/IconButton';
import RoomShiftForm from './RoomShiftForm';
import Typography from '@mui/material/Typography';
import LoadingSpinner1 from '../../../../components/Loading/LoadingSpinner1';
import Moment from 'moment';
import Checkoutform from './Checkoutform';
import ShowAllRooms from '../CheckIn/ShowAllRooms';


import { Select, MenuItem } from '@mui/material';
import RoomBookingTap from '../RoomBookingTap';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import TotalAdvance from '../CheckIn/TotalAdvance';
import Totalguest from '../CheckIn/Totalguest';
import Printcheckin from '../CheckIn/Printcheckin';
import Checkin from '../../../../assets/Checkin.png';
import Checkout from '../../../../assets/Checkout.png';
import forcheckout from '../../../../assets/Checkout2.png';
import roomshift from '../../../../assets/Edit.png';
import Edit from '../../../../assets/Edit.png';
import Checkout21 from '../../../../assets/Checkout21.png';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { format } from 'date-fns';
import fordd from '../../../../assets/for.jpeg';
import './RoomShift.css';
import ShowEditRoom from './ShowEditRooms';
const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',

  bgcolor: 'background.paper',
  p: 3,
  boxShadow: 24,
  borderRadius: '5px',
};

const style1 = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 'auto',
  bgcolor: 'background.paper',
  p: 2,
  boxShadow: 24,
  borderRadius: '5px',
};

const RoomShift = ({ setopendashboard }) => {
  const navigation = useNavigate();
  const [loader, setloader] = useState(false);
  const [isData, setisData] = React.useState('');
  const [isDataDummy, setisDataDummy] = React.useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [userrole, setuserrole] = useState('');
  const [open, setOpen] = React.useState(false);
  const [optionss, setoptionss] = useState('Currently Stay');
  const [changedata, setchangedata] = useState('');
  const handleClose = () => setOpen(false);
  const handleOepn = (data) => {
    setOpen(true);
    setchangedata(data);
  };

  const [open1, setOpen1] = React.useState(false);
  const handleClose1 = () => setOpen1(false);
  const handleOepn1 = () => {
    setOpen1(true);
  };

  const getall_donation = () => {
    setloader(true);

    if (optionss === 'Currently Stay') {
      serverInstance('room/onlineCheckin', 'get').then((res) => {
        if (res.data) {
          setloader(false);
          let filterData = res.data.filter((item) => item.modeOfBooking === 2);
          setisData(filterData);
          setisDataDummy(filterData);
          setisData(filterData);
          setisDataDummy(filterData);
        }
      });
    }
    if (optionss === 'History') {
      serverInstance('room/get-room-history-admin', 'post').then((res) => {
        console.log(res);
        if (res.data) {
          setloader(false);
          let filterData = res.data.filter((item) => item.modeOfBooking === 2);
          setisData(filterData);
          setisDataDummy(filterData);
        }
      });
    }
  };

  const downloadrecept = (row) => {
    navigation('/admin-panel/Room/OnlinePrintReceipt', {
      state: {
        data: row,
      },
    });
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  var options = { year: 'numeric', month: 'short', day: '2-digit' };
  var today = new Date();
  const currDate = today
    .toLocaleDateString('en-IN', options)
    .replace(/-/g, ' ');
  const currTime = today.toLocaleString('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  });

  const ExportToExcel = () => {
    const fileName = 'CheckinGuest';
    const exportType = 'xls';
    var data = [];

    isData.map((item, index) => {
      data.push({
        Checkin: Moment(item?.date).format('DD-MM-YYYY'),
        CheckinTime: moment(item?.time, 'HH:mm:ss').format('HH:mm:ss'),
        Booking_Id: item?.booking_id,
        Mobile: item?.contactNo,
        Customer: item?.name,
        TotalGuest:
          Number(item?.female) + Number(item?.child) + Number(item?.male),
        Address: item?.address,
        Dharamshala: item?.dharmasala?.name,
        RoomNo: item?.RoomNo,
        Rent: Number(item?.rentAmountSum ?? 0),
        Advance: Number(item?.advanceAmountSum ?? 0),
        Remaining:
          Number(item?.rentAmountSum ?? 0) -
          Number(item?.advanceAmountSum ?? 0),
        Employee: item?.bookedByName,
        PayMode: 'Online',
      });
    });
    exportFromJSON({ data, fileName, exportType });
  };
  const ExportPdfmanul = (isData, fileName) => {
    const doc = new jsPDF();

    const tableColumn = [
      'booking_id',
      'contactNo',
      'name',
      'date',
      'time',
      'coutDate',
      'coutTime',
      'rentSum',
      'advanceSum',
      'RoomNo',
    ];

    const tableRows = [];

    isData.forEach((item) => {
      const ticketData = [
        item?.booking_id,
        item?.contactNo,
        item?.name,
        Moment(item?.date).format('DD-MM-YYYY'),
        Moment(item?.time, 'HH:mm:ss').format('HH:mm:ss'),
        Moment(item?.coutDate).format('DD-MM-YYYY'),
        Moment(item?.coutTime, 'HH:mm:ss').format('HH:mm:ss'),
        Number(item?.rentAmountSum ?? 0),
        Number(item?.advanceAmountSum ?? 0),
        item?.RoomNo,
      ];

      tableRows.push(ticketData);
    });

    doc.autoTable(tableColumn, tableRows, { startY: 20 });
    const date = Date().split(' ');

    const dateStr = date[0] + date[1] + date[2] + date[3] + date[4];

    doc.text(`Report of ${fileName}`, 8, 9);
    doc.setFont('Lato-Regular', 'normal');
    doc.setFontSize(28);
    doc.save(`${fileName}_${dateStr}.pdf`);
  };
  const [cancelid, setcancelid] = useState('');

  const [open8, setOpen8] = React.useState(false);
  const [changedata8, setchangedata8] = useState('');
  const handleClose8 = () => setOpen8(false);
  const handleOepn8 = async (data) => {
    serverInstance('room/checkRoomShift', 'POST', {
      bookingId: data?.booking_id,
    }).then((res) => {
      if (res.data?.status === false) {
        Swal.fire('Error', res?.data?.message, 'error');
      }

      if (res.data?.status === true) {
        setOpen8(true);
        setchangedata8(data);
      }
    });
  };

  const [open3, setOpen3] = React.useState(false);

  const handleClickOpen3 = (id) => {
    setOpen3(true);
    setcancelid(id);
  };
  const handleClose5 = () => setOpen3(false);

  const handleClose4 = () => {
    setOpen3(false);
    setloader(true);
    serverInstance('/room/cancel-checkin', 'DELETE', {
      id: cancelid,
    }).then((res) => {
      console.log(res);
      if (res?.data?.status === true) {
        Swal.fire('Great!', res?.data?.message, 'success');

        setTimeout(() => {
          getall_donation();
          setloader(false);
        }, 1000);
      }
      if (res?.data?.status === false) {
        Swal.fire(
          'Great!',
          'Room failed to checkout (Time Limit Elapsed)',
          'success',
        );
      }
    });
  };

  const [checkforceid, setcheckforceid] = useState('');
  const [open4, setOpen4] = React.useState(false);

  const handleClickOpen4 = (id) => {
    setOpen4(true);
    setcheckforceid(id);
  };
  const handleClose6 = () => setOpen4(false);

  const handleClose7 = () => {
    setOpen4(false);

    serverInstance('/room/force-checkout', 'POST', {
      id: checkforceid,
    }).then((res) => {
      console.log(res);
      if (res.data?.status === true) {
        getall_donation();
        Swal.fire('Great!', res?.data?.message, 'success');
      }
    });
  };

  useEffect(() => {
    getall_donation();
    setopendashboard(true);
    setuserrole(Number(sessionStorage.getItem('userrole')));
  }, [open, open1, open4, optionss, open8]);

  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
  const sortData = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setisData(
      [...isData].sort((a, b) => {
        if (a[key] < b[key]) {
          return direction === 'ascending' ? -1 : 1;
        }
        if (a[key] > b[key]) {
          return direction === 'ascending' ? 1 : -1;
        }
        return 0;
      }),
    );
    setSortConfig({ key: key, direction: direction });
  };

  console.log("getting is data ", isData);

  const [bookid, setbookid] = useState('');
  const [mobileno, setmobileno] = useState('');
  const [customername, setcustomername] = useState('');
  const [checkindate, setcheckindate] = useState('');
  const [dharamshalanamee, setdharamshalanamee] = useState('');
  const [roomNo, setroomNo] = useState('');
  const [rate, setrate] = useState('');
  const [advanceRate, setadvanceRate] = useState('');
  const [address, setaddress] = useState('');
  const [guest, setguest] = useState('');
const [days, setdays] = useState('');
const [remaining, setremaining] = useState('');
const [pay, setpay] = useState('');
  const [addAt, setaddAt] = useState('');
  const [citySearch, setcitySearch] = useState('');
  const [proofSearch, setProofSearch] = useState('');
  const [idNumberSearch, setIdNumberSearch] = useState('');
const onSearchByOther = (e, type) => {
  if (type === 'roomAmount') {
    setrate(e.target.value);
  }
  if (type === 'advanceAmount' || type === 'advance') {
    setadvanceRate(e.target.value);
  }
  if (type === 'booking_id') {
    setbookid(e.target.value.toLowerCase());
  }
  if (type === 'contactNo') {
    setmobileno(e.target.value.toLowerCase());
  }
  if (type === 'name') {
    setcustomername(e.target.value.toLowerCase());
  }
  if (type === 'date') {
    setcheckindate(e.target.value.toLowerCase());
  }
  if (type === 'address') {
    setaddress(e.target.value.toLowerCase());
  }
  if (type === 'city') {
    setcitySearch(e.target.value.toLowerCase());
  }
  if (type === 'proof') {
    setProofSearch(e.target.value.toLowerCase());
  }
  if (type === 'idNumber') {
    setIdNumberSearch(e.target.value.toLowerCase());
  }
  if (type === 'RoomNo') {
    setroomNo(e.target.value);
  }
  if (type === 'dharmasala') {
    setdharamshalanamee(e.target.value.toLowerCase());
  }
  if (type === 'guest') {
    setguest(e.target.value);
  }
  if (type === 'days') {
    setdays(e.target.value);
  }
  if (type === 'remaining') {
    setremaining(e.target.value);
  }
  if (type === 'pay') {
    setpay(e.target.value.toLowerCase());
  }
  if (type === 'addAt') {
    setaddAt(e.target.value);
  }
};

useEffect(() => {
  var filtered = isDataDummy?.filter((dt) => {
    // Calculate derived values
    const guestCount = Number(dt?.female || 0) + Number(dt?.child || 0) + Number(dt?.male || 0);
    const daysCount = dt?.date && dt?.coutDate
      ? Math.ceil(Math.max(0, (new Date(dt.coutDate) - new Date(dt.date)) / (1000 * 60 * 60) - 2) / 24) || 1
      : 0;
    const remainingAmount = (
      Number(dt?.rentAmountSum ?? 0) - Number(dt?.advanceAmountSum ?? 0)
    ).toFixed(2);
    const paymentMode = dt?.paymentMode === 2 ? 'cash' : 'online';
    const createdAtDate = dt?.createdAt ? Moment(dt.createdAt).format('DD-MM-YYYY') : '';

    return (
      dt?.booking_id?.toLowerCase().indexOf(bookid) > -1 &&
      Moment(dt?.date).format('YYYY-MM-DD').indexOf(checkindate) > -1 &&
      dt?.name?.toLowerCase().indexOf(customername) > -1 &&
      dt?.address?.toLowerCase().indexOf(address) > -1 &&
      String(dt?.city ?? '')
        .toLowerCase()
        .indexOf(citySearch) > -1 &&
      String(dt?.proof ?? '')
        .toLowerCase()
        .indexOf(proofSearch) > -1 &&
      String(dt?.idNumber ?? '')
        .toLowerCase()
        .indexOf(idNumberSearch) > -1 &&
      (dharamshalanamee === '' ||
        (dt?.dharmasalaData?.name ?? '').toLowerCase().indexOf(dharamshalanamee) > -1) &&
      dt?.contactNo?.toLowerCase().indexOf(mobileno) > -1 &&
      guestCount.toString().indexOf(guest) > -1 &&
      daysCount.toString().indexOf(days) > -1 &&
      remainingAmount.indexOf(remaining) > -1 &&
      paymentMode.indexOf(pay.toLowerCase()) > -1 &&
      createdAtDate.indexOf(addAt) > -1
    );
  });

    if (roomNo) {
      filtered = filtered?.map((item) => {
        if (item.RoomNo == Number(roomNo)) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }

    if (rate) {
      filtered = filtered?.map((item) => {
        if (item.roomAmount == Number(rate)) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }

    if (advanceRate) {
      filtered = filtered?.map((item) => {
        if (item.advanceAmount == Number(advanceRate)) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }

    setisData(filtered);
  }, [
    isDataDummy,
    bookid,
    checkindate,
    roomNo,
    mobileno,
    customername,
    rate,
    advanceRate,
    address,
    citySearch,
    proofSearch,
    idNumberSearch,
    dharamshalanamee,
    guest,
    days,
    remaining,
    pay,
    addAt,
  ]);

  /** Compact one-line check-in/out display (saves horizontal space vs DD-MM-YYYY: / HH:mm). */
  const formatCheckDt = (dateVal) => {
    if (!dateVal) return '—';
    const d = Moment(dateVal);
    if (!d.isValid()) return '—';
    return d.format('DD-MM-YY HH:mm');
  };

  /**
   * Sticky leading columns — widths and `left` must stay in sync.
   * Address uses vertical wrap (CSS) so these stay on-screen horizontally.
   */
  /** Compact — was 56/120; frees ~36px for columns on the right */
  const RS_SNO_W = 40;
  const RS_BID_W = 100;
  const RS_MOBILE_W = 108;
  const RS_CUSTOMER_W = 100;
  /** Narrow but wraps vertically; must match CSS `.roomshift-address-col` width */
  const RS_ADDRESS_W = 90;
  const RS_CITY_W = 72;
  const RS_PROOF_W = 72;
  const RS_IDNUMBER_W = 88;
  const RS_GUEST_COUNT_W = 48;
  const RS_CHECKIN_W = 96;
  const RS_CHECKOUT_W = 96;
  /** Check-in / check-out immediately after S.No — `left` must match column order */
  const RS_LEFT_CHECKIN = RS_SNO_W;
  const RS_LEFT_CHECKOUT = RS_SNO_W + RS_CHECKIN_W;
  const RS_LEFT_BID = RS_LEFT_CHECKOUT + RS_CHECKOUT_W;
  const RS_LEFT_MOBILE = RS_LEFT_BID + RS_BID_W;
  const RS_LEFT_CUSTOMER = RS_LEFT_MOBILE + RS_MOBILE_W;
  const RS_LEFT_ADDRESS = RS_LEFT_CUSTOMER + RS_CUSTOMER_W;
  const RS_LEFT_CITY = RS_LEFT_ADDRESS + RS_ADDRESS_W;
  const RS_LEFT_PROOF = RS_LEFT_CITY + RS_CITY_W;
  const RS_LEFT_IDNUMBER = RS_LEFT_PROOF + RS_PROOF_W;
  const RS_LEFT_GUEST_COUNT = RS_LEFT_IDNUMBER + RS_IDNUMBER_W;
  const RS_STAY_W = 52;
  /** Must match `.roomshift-dharam-col` width in RoomShift.css */
  const RS_DHARAM_STICKY_W = 118;
  const RS_LEFT_STAY = RS_LEFT_GUEST_COUNT + RS_GUEST_COUNT_W;
  const RS_LEFT_DHARAM = RS_LEFT_STAY + RS_STAY_W;
  const RS_ROOM_W = 50;
  const RS_RENT_W = 56;
  const RS_LEFT_ROOM = RS_LEFT_DHARAM + RS_DHARAM_STICKY_W;
  const RS_LEFT_RENT = RS_LEFT_ROOM + RS_ROOM_W;
  const RS_ADVANCE_W = 56;
  const RS_REMAINING_W = 62;
  const RS_LEFT_ADVANCE = RS_LEFT_RENT + RS_RENT_W;
  const RS_LEFT_REMAINING = RS_LEFT_ADVANCE + RS_ADVANCE_W;
  const RS_PAYMODE_W = 84;
  const RS_ADDAT_W = 80;
  const RS_ACTION_W = 160;
  const RS_LEFT_PAYMODE = RS_LEFT_REMAINING + RS_REMAINING_W;
  const RS_LEFT_ADDAT = RS_LEFT_PAYMODE + RS_PAYMODE_W;
  const RS_LEFT_ACTION = RS_LEFT_ADDAT + RS_ADDAT_W;

  const roomshiftStickySno = (bg, z = 2) => ({
    position: 'sticky',
    left: 0,
    zIndex: z,
    minWidth: RS_SNO_W,
    width: RS_SNO_W,
    maxWidth: RS_SNO_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    textAlign: 'center',
    paddingLeft: '4px',
    paddingRight: '4px',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyBid = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_BID,
    zIndex: z,
    minWidth: RS_BID_W,
    width: RS_BID_W,
    maxWidth: RS_BID_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    verticalAlign: 'top',
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    overflowWrap: 'anywhere',
    lineHeight: 1.25,
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyMobile = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_MOBILE,
    zIndex: z,
    minWidth: RS_MOBILE_W,
    width: RS_MOBILE_W,
    maxWidth: RS_MOBILE_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyCustomer = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_CUSTOMER,
    zIndex: z,
    minWidth: RS_CUSTOMER_W,
    width: RS_CUSTOMER_W,
    maxWidth: RS_CUSTOMER_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    lineHeight: 1.35,
    verticalAlign: 'top',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyAddress = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_ADDRESS,
    zIndex: z,
    minWidth: RS_ADDRESS_W,
    width: RS_ADDRESS_W,
    maxWidth: RS_ADDRESS_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    lineHeight: 1.35,
    verticalAlign: 'top',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyCity = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_CITY,
    zIndex: z,
    minWidth: RS_CITY_W,
    width: RS_CITY_W,
    maxWidth: RS_CITY_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    lineHeight: 1.35,
    verticalAlign: 'top',
    textAlign: 'center',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyProof = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_PROOF,
    zIndex: z,
    minWidth: RS_PROOF_W,
    width: RS_PROOF_W,
    maxWidth: RS_PROOF_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    lineHeight: 1.35,
    verticalAlign: 'top',
    textAlign: 'center',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyIdNumber = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_IDNUMBER,
    zIndex: z,
    minWidth: RS_IDNUMBER_W,
    width: RS_IDNUMBER_W,
    maxWidth: RS_IDNUMBER_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    lineHeight: 1.35,
    verticalAlign: 'top',
    textAlign: 'center',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyGuestCount = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_GUEST_COUNT,
    zIndex: z,
    minWidth: RS_GUEST_COUNT_W,
    width: RS_GUEST_COUNT_W,
    maxWidth: RS_GUEST_COUNT_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    textAlign: 'center',
    verticalAlign: 'top',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyCheckIn = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_CHECKIN,
    zIndex: z,
    minWidth: RS_CHECKIN_W,
    width: RS_CHECKIN_W,
    maxWidth: RS_CHECKIN_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    verticalAlign: 'top',
    whiteSpace: 'normal',
    lineHeight: 1.3,
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyCheckOut = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_CHECKOUT,
    zIndex: z,
    minWidth: RS_CHECKOUT_W,
    width: RS_CHECKOUT_W,
    maxWidth: RS_CHECKOUT_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    verticalAlign: 'top',
    whiteSpace: 'normal',
    lineHeight: 1.3,
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyStay = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_STAY,
    zIndex: z,
    minWidth: RS_STAY_W,
    width: RS_STAY_W,
    maxWidth: RS_STAY_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    textAlign: 'center',
    verticalAlign: 'top',
    lineHeight: 1.3,
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyDharam = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_DHARAM,
    zIndex: z,
    minWidth: RS_DHARAM_STICKY_W,
    width: RS_DHARAM_STICKY_W,
    maxWidth: RS_DHARAM_STICKY_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    lineHeight: 1.35,
    verticalAlign: 'top',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyRoomNo = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_ROOM,
    zIndex: z,
    minWidth: RS_ROOM_W,
    width: RS_ROOM_W,
    maxWidth: RS_ROOM_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    verticalAlign: 'top',
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    lineHeight: 1.3,
    fontVariantNumeric: 'tabular-nums',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyRent = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_RENT,
    zIndex: z,
    minWidth: RS_RENT_W,
    width: RS_RENT_W,
    maxWidth: RS_RENT_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    verticalAlign: 'top',
    textAlign: 'right',
    whiteSpace: 'normal',
    lineHeight: 1.3,
    fontVariantNumeric: 'tabular-nums',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyAdvance = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_ADVANCE,
    zIndex: z,
    minWidth: RS_ADVANCE_W,
    width: RS_ADVANCE_W,
    maxWidth: RS_ADVANCE_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    verticalAlign: 'top',
    textAlign: 'right',
    whiteSpace: 'normal',
    lineHeight: 1.3,
    fontVariantNumeric: 'tabular-nums',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyRemaining = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_REMAINING,
    zIndex: z,
    minWidth: RS_REMAINING_W,
    width: RS_REMAINING_W,
    maxWidth: RS_REMAINING_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    verticalAlign: 'top',
    textAlign: 'right',
    whiteSpace: 'normal',
    lineHeight: 1.3,
    fontVariantNumeric: 'tabular-nums',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyPayMode = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_PAYMODE,
    zIndex: z,
    minWidth: RS_PAYMODE_W,
    width: RS_PAYMODE_W,
    maxWidth: RS_PAYMODE_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    verticalAlign: 'top',
    textAlign: 'center',
    whiteSpace: 'normal',
    lineHeight: 1.25,
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyAddAt = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_ADDAT,
    zIndex: z,
    minWidth: RS_ADDAT_W,
    width: RS_ADDAT_W,
    maxWidth: RS_ADDAT_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    verticalAlign: 'top',
    textAlign: 'center',
    whiteSpace: 'normal',
    lineHeight: 1.25,
    fontVariantNumeric: 'tabular-nums',
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const roomshiftStickyAction = (bg, z = 2) => ({
    position: 'sticky',
    left: RS_LEFT_ACTION,
    zIndex: z,
    minWidth: RS_ACTION_W,
    width: RS_ACTION_W,
    maxWidth: RS_ACTION_W,
    boxSizing: 'border-box',
    backgroundColor: bg,
    verticalAlign: 'top',
    textAlign: 'left',
    whiteSpace: 'nowrap',
    lineHeight: 1.2,
    boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)',
  });
  const RS_HEAD_BG = '#e8f5e9';

  const shouldHighlightRow = (coutDate, coutTime) => {
    const today = Moment().startOf('day');
    const coutDateMoment = Moment(coutDate).startOf('day');

    if (today.isSame(coutDateMoment)) {
      const currentTime = Moment();
      const coutTimeMoment = Moment(coutTime, 'HH:mm:ss');

      const timeDiffInHours = coutTimeMoment.diff(currentTime, 'hours', true);

      // If coutTime is within the next 2 hours
      return timeDiffInHours <= 2 && timeDiffInHours >= 0;
    }
    return false;
  };

  /** Matches Onlinecheckin table: rent / advance / remaining from sums */
  const roomshiftTotalsRent = Array.isArray(isData)
    ? isData
        .reduce((sum, row) => sum + Number(row?.rentAmountSum ?? 0), 0)
        .toFixed(2)
    : '0.00';
  const roomshiftTotalsAdvance = Array.isArray(isData)
    ? isData
        .reduce((sum, row) => sum + Number(row?.advanceAmountSum ?? 0), 0)
        .toFixed(2)
    : '0.00';
  const roomshiftTotalsRemaining = Array.isArray(isData)
    ? (
        isData.reduce((sum, row) => sum + Number(row?.rentAmountSum ?? 0), 0) -
        isData.reduce((sum, row) => sum + Number(row?.advanceAmountSum ?? 0), 0)
      ).toFixed(2)
    : '0.00';

  return (
    <>
      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        open={open8}
        onClose={handleClose8}
        closeAfterTransition
      >
        <Fade in={open8}>
          <Box sx={style1}>
            <div>
              <div className="add-div-close-div">
                <div>
                  <h2 style={{ marginBottom: '0.5rem', marginLeft: '1rem' }}>
                    Edit Room
                  </h2>
                  <Typography
                    style={{ marginLeft: '1rem' }}
                    variant="body2"
                    color="primary"
                  >
                    {currDate} / {currTime}
                  </Typography>
                </div>
                <IconButton>
                  <CloseIcon onClick={() => handleClose8()} />
                </IconButton>
              </div>

              <ShowEditRoom setOpen={setOpen8} changedata={changedata8} />
            </div>
          </Box>
        </Fade>
      </Modal>
      <Dialog
        open={open3}
        onClose={handleClose5}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{'Cancel'}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you want to cancel
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose5}>Disagree</Button>
          <Button onClick={handleClose4} autoFocus>
            Agree
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={open4}
        onClose={handleClose6}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{'Force check out'}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you want to force check out
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose6}>Disagree</Button>
          <Button onClick={handleClose7} autoFocus>
            Agree
          </Button>
        </DialogActions>
      </Dialog>
      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        open={open}
        onClose={handleClose}
        closeAfterTransition
      >
        <Fade in={open}>
          <Box sx={style}>
            <div>
              <div className="add-div-close-div">
                <div>
                  <h2 style={{ marginBottom: '0.5rem', marginLeft: '1rem' }}>
                    Room Shift
                  </h2>
                  <Typography
                    style={{ marginLeft: '1rem' }}
                    variant="body2"
                    color="primary"
                  >
                    {currDate} / {currTime}
                  </Typography>
                </div>
                <IconButton>
                  <CloseIcon onClick={() => handleClose()} />
                </IconButton>
              </div>
              <RoomShiftForm setOpen={setOpen} changedata={changedata} />
            </div>
          </Box>
        </Fade>
      </Modal>

      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        open={open1}
        onClose={handleClose1}
        closeAfterTransition
      >
        <Fade in={open1}>
          <Box sx={style}>
            <div>
              <div className="add-div-close-div">
                <IconButton>
                  <CloseIcon onClick={() => handleClose1()} />
                </IconButton>
              </div>
              <Printcheckin isData={isData} setOpen1={setOpen1} />;
            </div>
          </Box>
        </Fade>
      </Modal>

      <RoomBookingTap setopendashboard={setopendashboard} />
      <div style={{ marginLeft: '5rem', marginRight: '1.2rem' }}>
        <div className="search-header-print">
          <div
            className="search-header-print"
            style={{
              borderBottom: '1px  solid gray',
              width: '100%',
              borderTop: ' 1px solid gray',
              paddingTop: '1%',
            }}
          >
            <Tooltip title="Export Excel File">
              <IconButton>
                <img
                  onClick={() => ExportToExcel()}
                  src={ExportExcel}
                  alt="cc"
                  style={{ width: '30px', marginLeft: '0rem' }}
                />
              </IconButton>
            </Tooltip>
            <Tooltip title="Export Pdf File">
              <IconButton>
                <img
                  onClick={() => ExportPdfmanul(isData, 'OnlineCheckinData')}
                  src={ExportPdf}
                  alt="cc"
                  style={{ width: '30px' }}
                />
              </IconButton>
            </Tooltip>
            <Tooltip title="Print Report">
              <IconButton>
                <img
                  style={{ width: '30px' }}
                  onClick={() => handleOepn1()}
                  src={Print}
                  alt=" Print"
                />
              </IconButton>
            </Tooltip>
            &nbsp;&nbsp;
          </div>
        </div>

        <TableContainer className="roomshift-table-scroll table-div-maain">
          <Table
            size="small"
            stickyHeader
            sx={{ minWidth: 1396 }}
            aria-label="room shift table"
          >
            <TableHead sx={{ '& .MuiTableCell-head': { background: '#e8f5e9' } }}>
              <TableRow>
                <TableCell sx={roomshiftStickySno(RS_HEAD_BG, 5)}>S.No</TableCell>
                <TableCell
                  sx={roomshiftStickyCheckIn(RS_HEAD_BG, 5)}
                  className="roomshift-checkin-col-head"
                >
                  CheckIn Date
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('name')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell
                  sx={roomshiftStickyCheckOut(RS_HEAD_BG, 5)}
                  className="roomshift-checkout-col-head"
                >
                  CheckOut Date
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('name')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyBid(RS_HEAD_BG, 5)}>
                  B_Id
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('booking_id')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyMobile(RS_HEAD_BG, 5)}>
                  Mobile
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('contactNo')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell
                  sx={roomshiftStickyCustomer(RS_HEAD_BG, 5)}
                  className="roomshift-customer-col-head"
                >
                  Customer
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('name')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell
                  sx={roomshiftStickyAddress(RS_HEAD_BG, 5)}
                  className="roomshift-address-col-head"
                >
                  Address
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('address')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyCity(RS_HEAD_BG, 5)}>
                  City
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('city')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyProof(RS_HEAD_BG, 5)}>
                  Proof
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('proof')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyIdNumber(RS_HEAD_BG, 5)}>
                  ID Number
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('idNumber')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyGuestCount(RS_HEAD_BG, 5)}>
                  Guest
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('name')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell
                  sx={roomshiftStickyStay(RS_HEAD_BG, 5)}
                  className="roomshift-stay-col-head"
                >
                  Stay Days
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('name')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell
                  sx={roomshiftStickyDharam(RS_HEAD_BG, 5)}
                  className="roomshift-dharam-col-head"
                >
                  Dharamshala
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('dharmasala?.name')}
                    class={`fa fa-sort`}
                  />
                </TableCell>

                <TableCell
                  sx={roomshiftStickyRoomNo(RS_HEAD_BG, 5)}
                  className="roomshift-room-col-head"
                >
                  Room No
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('RoomNo')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell
                  sx={{
                    ...roomshiftStickyRent(RS_HEAD_BG, 5),
                    textAlign: 'left',
                  }}
                  className="roomshift-rent-col-head"
                >
                  Rent
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('roomAmount')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell
                  sx={{
                    ...roomshiftStickyAdvance(RS_HEAD_BG, 5),
                    textAlign: 'left',
                  }}
                  className="roomshift-advance-col-head"
                >
                  Advance Amt
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('roomAmount')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell
                  sx={{
                    ...roomshiftStickyRemaining(RS_HEAD_BG, 5),
                    textAlign: 'left',
                  }}
                  className="roomshift-remaining-col-head"
                >
                  Remaining Amt
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('roomAmount')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                {/* <TableCell>
                  Advance
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('advanceAmount')}
                    class={`fa fa-sort`}
                  />
                </TableCell> */}

                <TableCell
                  sx={roomshiftStickyPayMode(RS_HEAD_BG, 5)}
                  className="roomshift-paymode-col-head"
                >
                  PayMode
                </TableCell>

                <TableCell
                  sx={roomshiftStickyAddAt(RS_HEAD_BG, 5)}
                  className="roomshift-addat-col-head"
                >
                  Add_at
                </TableCell>
                <TableCell
                  sx={roomshiftStickyAction(RS_HEAD_BG, 5)}
                  className="roomshift-action-col-head"
                >
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell sx={roomshiftStickySno(RS_HEAD_BG, 4)}>&nbsp;</TableCell>
                <TableCell sx={roomshiftStickyCheckIn(RS_HEAD_BG, 4)}>
                  <input
                    className="cuolms_search roomshift-filter-date"
                    type="date"
                    onChange={(e) => onSearchByOther(e, 'date')}
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyCheckOut(RS_HEAD_BG, 4)}>
                  <input
                    className="cuolms_search roomshift-filter-date"
                    type="date"
                    onChange={(e) => onSearchByOther(e, 'coutDate')}
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyBid(RS_HEAD_BG, 4)}>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'booking_id')}
                    placeholder="BookingId"
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyMobile(RS_HEAD_BG, 4)}>
                  <input
                    className="cuolms_search roomshift-filter-tight"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'contactNo')}
                    placeholder="Mobile No"
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyCustomer(RS_HEAD_BG, 4)}>
                  <input
                    className="cuolms_search roomshift-filter-tight"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'name')}
                    placeholder="Name"
                  />
                </TableCell>
                <TableCell
                  sx={roomshiftStickyAddress(RS_HEAD_BG, 4)}
                  className="roomshift-address-col-filter"
                >
                  <input
                    className="cuolms_search roomshift-filter-address"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'address')}
                    placeholder="Address"
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyCity(RS_HEAD_BG, 4)}>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'city')}
                    placeholder="City"
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyProof(RS_HEAD_BG, 4)}>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'proof')}
                    placeholder="Proof"
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyIdNumber(RS_HEAD_BG, 4)}>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'idNumber')}
                    placeholder="ID Number"
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyGuestCount(RS_HEAD_BG, 4)}>
                  <input
                    className="cuolms_search roomshift-filter-guest"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'guest')}
                    placeholder="#"
                    title="Guest count"
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyStay(RS_HEAD_BG, 4)}>
                  <input
                    className="cuolms_search roomshift-filter-stay"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'days')}
                    placeholder="Days"
                  />
                </TableCell>
                <TableCell
                  sx={roomshiftStickyDharam(RS_HEAD_BG, 4)}
                  className="roomshift-dharam-col-filter"
                >
                  <input
                    className="cuolms_search roomshift-filter-dharam-in"
                    type="text"
                    onChange={(e) => {
                      onSearchByOther(e, 'dharmasala');
                    }}
                    placeholder="Dharamshala"
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyRoomNo(RS_HEAD_BG, 4)}>
                  <input
                    className="cuolms_search roomshift-filter-room"
                    type="text"
                    onChange={(e) => {
                      onSearchByOther(e, 'RoomNo');
                    }}
                    placeholder="Room"
                  />
                </TableCell>
                <TableCell
                  sx={{ ...roomshiftStickyRent(RS_HEAD_BG, 4), textAlign: 'left' }}
                >
                  <input
                    className="cuolms_search roomshift-filter-rent"
                    type="text"
                    onChange={(e) => {
                      onSearchByOther(e, 'roomAmount');
                    }}
                    placeholder="Rent"
                  />
                </TableCell>

                <TableCell
                  sx={{ ...roomshiftStickyAdvance(RS_HEAD_BG, 4), textAlign: 'left' }}
                >
                  <input
                    className="cuolms_search roomshift-filter-advance"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'advance')}
                    placeholder="Advance"
                  />
                </TableCell>

                <TableCell
                  sx={{ ...roomshiftStickyRemaining(RS_HEAD_BG, 4), textAlign: 'left' }}
                >
                  <input
                    className="cuolms_search roomshift-filter-remaining"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'remaining')}
                    placeholder="Remaining"
                  />
                </TableCell>
                <TableCell
                  sx={{ ...roomshiftStickyPayMode(RS_HEAD_BG, 4), textAlign: 'left' }}
                >
                  <input
                    className="cuolms_search roomshift-filter-pay"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'pay')}
                    placeholder="Pay"
                  />
                </TableCell>

                <TableCell
                  sx={{ ...roomshiftStickyAddAt(RS_HEAD_BG, 4), textAlign: 'left' }}
                >
                  <input
                    className="cuolms_search roomshift-filter-addat"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'addAt')}
                    placeholder="Add At"
                  />
                </TableCell>
                <TableCell sx={roomshiftStickyAction(RS_HEAD_BG, 4)}>
                  <button
                    className="chaneRoom roomshift-filter-reset"
                    onClick={() => getall_donation()}
                  >
                    Reset
                  </button>
                </TableCell>
              </TableRow>
              {isData ? (
                <>
                  {(rowsPerPage > 0
                    ? isData
                      ?.reverse()
                      ?.slice(
                        page * rowsPerPage,
                        page * rowsPerPage + rowsPerPage,
                      )
                    : isData?.reverse()
                  ).map((row, index) => {
                    const rowBg =
                      row?.date && Moment(row.date).isAfter(Moment(), 'day')
                        ? '#fff9c4'
                        : shouldHighlightRow(row?.coutDate, row?.coutTime)
                          ? '#ffcdd2'
                          : '#ffffff';
                    return (
                    <TableRow
                      key={row.id}
                      sx={{
                        '&:last-child td, &:last-child th': { border: 0 },
                        backgroundColor: rowBg,
                      }}
                    >
                      <TableCell sx={roomshiftStickySno(rowBg, 2)}>
                        {index + 1}
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyCheckIn(rowBg, 2)}
                        className="roomshift-check-datetime"
                      >
                        {formatCheckDt(row?.date)}
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyCheckOut(rowBg, 2)}
                        className="roomshift-check-datetime"
                      >
                        {formatCheckDt(row?.coutDate)}
                      </TableCell>
                      <TableCell sx={roomshiftStickyBid(rowBg, 2)}>
                        {row?.booking_id}
                      </TableCell>
                      <TableCell sx={roomshiftStickyMobile(rowBg, 2)} className="roomshift-dt">
                        {row?.contactNo}
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyCustomer(rowBg, 2)}
                        className="roomshift-customer-col"
                      >
                        <Tooltip title={row?.name || ''} arrow>
                          <span className="roomshift-customer-text">{row?.name}</span>
                        </Tooltip>
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyAddress(rowBg, 2)}
                        className="roomshift-address-col"
                      >
                        <Tooltip title={row?.address || ''} arrow>
                          <span className="roomshift-address-text">{row?.address}</span>
                        </Tooltip>
                      </TableCell>
                      <TableCell sx={roomshiftStickyCity(rowBg, 2)}>
                        {row?.city}
                      </TableCell>
                      <TableCell sx={roomshiftStickyProof(rowBg, 2)}>
                        {row?.proof}
                      </TableCell>
                      <TableCell sx={roomshiftStickyIdNumber(rowBg, 2)}>
                        {row?.idNumber}
                      </TableCell>
                      <TableCell sx={roomshiftStickyGuestCount(rowBg, 2)} className="roomshift-dt">
                        {Number(row?.female) +
                          Number(row?.child) +
                          Number(row?.male)}
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyStay(rowBg, 2)}
                        className="roomshift-dt roomshift-stay-cell"
                      >
                        {row?.date && row?.coutDate
                          ? `${Math.ceil(
                              Math.max(0, (new Date(row?.coutDate) - new Date(row?.date)) / (1000 * 60 * 60) - 2) / 24
                            ) || 1}d`
                          : '—'}
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyDharam(rowBg, 2)}
                        className="roomshift-dharam-col"
                      >
                        <Tooltip title={row?.dharmasalaData?.name || ''} arrow>
                          <span className="roomshift-dharam-text">
                            {row?.dharmasalaData?.name}
                          </span>
                        </Tooltip>
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyRoomNo(rowBg, 2)}
                        className="roomshift-room-cell"
                      >
                        {row?.roomNumbers?.length
                          ? row.roomNumbers.join(', ')
                          : '—'}
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyRent(rowBg, 2)}
                        className="roomshift-rent-cell"
                      >
                        {Number(row?.rentAmountSum ?? 0).toFixed(2)}
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyAdvance(rowBg, 2)}
                        className="roomshift-amt-cell"
                      >
                        {Number(row?.advanceAmountSum ?? 0).toFixed(2)}
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyRemaining(rowBg, 2)}
                        className="roomshift-amt-cell"
                      >
                        {(
                          Number(row?.rentAmountSum ?? 0) -
                          Number(row?.advanceAmountSum ?? 0)
                        ).toFixed(2)}
                      </TableCell>
                      {/* <TableCell>
                        {Number(row?.roomAmount) + Number(row?.advanceAmount)}
                      </TableCell> */}
                      <TableCell
                        sx={roomshiftStickyPayMode(rowBg, 2)}
                        className="roomshift-paymode-cell"
                      >
                        {row?.paymentMode === 2 ? 'Cash' : 'Online'}
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyAddAt(rowBg, 2)}
                        className="roomshift-dt roomshift-addat-cell"
                      >
                        {row?.createdAt
                          ? Moment(row?.createdAt).format('DD-MM-YY')
                          : '—'}
                      </TableCell>
                      <TableCell
                        sx={roomshiftStickyAction(rowBg, 2)}
                        className="roomshift-actions roomshift-action-cell"
                      >
                        {optionss === 'History' ? (
                          <>
                            <Tooltip title="Print">
                              <img
                                onClick={() => downloadrecept(row)}
                                src={Print}
                                alt="print"
                                style={{ width: '25px', marginRight: '0.3rem' }}
                              />
                            </Tooltip>
                          </>
                        ) : (
                          <>
                            <Tooltip title="Print">
                              <img
                                onClick={() => downloadrecept(row)}
                                src={Print}
                                alt="print"
                                style={{ width: '25px', marginRight: '0.3rem' }}
                              />
                            </Tooltip>

                            {userrole === 1 && (
                              <>
                                <Tooltip title="Force Checkout">
                                  <img
                                    onClick={() =>
                                      navigation(
                                        '/admin-panel/Room/OnlineForce',
                                        {
                                          state: {
                                            data: row,
                                          },
                                        },
                                      )
                                    }
                                    src={fordd}
                                    alt="print"
                                    style={{
                                      width: '25px',
                                      // marginRight: '0.3rem',
                                    }}
                                  />
                                </Tooltip>
                              </>
                            )}

                            <Tooltip title="Checkout">
                              <img
                                onClick={() =>
                                  navigation(
                                    '/admin-panel/Room/OnlinecheckinReceipt',
                                    {
                                      state: {
                                        data: row,
                                      },
                                    },
                                  )
                                }
                                src={Checkout21}
                                alt="print"
                                style={{ width: '25px', marginRight: '0.3rem' }}
                              />
                            </Tooltip>
                            <Tooltip title="Edit Room">
                              <EditIcon sx={{ width: '30px' }} onClick={() => handleOepn8(row)} />
                            </Tooltip>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                    );
                  })}
                </>
              ) : (
                <></>
              )}
              <TableRow className="roomshift-totals-row">
                <TableCell sx={roomshiftStickySno('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyCheckIn('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyCheckOut('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyBid('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyMobile('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyCustomer('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyAddress('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyCity('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyProof('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyIdNumber('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyGuestCount('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyStay('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyDharam('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyRoomNo('#f5f5f5', 2)} />
                <TableCell
                  sx={roomshiftStickyRent('#f5f5f5', 2)}
                  className="roomshift-totals-amt"
                >
                  <span className="roomshift-totals-amt-wrap">
                    <span className="roomshift-totals-amt-label">
                      Total Rent
                    </span>
                    <span className="roomshift-totals-amt-value">
                      {roomshiftTotalsRent}
                    </span>
                  </span>
                </TableCell>

                <TableCell
                  sx={roomshiftStickyAdvance('#f5f5f5', 2)}
                  className="roomshift-totals-amt"
                >
                  <span className="roomshift-totals-amt-wrap">
                    <span className="roomshift-totals-amt-label">Advance</span>
                    <span className="roomshift-totals-amt-value">
                      {roomshiftTotalsAdvance}
                    </span>
                  </span>
                </TableCell>

                <TableCell
                  sx={roomshiftStickyRemaining('#f5f5f5', 2)}
                  className="roomshift-totals-amt"
                >
                  <span className="roomshift-totals-amt-wrap">
                    <span className="roomshift-totals-amt-label">
                      Remaining
                    </span>
                    <span className="roomshift-totals-amt-value">
                      {roomshiftTotalsRemaining}
                    </span>
                  </span>
                </TableCell>
                <TableCell sx={roomshiftStickyPayMode('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyAddAt('#f5f5f5', 2)} />
                <TableCell sx={roomshiftStickyAction('#f5f5f5', 2)} />
              </TableRow>
            </TableBody>
            <TableFooter>
              <TableRow>
                <TablePagination
                  colSpan={20}
                  count={isData && isData.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  rowsPerPageOptions={[50, 100, 250]}
                  labelRowsPerPage={<span>Rows:</span>}
                  labelDisplayedRows={({ page }) => {
                    return `Page: ${page}`;
                  }}
                  backIconButtonProps={{
                    color: 'secondary',
                  }}
                  nextIconButtonProps={{ color: 'secondary' }}
                  SelectProps={{
                    inputProps: {
                      'aria-label': 'page number',
                    },
                  }}
                />
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>
      </div>
      {loader && <LoadingSpinner1 />}
    </>
  );
};

export default RoomShift;
