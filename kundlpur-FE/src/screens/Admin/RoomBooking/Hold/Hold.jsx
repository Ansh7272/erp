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
import Moment from 'moment-js';
import moment from 'moment';
import Print from '../../../../assets/Print.png';
import Edit from '../../../../assets/Edit.png';
import ExportPdf from '../../../../assets/ExportPdf.png';
import ExportExcel from '../../../../assets/ExportExcel.png';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Holdfrom from './Holdfrom';
import Typography from '@mui/material/Typography';
import RoomBookingTap from '../RoomBookingTap';
import { nowLocaleTime24h } from '../../../../utils/formatTime24h';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import LoadingSpinner1 from '../../../../components/Loading/LoadingSpinner1';
import forcheckout from '../../../../assets/Checkout2.png';
import UpdateHoldForm from './UpdateHoldForm';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { format } from 'date-fns';
import PrintHold from './PrintHold';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '98vw', sm: '96vw', md: 'min(1440px, 94vw)' },
  maxHeight: '92vh',
  overflow: 'auto',
  bgcolor: 'background.paper',
  p: 2,
  boxShadow: 24,
  borderRadius: '5px',
};

/** Merge rows from the same multi-room hold (same API call shares createdAt + metadata). */
function groupHoldRecords(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  const sinceRemainKey = (v) => {
    if (!v) return '';
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? String(v) : d.toISOString().slice(0, 16);
  };

  const bucket = new Map();

  for (const row of rows) {
    const dhId = row.dharmasala?.id ?? row.dharmasala;
    const ts = row.createdAt
      ? new Date(row.createdAt).toISOString().slice(0, 19)
      : '';
    const key = [
      String(row.mobile ?? '').trim(),
      String(row.name ?? '').trim(),
      String(row.holdBy ?? ''),
      String(dhId ?? ''),
      String(row.category ?? ''),
      ts,
      sinceRemainKey(row.since),
      sinceRemainKey(row.remain),
      String(row.sinceTime ?? ''),
      String(row.remainTime ?? ''),
      String(row.approvedBy ?? '').trim(),
      String(row.remarks ?? '').trim(),
      String(row.proof ?? '').trim(),
      String(row.idNumber ?? '').trim(),
    ].join('\u0001');

    if (!bucket.has(key)) bucket.set(key, []);
    bucket.get(key).push(row);
  }

  const merged = [];
  for (const group of bucket.values()) {
    const sorted = [...group].sort(
      (a, b) => Number(a.roomNo) - Number(b.roomNo),
    );
    const base = sorted[0];
    const holdIds = sorted.map((r) => r.id);
    const roomNos = sorted.map((r) => Number(r.roomNo));

    if (sorted.length === 1) {
      merged.push({ ...base, holdIds, roomNos });
    } else {
      merged.push({
        ...base,
        id: holdIds[0],
        roomNo: roomNos.join(', '),
        holdIds,
        roomNos,
      });
    }
  }

  return merged.sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime(),
  );
}

/** MySQL drivers often return lowercase keys (e.g. idnumber); keep UI/sort/filter on camelCase. */
function normalizeHoldProofFields(row) {
  if (!row || typeof row !== 'object') {
    return row;
  }
  return {
    ...row,
    proof: row.proof ?? row.PROOF ?? '',
    idNumber: row.idNumber ?? row.idnumber ?? row.id_number ?? '',
  };
}

