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
import TableContainer from '@mui/material/TableContainer';
import { Box, Button } from '@mui/material';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import CloseIcon from '@mui/icons-material/Close';
import exportFromJSON from 'export-from-json';
import Moment from 'moment-js';
import moment from 'moment';
import { formatTime24h, formatTimeString24h, nowLocaleTime24h } from '../../../../utils/formatTime24h';
import Print from '../../../../assets/Print.png';
import Print1 from '../../../../assets/Print1.png';
import Checkout21 from '../../../../assets/Checkout21.png';
import ExportPdf from '../../../../assets/ExportPdf.png';
import ExportExcel from '../../../../assets/ExportExcel.png';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import { Select, MenuItem } from '@mui/material';
import RoomBookingReportsTab from './RoomBookingReportsTab';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { format } from 'date-fns';
import Printcheckin from '../CheckIn/Printcheckin';
import multiple1 from '../../../../assets/multiple1.png';
import LoadingSpinner1 from '../../../../components/Loading/LoadingSpinner1';
import './CheckinReports.css';

const style = {
  position: 'absolute',
  top: '47%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 'auto',
  bgcolor: 'background.paper',
  p: 2,
  boxShadow: 24,
  borderRadius: '5px',
};

/** Matches HTML date input values (YYYY-MM-DD) against API date strings / Dates. */
const rowMatchesYmdPicker = (rawValue, pickerYmd) => {
  const q = String(pickerYmd ?? '').trim();
  if (!q) return true;
  if (rawValue == null || rawValue === '') return false;
  if (typeof rawValue === 'string' && /^\d{4}-\d{2}-\d{2}/.test(rawValue.trim())) {
    if (rawValue.trim().slice(0, 10) === q) return true;
  }
  const mLoc = moment(rawValue);
  if (mLoc.isValid() && mLoc.format('YYYY-MM-DD') === q) return true;
  const mUtc = moment.utc(rawValue);
  return mUtc.isValid() && mUtc.format('YYYY-MM-DD') === q;
};

