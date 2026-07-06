import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { serverInstance } from '../../../../API/ServerInstance';
import { useNavigate } from 'react-router-dom';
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
import Moment from 'moment-js';
import moment from 'moment';
import ExportPdf from '../../../../assets/ExportPdf.png';
import ExportExcel from '../../../../assets/ExportExcel.png';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import EditIcon from '@mui/icons-material/Edit';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Printcheckin from '../CheckIn/Printcheckin';
import LoadingSpinner1 from '../../../../components/Loading/LoadingSpinner1';
import Print from '../../../../assets/Print.png';
import Edit from '../../../../assets/Edit.png';
import Checkout21 from '../../../../assets/Checkout21.png';
import fordd from '../../../../assets/for.jpeg';
import RoomBookingTap from './RoomBookingReportsTab';
import ShowEditRoom from '../RoomShift/ShowEditRooms';
import TableContainer from '@mui/material/TableContainer';
import './CheckinReports.css';
import {
  formatTime24h,
  formatTimeString24h,
} from '../../../../utils/formatTime24h';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '80%',
  bgcolor: 'background.paper',
  p: 2,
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

const OnlinecheckHistotry = ({ setopendashboard }) => {
  const navigation = useNavigate();
  const [Dharamshala, setDharamshala] = useState('');
  const [emplist, setemplist] = useState('');
  const [loader, setloader] = useState(false);
  const [isData, setisData] = React.useState('');
  const [isDataDummy, setisDataDummy] = React.useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [datefrom, setdatefrom] = useState('');
  const [dateto, setdateto] = useState('');
  const [userrole, setuserrole] = useState('');
  const [open, setOpen] = useState(true);
  const [optionss, setoptionss] = useState('Currently Stay');
  const handleClose = () => setOpen(false);
  const handleOepn = () => setOpen(true);
  const [open1, setOpen1] = React.useState(false);
  const handleClose1 = () => setOpen1(false);
  const handleOepn1 = () => {
    setOpen1(true);
  };
  const [row, setrow] = useState('');
  const [open2, setOpen2] = React.useState(false);
  const handleClose2 = () => setOpen1(false);
  const handleOepn2 = (row) => {
    setrow(row);
    setOpen2(true);
  };
  const [open8, setOpen8] = React.useState(false);
  const [changedata8, setchangedata8] = useState('');
  const handleClose8 = () => setOpen8(false);
  const handleOepn8 = async (data) => {
    setOpen8(true);
    setchangedata8(data);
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
  const getall_donation = () => {
    setloader(true);
    setcheckindate('');
    if (optionss === 'Currently Stay') {
      serverInstance('room/onlineCheckinHistory', 'get').then((res) => {
        console.log('data is checnion onlinre', res?.data);
        if (res?.data) {
          setloader(false);
          setisData(res?.data);
          setisDataDummy(res?.data);
        }
      });
    }
    if (optionss === 'History') {
      serverInstance('room/onlineCheckinHistory', 'post').then((res) => {
        console.log(res);
        if (res.data) {
          setloader(false);
          let filterData = res.data.filter((item) => item.modeOfBooking === 1);
          setisData(filterData);

          setisDataDummy(filterData);
        }
      });
    }
  };
  const ExportPdfmanul = (isData, fileName) => {
    const doc = new jsPDF();

    const tableColumn = [
      'booking_id',
      'contactNo',
      'name',
      'checkindate',
      'checkintime',
      'coutDate',
      'coutTime',
      'roomAmount',
      'advanceAmount',
      'RoomNo',
    ];

    const tableRows = [];

    isData.forEach((item) => {
      const ticketData = [
        item?.booking_id,
        item?.contactNo,
        item?.name,
        Moment(item?.date).format('DD-MM-YYYY'),
        formatTimeString24h(item?.time, true),
        Moment(item?.coutDate).format('DD-MM-YYYY'),
        formatTimeString24h(item?.coutTime, true),
        item?.roomAmount,
        Number(item?.advanceAmount) + Number(item?.roomAmount),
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
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const ExportToExcel = () => {
    const fileName = 'CheckinGuest';
    const exportType = 'xls';
    var data = [];

    isData.map((item, index) => {
      data.push({
        Checkin: Moment(item?.date).format('DD-MM-YYYY'),
        CheckinTime: formatTimeString24h(item?.time, true),
        CheckOut: Moment(item?.coutDate).format('DD-MM-YYYY'),
        CheckOutTime: formatTimeString24h(item?.coutTime, true),
        Booking_Id: item?.booking_id,
        Mobile: item?.contactNo,
        Customer: item?.name,
        Staydays: Math.floor(
          (new Date(item?.coutDate).getTime() -
            new Date(item?.date).getTime()) /
            (1000 * 3600 * 24),
        ),
        TotalGuest:
          Number(item?.female) + Number(item?.child) + Number(item?.male),
        Address: item?.address,

        Dharamshala: item?.dharmasalaData?.name,
        RoomNo: item?.roomNumbers?.map((item) => item),
        Rent: item?.rroomAmountSum,
        Advance: item?.advanceAmountSum,
        Employee: item?.bookedByName,
        PayMode: item?.paymentMode === 2 ? 'Cash' : 'Online',
      });
    });
    exportFromJSON({ data, fileName, exportType });
  };
  const [cancelid, setcancelid] = useState('');
  const [open3, setOpen3] = React.useState(false);

  const handleClickOpen3 = (data) => {
    navigation('/admin-panel/ACancel', {
      state: {
        data: data,
      },
    });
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

  const getalldharamshala = () => {
    serverInstance('room/get-dharmasalas', 'get').then((res) => {
      if (res.data) {
        setDharamshala(res.data);
      }
    });
  };

  const getallemp_list = () => {
    serverInstance('admin/add-employee', 'get').then((res) => {
      if (res.status) {
        setemplist(res.data);
      } else {
        Swal('Error', 'somthing went  wrong', 'error');
      }
    });
  };
  useEffect(() => {
    getallemp_list();
    getalldharamshala();
    getall_donation();
    setopendashboard(true);
    setuserrole(Number(sessionStorage.getItem('userrole')));
  }, [open, open1, open3, open4, open8, optionss]);

  const downloadrecept = (row) => {
    navigation('/admin-panel/Room/OnlinePrintReceipt', {
      state: {
        data: row,
      },
    });
  };
  const filterdata = async (e) => {
    setloader(true);
    e.preventDefault();
    try {
      serverInstance(
        `room/onlineCheckinHistory?fromDate=${datefrom}&toDate=${dateto}`,
        'get',
      ).then((res) => {
        if (res?.data) {
          setisData(res?.data);
          setisDataDummy(res?.data);
          setloader(false);
        }
      });
    } catch (error) {
      setloader(false);
    }
  };
  const [bookid, setbookid] = useState('');
  const [mobileno, setmobileno] = useState('');
  const [customername, setcustomername] = useState('');
  const [checkindate, setcheckindate] = useState('');
  const [dharamshalanamee, setdharamshalanamee] = useState('');
  const [roomNo, setroomNo] = useState('');
  const [rate, setrate] = useState('');
  const [advanceRate, setadvanceRate] = useState('');
  const [address, setaddress] = useState('');
  const [checkoutBy, setcheckoutBy] = useState('');
  const [proofSearch, setProofSearch] = useState('');
  const [idNumberSearch, setIdNumberSearch] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [guestSearch, setGuestSearch] = useState('');
  const [stayDaysSearch, setStayDaysSearch] = useState('');
  const [remainingAmtSearch, setRemainingAmtSearch] = useState('');
  const [payModeSearch, setPayModeSearch] = useState('');
  const [transactionSearch, setTransactionSearch] = useState('');
  const [addAtSearch, setAddAtSearch] = useState('');
  const onSearchByOther = (e, type) => {
    if (type === 'roomAmount') {
      setrate(e.target.value);
    }
    if (type === 'advanceAmount') {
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
      setCitySearch(e.target.value.toLowerCase());
    }
    if (type === 'RoomNo') {
      setroomNo(e.target.value);
    }
    if (type === 'dharmasala') {
      setdharamshalanamee(e.target.value.toLowerCase());
    }
    if (type === 'bookedByName') {
      setcheckoutBy(e.target.value);
    }
    if (type === 'proof') {
      setProofSearch(e.target.value.toLowerCase());
    }
    if (type === 'idNumber') {
      setIdNumberSearch(e.target.value.toLowerCase());
    }
    if (type === 'guest') {
      setGuestSearch(e.target.value);
    }
    if (type === 'stayDays') {
      setStayDaysSearch(e.target.value);
    }
    if (type === 'remainingAmt') {
      setRemainingAmtSearch(e.target.value);
    }
    if (type === 'payMode') {
      setPayModeSearch(e.target.value.toLowerCase());
    }
    if (type === 'transaction') {
      setTransactionSearch(e.target.value.toLowerCase());
    }
    if (type === 'addAt') {
      setAddAtSearch(e.target.value);
    }
  };
  // dharmasalaData?.name roomAmountSum advanceAmountSum
  useEffect(() => {
    var filtered = isDataDummy?.filter(
      (dt) =>
        dt?.booking_id?.toLowerCase().indexOf(bookid) > -1 &&
        // Moment(dt?.date).format('YYYY-MM-DD').indexOf(checkindate) > -1 &&
        // Moment(dt?.coutDate).format('YYYY-MM-DD').indexOf(checkindate) > -1 &&
        dt?.name?.toLowerCase().indexOf(customername) > -1 &&
        dt?.bookedByName?.indexOf(checkoutBy) > -1 &&
        dt?.address?.toLowerCase().indexOf(address) > -1 &&
        String(dt?.city ?? '')
          .toLowerCase()
          .indexOf(citySearch) > -1 &&
        dt?.dharmasalaData?.name?.toLowerCase().indexOf(dharamshalanamee) >
          -1 &&
        dt?.contactNo?.toLowerCase().indexOf(mobileno) > -1 &&
        String(dt?.proof ?? '')
          .toLowerCase()
          .indexOf(proofSearch) > -1 &&
        String(dt?.idNumber ?? '')
          .toLowerCase()
          .indexOf(idNumberSearch) > -1 &&
        String(dt?.transactionId ?? '')
          .toLowerCase()
          .indexOf(transactionSearch) > -1 &&
        String(dt?.paymentMode === 2 ? 'cash' : 'online')
          .indexOf(payModeSearch) > -1,
    );
    if (checkindate) {
      filtered = filtered?.map((item) => {
        if (Moment(item?.date).format('YYYY-MM-DD') == checkindate) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }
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
        if (item.roomAmountSum == Number(rate)) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }
    //row?.dharmasala?.name
    if (advanceRate) {
      filtered = filtered?.map((item) => {
        if (item.advanceAmountSum == Number(advanceRate)) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }
    if (guestSearch) {
      filtered = filtered?.map((item) => {
        const totalGuest =
          Number(item?.female) +
          Number(item?.child) +
          Number(item?.male);
        if (totalGuest == Number(guestSearch)) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }
    if (stayDaysSearch) {
      filtered = filtered?.map((item) => {
        const stayN =
          item?.date && item?.coutDate
            ? Math.ceil(
                Math.max(
                  0,
                  (new Date(item?.coutDate) - new Date(item?.date)) /
                    (1000 * 60 * 60) -
                    2,
                ) / 24,
              ) || 1
            : null;
        if (stayN && stayN == Number(stayDaysSearch)) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }
    if (remainingAmtSearch) {
      filtered = filtered?.map((item) => {
        const rent =
          item?.rentAmountSum ?? item?.roomAmountSum ?? 0;
        const advance = Number(item?.advanceAmountSum ?? 0);
        const remaining = rent - advance;
        if (remaining == Number(remainingAmtSearch)) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }
    if (addAtSearch) {
      filtered = filtered?.map((item) => {
        if (
          Moment(item?.createdAt).format('YYYY-MM-DD') == addAtSearch
        ) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }
    setisData(filtered);

    console.log('data is', filtered);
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
    dharamshalanamee,
    checkoutBy,
    proofSearch,
    idNumberSearch,
    guestSearch,
    stayDaysSearch,
    remainingAmtSearch,
    payModeSearch,
    transactionSearch,
    addAtSearch,
  ]);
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

  const shouldHighlightRow = (coutDate, coutTime) => {
    const today = moment().startOf('day');
    const coutDateMoment = moment(coutDate).startOf('day');
    if (!today.isSame(coutDateMoment, 'day')) return false;
    let deadline = moment(coutTime, [
      'HH:mm:ss.SSS',
      'HH:mm:ss',
      'HH:mm',
      'H:mm:ss',
      'H:mm',
    ], true);
    if (!deadline.isValid()) {
      deadline = moment(coutTime);
    }
    if (!deadline.isValid()) return false;
    const coutTimeToday = moment().startOf('day').add({
      hours: deadline.hours(),
      minutes: deadline.minutes(),
      seconds: deadline.seconds(),
      milliseconds: deadline.milliseconds(),
    });
    const timeDiffInHours = coutTimeToday.diff(moment(), 'hours', true);
    return timeDiffInHours <= 2 && timeDiffInHours >= 0;
  };

  /** Match Check-in reports layout: avoids mutating filtered array on every render */
  const ochDisplayRows = Array.isArray(isData)
    ? rowsPerPage > 0
      ? [...isData].reverse().slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
      : [...isData].reverse()
    : [];

  const ochTotalsRentSum =
    isData && Array.isArray(isData)
      ? isData
          .reduce(
            (n, row) =>
              parseFloat(n) + parseFloat(row?.rentAmountSum || row?.roomAmountSum || 0),
            0,
          )
          .toFixed(2)
      : '0.00';

  const ochTotalsAdvanceSum =
    isData && Array.isArray(isData)
      ? isData
          .reduce(
            (n, { advanceAmountSum }) =>
              parseFloat(n) + parseFloat(advanceAmountSum || 0),
            0,
          )
          .toFixed(2)
      : '0.00';

  return (
    <>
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
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <div style={{ width: '100%' }} />
                <IconButton>
                  <CloseIcon onClick={() => handleClose1()} />
                </IconButton>
              </div>
              <Printcheckin isData={isData} setOpen1={handleClose1} row={row} />
              ;
            </div>
          </Box>
        </Fade>
      </Modal>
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

      <RoomBookingTap setopendashboard={setopendashboard} />
      <div
        style={{
          marginLeft: '5rem',
          marginRight: '1rem',
          maxWidth: 'calc(100vw - 5rem - 1rem)',
          boxSizing: 'border-box',
        }}
      >
        <div className="search-header " style={{ paddingLeft: '55%' }}>
          <div className="search-inner-div-reports">
            <form className="search-inner-div-reports" onSubmit={filterdata}>
              <div className="Center_main_dic_filetr">
                <label htmlFor="donation-date">From Date</label>
                <input
                  id="donation-date"
                  style={{ width: '100%' }}
                  type="date"
                  placeholder="From"
                  value={datefrom}
                  name="datefrom"
                  onChange={(e) => {
                    setdatefrom(e.target.value);
                  }}
                />
              </div>
              <div className="Center_main_dic_filetr">
                <label htmlFor="donation-date">To Date</label>
                <input
                  id="donation-date"
                  style={{ width: '100%' }}
                  type="date"
                  placeholder="From"
                  value={dateto}
                  name="dateto"
                  onChange={(e) => {
                    setdateto(e.target.value);
                  }}
                />
              </div>

              <div className="Center_main_dic_filetr">
                <label>&nbsp;</label>
                <button>Search</button>
              </div>
            </form>

            <div className="Center_main_dic_filetr">
              <label>&nbsp;</label>
              <button
                onClick={() => {
                  getall_donation();
                  setdateto('');
                  setdatefrom('');
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>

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
                  onClick={() => ExportPdfmanul(isData, 'CheckinData')}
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
            <Tooltip title="Add Dharamshala">
              <Button
                onClick={() => handleOepn()}
                className="add_btn_main_dhara"
              >
                + Add
              </Button>
            </Tooltip>
            &nbsp;&nbsp;
          </div>
        </div>

        <TableContainer
          className="checkin-reports-table-wrap table-div-maain"
          sx={{ overflow: 'visible' }}
        >
          <Table size="small" aria-label="online check-in history">
            <colgroup>
              {Array.from({ length: 21 }).map((_, i) => (
                <col key={i} style={{ width: `${100 / 21}%` }} />
              ))}
            </colgroup>
            <TableHead style={{ background: '#F1F0F0' }}>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>
                  Checkin
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('date')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Checkout
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('coutDate')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  B_Id
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('booking_id')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Mobile
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('contactNo')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Customer
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('name')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Address
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('address')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  City
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('city')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Proof
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('proof')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  ID Number
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('idNumber')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Guest
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('name')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Stay Days
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('name')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Dharamshala
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('dharmasala?.name')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  RoomNo
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('RoomNo')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Rent
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('roomAmount')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Advance Amt
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('roomAmount')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Remaining Amt
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('roomAmount')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  PayMode
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('paymentMode')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Transaction Number
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('transactionId')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>
                  Add_at
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('createdAt')}
                    className="fa fa-sort"
                  />
                </TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>&nbsp;</TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="date"
                    onChange={(e) => onSearchByOther(e, 'date')}
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="date"
                    onChange={(e) => onSearchByOther(e, 'coutDate')}
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'booking_id')}
                    placeholder="BookingId"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'contactNo')}
                    placeholder="Mobile No"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'name')}
                    placeholder="Name"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'address')}
                    placeholder="Address"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'city')}
                    placeholder="City"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'proof')}
                    placeholder="Proof"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'idNumber')}
                    placeholder="ID Number"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'guest')}
                    placeholder="Guest"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'stayDays')}
                    placeholder="Stay Days"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => {
                      onSearchByOther(e, 'dharmasala');
                    }}
                    placeholder="Dharamshala Name"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => {
                      onSearchByOther(e, 'RoomNo');
                    }}
                    placeholder="Room No"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => {
                      onSearchByOther(e, 'roomAmount');
                    }}
                    placeholder="Rent"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'advanceAmount')}
                    placeholder="Advance Amt"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'remainingAmt')}
                    placeholder="Remaining Amt"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'payMode')}
                    placeholder="PayMode"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'transaction')}
                    placeholder="Transaction No"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="date"
                    onChange={(e) => onSearchByOther(e, 'addAt')}
                  />
                </TableCell>
                <TableCell>
                  <button
                    type="button"
                    className="chaneRoom"
                    onClick={() => getall_donation()}
                  >
                    Reset
                  </button>
                </TableCell>
              </TableRow>
              {Array.isArray(isData) && ochDisplayRows.length > 0
                ? ochDisplayRows.map((row, index) => {
                    const rowBg = shouldHighlightRow(row?.coutDate, row?.coutTime)
                      ? '#ffcdd2'
                      : '#ffffff';
                    const stayN =
                      row?.date && row?.coutDate
                        ? Math.ceil(
                            Math.max(
                              0,
                              (new Date(row?.coutDate) - new Date(row?.date)) /
                                (1000 * 60 * 60) -
                                2,
                            ) / 24,
                          ) || 1
                        : null;
                    return (
                      <TableRow
                        key={row.id ?? `${page}-${index}`}
                        sx={{
                          '&:last-child td, &:last-child th': { border: 0 },
                          backgroundColor: rowBg,
                        }}
                      >
                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                        <TableCell>
                          <div className="checkin-reports-datetime">
                            {row?.date && Moment(row.date).isValid()
                              ? Moment(row.date).format('DD-MM-YY')
                              : '—'}
                            <br />
                            {formatTimeString24h(row?.time, true)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="checkin-reports-datetime">
                            {row?.coutDate &&
                            Moment(row.coutDate).isValid()
                              ? Moment(row.coutDate).format('DD-MM-YY')
                              : '—'}
                            <br />
                            {formatTime24h(row?.coutDate, { withSeconds: true })}
                          </div>
                        </TableCell>
                        <TableCell>{row?.booking_id}</TableCell>
                        <TableCell>{row?.contactNo}</TableCell>
                        <TableCell>{row?.name}</TableCell>
                        <TableCell>{row?.address}</TableCell>
                        <TableCell>{row?.city}</TableCell>
                        <TableCell>{row?.proof}</TableCell>
                        <TableCell>{row?.idNumber}</TableCell>
                        <TableCell>
                          {Number(row?.female) +
                            Number(row?.child) +
                            Number(row?.male)}
                        </TableCell>
                        <TableCell>
                          {stayN != null ? `${stayN}d` : '—'}
                        </TableCell>
                        <TableCell>{row?.dharmasalaData?.name}</TableCell>
                        <TableCell>
                          <div className="checkin-reports-roomnums">
                            <p style={{ fontWeight: 300 }}>
                              {row?.roomNumbers?.map((item, ri) => (
                                <span key={`${item}-${ri}`}>{item},</span>
                              ))}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {(
                            row?.rentAmountSum ??
                            row?.roomAmountSum ??
                            0
                          ).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {Number(row?.advanceAmountSum ?? 0).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {(
                            (row?.rentAmountSum ??
                              row?.roomAmountSum ??
                              0) -
                            Number(row?.advanceAmountSum ?? 0)
                          ).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {row?.paymentMode === 2 ? 'Cash' : 'Online'}
                        </TableCell>
                        <TableCell>{row?.transactionId}</TableCell>
                        <TableCell>
                          {row?.createdAt
                            ? Moment(row?.createdAt).format('DD-MM-YY')
                            : '—'}
                        </TableCell>
                        <TableCell className="checkin-reports-action-cell">
                          <div className="checkin-reports-action-inner">
                            {optionss === 'History' ? (
                              <Tooltip title="Print">
                                <img
                                  onClick={() => downloadrecept(row)}
                                  src={Print}
                                  alt="print"
                                />
                              </Tooltip>
                            ) : (
                              <>
                                <Tooltip title="Print">
                                  <img
                                    onClick={() => downloadrecept(row)}
                                    src={Print}
                                    alt="print"
                                  />
                                </Tooltip>
                                {userrole === 1 && (
                                  <Tooltip title="Force Checkout">
                                    <img
                                      onClick={() =>
                                        navigation(
                                          '/admin-panel/Room/OnlineForce',
                                          {
                                            state: { data: row },
                                          },
                                        )
                                      }
                                      src={fordd}
                                      alt="force checkout"
                                    />
                                  </Tooltip>
                                )}
                                <Tooltip title="Checkout">
                                  <img
                                    onClick={() =>
                                      navigation(
                                        '/admin-panel/Room/OnlinecheckinReceipt',
                                        {
                                          state: { data: row },
                                        },
                                      )
                                    }
                                    src={Checkout21}
                                    alt="checkout"
                                  />
                                </Tooltip>
                                <Tooltip title="Edit Room">
                                  <EditIcon
                                    sx={{
                                      fontSize: 24,
                                      cursor: 'pointer',
                                      display: 'block',
                                    }}
                                    onClick={() => handleOepn8(row)}
                                  />
                                </Tooltip>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                : null}
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                {Array.from({ length: 14 }).map((_, i) => (
                  <TableCell key={`och-tot-ph-${i}`} />
                ))}
                <TableCell style={{ fontWeight: 800 }}>{ochTotalsRentSum}</TableCell>
                <TableCell style={{ fontWeight: 800 }}>
                  {ochTotalsAdvanceSum}
                </TableCell>
                <TableCell style={{ fontWeight: 800 }}>
                  {(
                    parseFloat(ochTotalsRentSum) -
                    parseFloat(ochTotalsAdvanceSum)
                  ).toFixed(2)}
                </TableCell>
                <TableCell />
                <TableCell />
                <TableCell />
                <TableCell />
              </TableRow>
            </TableBody>
            <TableFooter>
              <TableRow>
                <TablePagination
                  colSpan={21}
                  count={Array.isArray(isData) ? isData.length : 0}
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

export default OnlinecheckHistotry;