const Hold = ({ setopendashboard }) => {
  const navigate = useNavigate();
  const [Dharamshala, setDharamshala] = useState([]);
  const [isData, setisData] = React.useState([]);
  const [isDataDummy, setisDataDummy] = React.useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [userrole, setuserrole] = useState('');
  const [open, setOpen] = React.useState(false);
  const handleClose = () => setOpen(false);
  const handleOepn = () => setOpen(true);
  const [loader, setloader] = useState(false);
  const [open1, setOpen1] = React.useState(false);
  const handleClose1 = () => setOpen1(false);
  const handleOepn1 = () => {
    setOpen1(true);
  };

  console.log('data is', isData);
  const [deleteIds, setdeleteIds] = useState([]);
  const [open3, setOpen3] = React.useState(false);

  const handleClickOpen3 = (row) => {
    setOpen3(true);
    const ids =
      Array.isArray(row?.holdIds) && row.holdIds.length > 0
        ? row.holdIds
        : row?.id != null
          ? [row.id]
          : [];
    setdeleteIds(ids);
  };
  const handleClose5 = () => setOpen3(false);

  const handleClose4 = () => {
    setOpen3(false);
    const ids = Array.isArray(deleteIds) ? deleteIds.filter((x) => x != null) : [];
    if (!ids.length) {
      return;
    }
    setloader(true);
    Promise.all(
      ids.map((id) => serverInstance('room/update-holdin', 'PUT', { id })),
    )
      .then((responses) => {
        const failed = responses.filter((res) => {
          const releaseResult =
            res?.data?.status !== undefined ? res.data : res?.data?.data;
          return releaseResult?.status !== true;
        });
        if (failed.length === 0) {
          Swal.fire('Great!', 'Hold(s) released successfully', 'success');
          setTimeout(() => {
            getall_donation();
          }, 500);
          return;
        }
        if (failed.length < responses.length) {
          Swal.fire(
            'Partial success',
            `Released ${responses.length - failed.length} of ${ids.length} hold(s).`,
            'warning',
          );
          setTimeout(() => getall_donation(), 500);
          return;
        }
        const releaseResult =
          failed[0]?.data?.status !== undefined
            ? failed[0].data
            : failed[0]?.data?.data;
        Swal.fire(
          'Error!',
          releaseResult?.message || 'Unable to release hold',
          'error',
        );
      })
      .catch((error) => {
        console.error('Error releasing hold room:', error);
        Swal.fire('Error!', 'Unable to release room(s)', 'error');
      })
      .finally(() => {
        setloader(false);
      });
  };

  const [updatedata, setupdatedata] = useState('');
  const [open2, setOpen2] = React.useState(false);

  const handleClickOpen2 = (data) => {
    setOpen2(true);
    setupdatedata(data);
  };
  const handleClose2 = () => setOpen2(false);

  const safeIncludes = (value, query) => {
    if (!query) {
      return true;
    }

    if (Array.isArray(value)) {
      return value.some((item) => safeIncludes(item, query));
    }

    return String(value ?? '').toLowerCase().includes(String(query).toLowerCase());
  };

  const getall_donation = () => {
    setloader(true);
    serverInstance('room/hold', 'get')
      .then((res) => {
        const rawHold = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.data)
            ? res.data.data
            : [];
        const holdData = rawHold.map(normalizeHoldProofFields);
        const grouped = groupHoldRecords(holdData);
        setisData(grouped);
        setisDataDummy(grouped);
      })
      .catch((error) => {
        console.error('Error fetching hold rooms:', error);
        setisData([]);
        setisDataDummy([]);
        Swal.fire('Error!', 'Unable to load hold room data', 'error');
      })
      .finally(() => {
        setloader(false);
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
  const currTime = nowLocaleTime24h();
  const ExportToExcel = () => {
    const fileName = 'CheckinGuest';
    const exportType = 'xls';
    var data = [];

    isData.map((item, index) => {
      data.push({
        Mobile: item?.mobile,
        Holdername: item?.name,
        Address: item?.address,
        IdProof: item?.proof,
        IDNumber: item?.idNumber,
        RoomNo: item?.roomNo,
        Since: Moment(item?.since).format('DD-MM-YYYY'),
        Remain: Moment(item?.remain).format('DD-MM-YYYY'),
        approvedBy: item?.approvedBy,
        remarks: item?.remarks,
      });
    });
    exportFromJSON({ data, fileName, exportType });
  };
  const ExportPdfmanul = (isData, fileName) => {
    const doc = new jsPDF();

    const tableColumn = [
      'Mobile',
      'Name',
      'Address',
      'Proof',
      'ID Number',
      'RoomNo',
      'Since',
      'Remain',
      'ApprovedBy',
      'Remarks',
    ];

    const tableRows = [];

    isData.forEach((item) => {
      const ticketData = [
        item?.mobile,
        item?.name,
        item?.address,
        item?.proof,
        item?.idNumber,
        item?.roomNo,
        Moment(item?.since).format('DD-MM-YYYY'),
        Moment(item?.remain).format('DD-MM-YYYY'),
        item?.approvedBy,
        item?.remarks,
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

  const getalldharamshala = () => {
    serverInstance('room/get-dharmasalas', 'get').then((res) => {
      if (res.data) {
        setDharamshala(res.data);
      }
    });
  };
  useEffect(() => {
    getalldharamshala();
    getall_donation();
    setopendashboard(true);
    setuserrole(Number(sessionStorage.getItem('userrole')));
  }, [open, open1, open2]);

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

  const [mobileno, setmobileno] = useState('');
  const [customername, setcustomername] = useState('');
  const [address, setaddress] = useState('');
  const [checkindate, setcheckindate] = useState('');
  const [checkoutdate, setcheckoutdate] = useState('');
  const [roomNo, setroomNo] = useState('');
  const [holdsince, setholdsince] = useState('');
  const [holdremain, setholdremain] = useState('');
  const [holdby, setholdby] = useState('');
  const [remark, setremark] = useState('');
  const [dharamshalaname, setdharamshalaname] = useState('');
  const [categoryname, setcategoryname] = useState('');
  const [proofSearch, setproofSearch] = useState('');
  const [idNumberSearch, setidNumberSearch] = useState('');
  const onSearchByOther = (e, type) => {
    if (type === 'mobile') {
      setmobileno(e.target.value.toLowerCase());
    }
    if (type === 'name') {
      setcustomername(e.target.value.toLowerCase());
    }
    if (type === 'address') {
      setaddress(e.target.value.toLowerCase());
    }
    if (type === 'roomNo') {
      setroomNo(e.target.value);
    }
    if (type === 'since') {
      setcheckindate(e.target.value.toLowerCase());
    }
    if (type === 'remain') {
      setcheckoutdate(e.target.value.toLowerCase());
    }
    if (type === 'approvedBy') {
      setholdby(e.target.value.toLowerCase());
    }
    if (type === 'remarks') {
      setremark(e.target.value.toLowerCase());
    }

    if (type === 'dharamshala') {
      setdharamshalaname(e.target.value.toLowerCase());
    }

    if (type === 'category') {
      setcategoryname(e.target.value);
    }
    if (type === 'proof') {
      setproofSearch(e.target.value.toLowerCase());
    }
    if (type === 'idNumber') {
      setidNumberSearch(e.target.value.toLowerCase());
    }
  };

  useEffect(() => {
    var filtered = isDataDummy?.filter(
      (dt) =>
        Moment(dt?.since).format('YYYY-MM-DD').indexOf(checkindate) > -1 &&
        Moment(dt?.remain).format('YYYY-MM-DD').indexOf(checkoutdate) > -1 &&
        safeIncludes(dt?.name, customername) &&
        safeIncludes(dt?.address, address) &&
        safeIncludes(dt?.proof, proofSearch) &&
        safeIncludes(dt?.idNumber, idNumberSearch) &&
        safeIncludes(dt?.dharmasala?.name, dharamshalaname) &&
        safeIncludes(dt?.mobile, mobileno),
    );

    if (categoryname) {
      filtered = filtered?.map((item) => {
        if (safeIncludes(item?.categoryName, categoryname)) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }
    if (remark) {
      filtered = filtered?.map((item) => {
        if (safeIncludes(item?.remarks, remark)) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }
    if (holdby) {
      filtered = filtered?.map((item) => {
        if (safeIncludes(item?.approvedBy, holdby) || safeIncludes(item?.holdByName, holdby)) {
          return item;
        } else {
          return;
        }
      });
      filtered = filtered?.filter((x) => x !== undefined);
    }
    if (roomNo) {
      const q = Number(roomNo);
      filtered = filtered?.filter((item) => {
        if (Array.isArray(item.roomNos) && item.roomNos.length > 0) {
          return item.roomNos.some((n) => Number(n) === q);
        }
        return Number(item.roomNo) === q;
      });
    }
    // if (mobileno) {
    //   filtered = filtered?.map((item) => {
    //     if (item.mobile == mobileno) {
    //       return item;
    //     } else {
    //       return;
    //     }
    //   });
    //   filtered = filtered?.filter((x) => x !== undefined);
    // }
    setisData(filtered);
  }, [
    mobileno,
    checkindate,
    checkoutdate,
    customername,
    address,
    roomNo,
    isDataDummy,
    holdby,
    holdremain,
    holdsince,
    remark,
    dharamshalaname,
    categoryname,
    proofSearch,
    idNumberSearch,
  ]);
  
  return (
    <>
      <Dialog
        open={open3}
        onClose={handleClose5}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{'Release'}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            {deleteIds.length > 1
              ? `Release all ${deleteIds.length} rooms from this hold?`
              : 'Are you sure you want to release this room hold?'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose5}>Disagree</Button>
          <Button onClick={handleClose4} autoFocus>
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
                    Hold Room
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
              <Holdfrom setOpen={setOpen} />
            </div>
          </Box>
        </Fade>
      </Modal>
      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        open={open2}
        onClose={handleClose}
        closeAfterTransition
      >
        <Fade in={open2}>
          <Box sx={style}>
            <div>
              <div className="add-div-close-div">
                <div>
                  <h2 style={{ marginBottom: '0.5rem', marginLeft: '1rem' }}>
                    Update Hold Room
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
                  <CloseIcon onClick={() => handleClose2()} />
                </IconButton>
              </div>
              <UpdateHoldForm setOpen={setOpen2} data={updatedata} />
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
              <PrintHold setOpen1={setOpen1} isData={isData} />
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
                  onClick={() => ExportPdfmanul(isData, 'HoldRoomData')}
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
            <Tooltip title="Hold Room">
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

        <div className="table-div-maain">
          <Table
            sx={{ minWidth: 650, width: '100%' }}
            aria-label="simple table"
          >
            <TableHead style={{ background: '#F1F0F0' }}>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>
                  Hold Since
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('since')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Hold Remain
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('remain')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Mobile No
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('mobile')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  holder Name
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('name')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Address
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('address')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Proof
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('proof')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  ID Number
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('idNumber')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Dharamshala
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('tbl_dharmasala')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Category
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('Category')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Room No
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('roomNo')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Hold By
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('approvedBy')}
                    class={`fa fa-sort`}
                  />
                </TableCell>
                <TableCell>
                  Remarks
                  <i
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => sortData('remarks')}
                    class={`fa fa-sort`}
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
                    onChange={(e) => onSearchByOther(e, 'since')}
                    placeholder="Search since"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="date"
                    onChange={(e) => onSearchByOther(e, 'remain')}
                    placeholder="Search remain"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'mobile')}
                    placeholder="Search mobile"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'name')}
                    placeholder="Search name"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'address')}
                    placeholder="Search address"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'proof')}
                    placeholder="Search proof"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'idNumber')}
                    placeholder="Search ID number"
                  />
                </TableCell>
                <TableCell>
                  <select
                    name="cars"
                    id="cars"
                    className="cuolms_search"
                    onChange={(e) => onSearchByOther(e, 'dharamshala')}
                  >
                    <option value="">All Dharamshala</option>
                    {Dharamshala &&
                      Dharamshala.map((item, idx) => {
                        return <option value={item?.name}>{item?.name}</option>;
                      })}
                  </select>
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'category')}
                    placeholder="Category"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'roomNo')}
                    placeholder="Search roomNo"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'approvedBy')}
                    placeholder="Search approvedBy"
                  />
                </TableCell>
                <TableCell>
                  <input
                    className="cuolms_search"
                    type="text"
                    onChange={(e) => onSearchByOther(e, 'remarks')}
                    placeholder="Search remarks"
                  />
                </TableCell>
                <TableCell>
                  <button
                    onClick={() => getall_donation()}
                    className="chaneRoom"
                  >
                    Reset
                  </button>
                </TableCell>
              </TableRow>
              {isData && isData.length > 0 ? (
                <>
                  {(rowsPerPage > 0
                    ? isData.slice(
                        page * rowsPerPage,
                        page * rowsPerPage + rowsPerPage,
                      )
                    : isData
                  ).map((row, index) => (
                    <TableRow
                      key={
                        Array.isArray(row.holdIds) && row.holdIds.length
                          ? row.holdIds.join('-')
                          : row.id
                      }
                      sx={{
                        '&:last-child td, &:last-child th': { border: 0 },
                      }}
                    >
                      <TableCell>
                        {rowsPerPage > 0
                          ? page * rowsPerPage + index + 1
                          : index + 1}
                      </TableCell>
                      <TableCell>
                        {Moment(row?.since).format('DD-MM-YYYY')}/
                        {moment(row?.since).format('HH:mm:ss')}
                      </TableCell>
                      <TableCell>
                        {Moment(row?.remain).format('DD-MM-YYYY')}/
                        {moment(row?.remain).format('HH:mm:ss')}
                      </TableCell>
                      <TableCell>{row?.mobile}</TableCell>
                      <TableCell>{row?.name}</TableCell>
                      <TableCell>{row?.address}</TableCell>
                      <TableCell>{row?.proof}</TableCell>
                      <TableCell>{row?.idNumber}</TableCell>
                      <TableCell>{row?.dharmasala?.name}</TableCell>
                      <TableCell>
                        {Array.isArray(row?.categoryName)
                          ? row.categoryName.join(', ')
                          : row?.categoryName}
                      </TableCell>
                      <TableCell>{row?.roomNo}</TableCell>

                      <TableCell>{row?.holdByName || row?.approvedBy}</TableCell>
                      <TableCell> {row?.remarks}</TableCell>
                      <TableCell>
                        {userrole === 1 ? (
                          <>
                            <img
                              onClick={() =>
                                navigate('/admin-panel/HoldCertificate', {
                                  state: {
                                    data: row,
                                  },
                                })
                              }
                              src={Print}
                              alt="print"
                              style={{ width: '25px', marginRight: '0.3rem' }}
                            />
                            <img
                              onClick={() => handleClickOpen2(row)}
                              src={Edit}
                              alt="print"
                              style={{ width: '25px', marginRight: '0.3rem' }}
                            />
                            <Tooltip title="Room Release">
                              <img
                                onClick={() => handleClickOpen3(row)}
                                src={forcheckout}
                                alt="print"
                                style={{ width: '25px', marginRight: '0.3rem' }}
                              />
                            </Tooltip>
                          </>
                        ) : (
                          <>
                            <img
                              onClick={() =>
                                navigate('/admin-panel/HoldCertificate', {
                                  state: {
                                    data: row,
                                  },
                                })
                              }
                              src={Print}
                              alt="print"
                              style={{ width: '25px', marginRight: '0.3rem' }}
                            />
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </>
              ) : (
                <></>
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TablePagination
                  count={isData.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  rowsPerPageOptions={[5, 10, 25]}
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
        </div>
      </div>
      {loader && <LoadingSpinner1 />}
    </>
  );
};

export default Hold;