const CheckinReports = ({ setopendashboard }) => {
  const navigation = useNavigate();
  const [emplist, setemplist] = useState([]);
  const [loader, setloader] = useState(false);
  const [isData, setisData] = React.useState([]);
  const [isDataDummy, setisDataDummy] = React.useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [userrole, setuserrole] = useState('');
  const [open, setOpen] = React.useState(false);
  const handleClose = () => setOpen(false);
  const handleOepn = () => setOpen(true);
  const [open1, setOpen1] = React.useState(false);
  const handleClose1 = () => setOpen1(false);
  const handleOepn1 = () => {
    setOpen1(true);
  };
  const [open8, setOpen8] = React.useState(false);
  const [changedata8, setchangedata8] = useState('');
  const handleClose8 = () => setOpen8(false);
  const handleOepn8 = (data) => {
    setOpen8(true);
    setchangedata8(data);
  };
  var options = { year: 'numeric', month: 'short', day: '2-digit' };
  var today = new Date();
  const currDate = today
    .toLocaleDateString('en-IN', options)
    .replace(/-/g, ' ');
  const currTime = nowLocaleTime24h();
  const downloadallrecept = (row) => {
    navigation('/admin-panel/room/ReceiptAllcheckout', {
      state: {
        data: row,
        roomdata: isData,
      },
    });
  };
  const getResponseRows = (res) => {
    const rows = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.data?.data)
        ? res.data.data
        : [];

    const filtered = rows.filter((item) => item?.modeOfBooking === 1);

    // Normalize History rows to match checkinReport format (dharmasalaData, roomNumbers, roomAmountSum, advanceAmountSum)
    return filtered.map((item) => ({
      ...item,
      dharmasalaData: item.dharmasalaData ?? { name: item.dharmasalaName ?? '' },
      roomNumbers: item.roomNumbers ?? (item.RoomNo != null ? [item.RoomNo] : []),
      roomAmountSum: item.roomAmountSum ?? Number(item.roomAmount) ?? 0,
      advanceAmountSum: item.advanceAmountSum ?? Math.round(Number(item.advanceAmount) ?? 0),
      checkoutByName: item.checkoutByName ?? '',
    }));
  };

  const getall_donation = () => {
    setloader(true);
    setcheckindate('');
    const today = new Date();
    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
      .toISOString()
      .split('T')[0];
    serverInstance('room/get-room-history-admin', 'post', {
      modeOfBooking: 1,
      fromDate: firstOfMonth,
    })
      .then((res) => {
        const rows = getResponseRows(res);
        setisData(rows);
        setisDataDummy(rows);
      })
      .catch((error) => {
        console.error('Error loading checkin history:', error);
        setisData([]);
        setisDataDummy([]);
        Swal.fire('Error!', 'Unable to load check-in history', 'error');
      })
      .finally(() => {
        setloader(false);
      });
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
        moment(item?.time, 'HH:mm:ss').format('HH:mm:ss'),
        Moment(item?.coutDate).format('DD-MM-YYYY'),
        moment(item?.coutTime, 'HH:mm:ss').format('HH:mm:ss'),
        item?.roomAmount,
        item?.advanceAmount,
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
        CheckinTime: moment(item?.time, 'HH:mm:ss').format('HH:mm:ss'),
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
        CheckoutBy: item?.checkoutByName ?? '',
        PayMode: item?.paymentMode === 2 ? 'Cash' : 'Online',
      });
    });
    exportFromJSON({ data, fileName, exportType });
  };
  const [cancelid, setcancelid] = useState('');
  const [open3, setOpen3] = React.useState(false);

  const handleClickOpen3 = (id) => {
    setOpen3(true);
    setcancelid(id);
  };
  const handleClose5 = () => setOpen3(false);

  const handleClose4 = () => {
    setOpen3(false);

    // serverInstance('/room/force-checkout', 'POST', {
    //   id: deleteId,
    // }).then((res) => {
    //   console.log(res);
    //   // setOpen(false);
    // });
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
    getall_donation();
    setopendashboard(true);
    setuserrole(Number(sessionStorage.getItem('userrole')));
  }, [open, open1, open3, open4, open8]);

  const downloadrecept = (row) => {
    navigation('/admin-panel/CheckinCheckout', {
      state: {
        data: row,
      },
    });
  };

  const downloadcheckout = (row) => {
    navigation('/admin-panel/Room/HistoryCheckout', {
      state: {
        data: row,
      },
    });
  };

  const handleOepn9 = async (row) => {
    navigation('/admin-panel/room/HistoryAllCheckout', {
      state: {
        data: row,
        roomdata: isData,
      },
    });
  };

  const [bookid, setbookid] = useState('');
  const [mobileno, setmobileno] = useState('');
  const [customername, setcustomername] = useState('');
  const [checkindate, setcheckindate] = useState('');
  const [dharamshalanamee, setdharamshalanamee] = useState('');
  const [datefrom, setdatefrom] = useState('');
  const [dateto, setdateto] = useState('');
  const [roomNo, setroomNo] = useState('');
  const [rate, setrate] = useState('');
  const [advanceRate, setadvanceRate] = useState('');
  const [address, setaddress] = useState('');
  const [bookedBySearch, setBookedBySearch] = useState('');
  const [checkoutBySearch, setCheckoutBySearch] = useState('');
  const [checkoutdate, setcheckoutdate] = useState('');
  const [proofSearch, setProofSearch] = useState('');
  const [idNumberSearch, setIdNumberSearch] = useState('');
  const [totalGuestsSearch, setTotalGuestsSearch] = useState('');
  const [stayDaysSearch, setStayDaysSearch] = useState('');
  const [balanceAmountSearch, setBalanceAmountSearch] = useState('');

  const filterdata = async (e) => {
    setloader(true);
    e.preventDefault();
    try {
      const body = { modeOfBooking: 1 };
      if (datefrom) body.fromDate = datefrom;
      if (dateto) body.toDate = dateto;

      serverInstance('room/get-room-history-admin', 'post', body)
        .then((res) => {
          const rows = getResponseRows(res);
          setisData(rows);
          setisDataDummy(rows);
        })
        .catch((error) => {
          console.error('Error filtering checkin report:', error);
          setisData([]);
          setisDataDummy([]);
          Swal.fire('Error!', 'Unable to filter check-in report', 'error');
        })
        .finally(() => {
          setloader(false);
        });
    } catch (error) {
      setloader(false);
    }
  };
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
    if (type === 'proof') {
      setProofSearch(e.target.value.toLowerCase());
    }
    if (type === 'idNumber') {
      setIdNumberSearch(e.target.value.toLowerCase());
    }
    if (type === 'totalGuests') {
      setTotalGuestsSearch(e.target.value.toLowerCase());
    }
    if (type === 'stayDays') {
      setStayDaysSearch(e.target.value.toLowerCase());
    }
    if (type === 'balance') {
      setBalanceAmountSearch(e.target.value.toLowerCase());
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
    if (type === 'RoomNo') {
      setroomNo(e.target.value);
    }
    if (type === 'dharmasalaName') {
      setdharamshalanamee(e.target.value.toLowerCase());
    }
    if (type === 'bookedByName') {
      setBookedBySearch(e.target.value);
    }
    if (type === 'checkoutByName') {
      setCheckoutBySearch(e.target.value);
    }
    if (type == 'coutDate') {
      setcheckoutdate(e.target.value);
    }
  };
  // dharmasalaData?.name roomAmountSum advanceAmountSum
  useEffect(() => {
    const safeIncludes = (value, query) =>
      String(value ?? '')
        .toLowerCase()
        .includes(String(query ?? '').toLowerCase());

    var filtered = isDataDummy?.filter(
      (dt) =>
        safeIncludes(dt?.booking_id, bookid) &&
        rowMatchesYmdPicker(dt?.date, checkindate) &&
        rowMatchesYmdPicker(dt?.coutDate, checkoutdate) &&
        safeIncludes(dt?.name, customername) &&
        safeIncludes(dt?.address, address) &&
        safeIncludes(dt?.bookedByName, bookedBySearch) &&
        safeIncludes(dt?.checkoutByName, checkoutBySearch) &&
        safeIncludes(dt?.dharmasalaData?.name, dharamshalanamee) &&
        safeIncludes(dt?.contactNo, mobileno) &&
        safeIncludes(dt?.proof, proofSearch) &&
        safeIncludes(dt?.idNumber, idNumberSearch) &&
        safeIncludes(String((dt?.male || 0) + (dt?.female || 0) + (dt?.child || 0)), totalGuestsSearch) &&
        safeIncludes(String(Number(dt?.roomAmountSum || 0) - Number(dt?.advanceAmountSum || 0)), balanceAmountSearch),
    );

    if (roomNo) {
      filtered = filtered?.map((item) => {
        if (Array.isArray(item?.roomNumbers) && item.roomNumbers.includes(Number(roomNo))) {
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
    dharamshalanamee,
    bookedBySearch,
    checkoutBySearch,
    checkoutdate,
    proofSearch,
    idNumberSearch,
    totalGuestsSearch,
    stayDaysSearch,
    balanceAmountSearch,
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
              <Printcheckin isData={isData} setOpen1={setOpen1} />;
            </div>
          </Box>
        </Fade>
      </Modal>
      <RoomBookingReportsTab setopendashboard={setopendashboard} />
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
                <label htmlFor="checkinreports-from-date">From Date</label>
                <input
                  id="checkinreports-from-date"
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
                <label htmlFor="checkinreports-to-date">To Date</label>
                <input
                  id="checkinreports-to-date"
                  style={{ width: '100%' }}
                  type="date"
                  placeholder="To"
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
            &nbsp;&nbsp;
          </div>
        </div>

        <TableContainer
          className="checkin-reports-table-wrap table-div-maain"
          sx={{ overflow: 'visible' }}
        >
          <Table size="small" aria-label="check-in reports table">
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
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Checkout
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('coutDate')}
                    class={`fa fa-sort`}
                  />
                </TableCell>

                <TableCell>
                  B_Id
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('booking_id')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Mobile
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('contactNo')}
                    class={`fa fa-sort`}
                  />
                </TableCell>

                <TableCell>
                  Customer
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('name')}
                    class={`fa fa-sort`}
                  />
                </TableCell>

                <TableCell>
                  Address
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('address')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  City
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('city')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Proof
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('proof')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  ID Number
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('idNumber')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Total Guest
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('dharmasala?.name')}
                    class={`fa fa-sort`}
                  />
                  <br />
                  <input
                    className="input-field-reports"
                    type="text"
                    name="totalGuests"
                    value={totalGuestsSearch}
                    onChange={(e) => onSearchByOther(e, 'totalGuests')}
                  />
                </TableCell>
                <TableCell>
                  Stay Days
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('name')}
                    class={`fa fa-sort`}
                  />
                  <br />
                  <input
                    className="input-field-reports"
                    type="text"
                    name="stayDays"
                    value={stayDaysSearch}
                    onChange={(e) => onSearchByOther(e, 'stayDays')}
                  />
                </TableCell>
                <TableCell>
                  Dharamshala
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('dharmasala?.name')}
                    class={`fa fa-sort`}
                  />
                </TableCell>

                <TableCell>
                  RoomNo
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('RoomNo')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Rent
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('roomAmount')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Advance
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('advanceAmountSum')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Balance Amount
                  <br />
                  <input
                    className="input-field-reports"
                    type="text"
                    name="balance"
                    value={balanceAmountSearch}
                    onChange={(e) => onSearchByOther(e, 'balance')}
                  />
                </TableCell>
                <TableCell>
                  checkin By
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('bookedByName')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Checkout By
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('checkoutByName')}
                    class={`fa fa-sort`}
                  />
                </TableCell>

                <TableCell>
                  PayMode
                  <i
                    style={{ marginLeft: '0rem' }}
                    onClick={() => sortData('paymentMode')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            {/* date booking_id contactNo name address dharmasalaName RoomNo roomAmount advanceAmount */}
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
                    placeholder="ID number"
                  />
                </TableCell>

                <TableCell>&nbsp;</TableCell>

                <TableCell>&nbsp;</TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => {
                      onSearchByOther(e, 'dharmasalaName');
                    }}
                    placeholder="Dharamshala"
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
                    onChange={(e) => {
                      onSearchByOther(e, 'advanceAmount');
                    }}
                    placeholder="Advance"
                  />
                </TableCell>
                <TableCell>&nbsp;</TableCell>
                <TableCell>
                  <select
                    name="checkinreports-emp"
                    id="checkinreports-emp"
                    className="cuolms_search"
                    onChange={(e) => {
                      onSearchByOther(e, 'bookedByName');
                    }}
                  >
                    <option value="">All user</option>
                    {emplist &&
                      emplist.map((item, idx) => {
                        return (
                          <option key={idx} value={item.Username}>
                            {item.Username}
                          </option>
                        );
                      })}
                  </select>
                </TableCell>
                <TableCell>
                  <select
                    name="checkinreports-checkout-by"
                    id="checkinreports-checkout-by"
                    className="cuolms_search"
                    onChange={(e) => {
                      onSearchByOther(e, 'checkoutByName');
                    }}
                  >
                    <option value="">All user</option>
                    {emplist &&
                      emplist.map((item, idx) => {
                        return (
                          <option key={idx} value={item.Username}>
                            {item.Username}
                          </option>
                        );
                      })}
                  </select>
                </TableCell>
                <TableCell>&nbsp;</TableCell>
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
              {isData ? (
                <>
                  {(rowsPerPage > 0
                    ? isData.slice(
                        page * rowsPerPage,
                        page * rowsPerPage + rowsPerPage,
                      )
                    : isData
                  ).map((row, index) => (
                    <TableRow
                      key={row.id}
                      sx={{
                        '&:last-child td, &:last-child th': { border: 0 },
                      }}
                    >
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>
                        <div className="checkin-reports-datetime">
                          {Moment(row?.date).format('DD-MM-YY')}
                          <br />
                          {formatTimeString24h(row?.time)}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="checkin-reports-datetime">
                          {Moment(row?.coutDate).format('DD-MM-YY')}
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
                        {Math.floor(
                          (new Date(row?.coutDate).getTime() -
                            new Date(row?.date).getTime()) /
                            (1000 * 3600 * 27),
                        ) != 0
                          ? Math.floor(
                              (new Date(row?.coutDate).getTime() -
                                new Date(row?.date).getTime()) /
                                (1000 * 3600 * 27),
                            ) + 1
                          : 1}
                      </TableCell>
                      <TableCell> {row?.dharmasalaData?.name}</TableCell>
                      <TableCell>
                        <div className="checkin-reports-roomnums">
                          <p style={{ fontWeight: 300 }}>
                            {row?.roomNumbers?.map((item) => (
                              <span key={item}>{item},</span>
                            ))}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell> {row?.roomAmountSum}.00</TableCell>

                      <TableCell>{row?.advanceAmountSum}.00</TableCell>
                      <TableCell>
                        {Number(row?.roomAmountSum) -
                          Number(row?.advanceAmountSum)}
                        .00
                      </TableCell>
                      <TableCell> {row?.bookedByName}</TableCell>
                      <TableCell>
                        {row?.checkoutByName != null && row?.checkoutByName !== ''
                          ? row.checkoutByName
                          : '—'}
                      </TableCell>
                      <TableCell>
                        {row?.paymentMode === 2 ? 'Cash' : 'Online'}
                      </TableCell>
                      <TableCell className="checkin-reports-action-cell">
                        <div className="checkin-reports-action-inner">
                          <img
                            onClick={() => downloadrecept(row)}
                            src={Print}
                            alt="Print"
                          />
                          <img
                            onClick={() => downloadcheckout(row)}
                            src={Checkout21}
                            alt="Checkout"
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </>
              ) : (
                <></>
              )}
              <TableRow>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell>TotalAmount</TableCell>
                <TableCell style={{ fontWeight: 800 }}>
                  {isData &&
                    isData?.reduce(
                      (n, { roomAmountSum }) =>
                        parseFloat(n) + parseFloat(roomAmountSum),
                      0,
                    )}
                  .00
                </TableCell>
                <TableCell style={{ fontWeight: 800 }}>
                  {isData &&
                    isData?.reduce(
                      (n, { advanceAmountSum }) =>
                        parseFloat(n) + parseFloat(advanceAmountSum),
                      0,
                    )}
                  .00
                </TableCell>
                <TableCell style={{ fontWeight: 800 }}>
                  {isData &&
                    isData?.reduce(
                      (n, { advanceAmountSum }) =>
                        parseFloat(n) + parseFloat(advanceAmountSum),
                      0,
                    ) -
                      isData?.reduce(
                        (n, { roomAmountSum }) =>
                          parseFloat(n) + parseFloat(roomAmountSum),
                        0,
                      )}
                  .00
                </TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableBody>
            <TableFooter>
              <TableRow>
                <TablePagination
                  colSpan={21}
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

export default CheckinReports;