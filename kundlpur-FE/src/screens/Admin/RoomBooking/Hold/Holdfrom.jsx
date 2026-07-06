import React, { useState, useEffect } from 'react';
import { serverInstance } from '../../../../API/ServerInstance';
import InputBase from '@mui/material/InputBase';
import InputLabel from '@mui/material/InputLabel';
import { backendApiUrl } from '../../../../config/config';
import CircularProgress from '@material-ui/core/CircularProgress';
import { ReactTransliterate } from 'react-transliterate';
import axios from 'axios';
import Swal from 'sweetalert2';
import Moment from 'moment-js';
import moment from 'moment';
import {
  Box,
  Button,
  ButtonBase,
  FormControlLabel,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Typography,
} from '@mui/material';
import { createTheme, ThemeProvider, styled } from '@mui/material/styles';
import './Holdform.css';
const custominput = {
  width: '280px',
  padding: '10px 0px 10px 10px',
  background: '#fff',
  border: '1px solid #B8B8B8',
  height: '39px',
  borderRadius: '5px',
  fontSize: '15px',
  paddingLeft: '0.5rem',
  color: 'gray',
};
const idproff = [
  { id: 1, doc: 'Voter ID' },
  { id: 2, doc: 'Driving Licence' },
  { id: 3, doc: 'Aadhar Card' },
  { id: 4, doc: 'PAN Card' },
  { id: 5, doc: 'Other' },
];
export const CustomInput = styled(InputBase)(({ theme }) => ({
  width: '280px',
  fontFamily: 'Poppins',
  backgroundColor: '#fff',
  borderRadius: 6,
  '& .MuiInputBase-input': {
    border: '1px solid #B8B8B8',
    borderRadius: 6,
    width: '265',
    fontSize: 15,
    padding: 8,
    paddingLeft: 12,
    transition: theme.transitions.create([
      'border-color',
      'background-color',
      'box-shadow',
    ]),
    '&:focus': {
      // boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
      borderColor: theme.palette.primary.main,
    },
  },
}));
function Holdfrom({ setOpen }) {
  const [lan, setlan] = useState(false);
  const [roomnumber, setroomnumber] = useState('');
  const [roomlist, setroomlist] = useState('');
  const [Dharamshala, setDharamshala] = useState('');
  const [category, setcategory] = useState('');
  const [dharamshalaname, setdharamshalaname] = useState('');
  const [holdername, setholdername] = useState('');
  const [holdermobile, setholdermobile] = useState('');
  const [holderaddress, setholderaddress] = useState('');
  const [idproffname, setidproffname] = useState('');
  const [idproffno, setidproffno] = useState('');
  const [holdsince, setholdsince] = useState('');
  const [holdremain, setholdremain] = useState('');
  const [holdaprodeBy, setholdaprodeBy] = useState('');
  const [remarks, setremarks] = useState('');
  const [categoryname, setcategoryname] = useState('');
  const [showloader, setshowloader] = useState(false);
  const [showloader1, setshowloader1] = useState(false);
  var today = new Date(holdremain);
  const remainDate = Moment(today).format('YYYY/DD/MM');
  const remainTime = moment(today, 'HH:mm').format('HH:mm');

  var today1 = new Date(holdsince);
  const sinceDate = Moment(today1).format('YYYY/DD/MM');
  const sinceTime = moment(today1, 'HH:mm').format('HH:mm');

  const [selectedRooms, setSelectedRooms] = useState([]);

  const handleRoomSelection = (e, roomNo) => {
    if (e.target.checked) {
      // Add room number if checked
      setSelectedRooms((prevSelected) => [...prevSelected, roomNo]);
    } else {
      // Remove room number if unchecked
      setSelectedRooms((prevSelected) =>
        prevSelected.filter((room) => room !== roomNo)
      );
    }
  };

  const handlesubmit = async () => {
    try {
      if (!idproffname || !idproffno) {
        Swal.fire('Error!', 'Please select Id Proof and enter Id Proof Number', 'error');
        return;
      }
      setshowloader(true);
      axios.defaults.headers.post[
        'Authorization'
      ] = `Bearer ${sessionStorage.getItem('token')}`;
  
      const data = {
        name: holdername,
        mobile: holdermobile,
        address: holderaddress,
        since: holdsince,
        sinceTime: sinceTime,
        remainTime: remainTime,
        remain: holdremain,
        dharmasala: dharamshalaname,
        category: categoryname,
        roomNo: selectedRooms, // This is now an array of selected rooms
        approvedBy: holdaprodeBy,
        remarks: remarks,
        proof: idproffname,
        idNumber: idproffno,
      };

      const res = await axios.post(`${backendApiUrl}room/hold`, data);

      console.log("getting response after submitting the form ", res);

      const resultList = Array.isArray(res?.data?.data) ? res.data.data : [];
      const successList = resultList.filter((item) => item?.status === true);
      const failureList = resultList.filter((item) => item?.status === false);

      if (res.status === 200 && successList.length > 0) {
        setOpen(false);
        Swal.fire(
          failureList.length > 0 ? 'Partial Success!' : 'Great!',
          successList.map((item) => item?.message).filter(Boolean).join('\n'),
          failureList.length > 0 ? 'warning' : 'success',
        );
        return;
      }

      Swal.fire(
        'Error!',
        failureList.map((item) => item?.message).filter(Boolean).join('\n') ||
          'Unable to save hold room',
        'error',
      );
    } catch (error) {
      console.error('Error saving hold room:', error);
      Swal.fire('Error!', error, 'error');
    } finally {
      setshowloader(false);
    }
  };
  
  const getalldharamshala = () => {
    serverInstance('room/get-dharmasalas', 'get').then((res) => {
      if (res.data) {
        setDharamshala(res.data);
      }
    });
  };

  const getallcategory = (id) => {
    serverInstance('room/get-avail-categories', 'post', {
      id: id,
    }).then((res) => {
      if (res.data) {
        setcategory(res.data);
      }
    });
  };

  const checkavailability = async () => {
    setshowloader1(true);
    serverInstance(
      `room/check-room-catg?hotelName=${dharamshalaname}&category=${categoryname}&fromDate=${holdsince}&ToDate=${holdremain}`,
      'get',
    )
      .then((res) => {
        console.log('roooms list', res.data);
        setroomlist(Array.isArray(res?.data) ? res.data : []);
      })
      .catch((error) => {
        console.error('Error checking room availability:', error);
        setroomlist([]);
        Swal.fire('Error!', 'Unable to check room availability', 'error');
      })
      .finally(() => {
        setshowloader1(false);
      });
  };

  console.log('room no', roomnumber);
  useEffect(() => {
    getalldharamshala();
    getallcategory();
  }, []);

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          my: 2,
          ml: 2,
        }}
      >
        <Typography variant="body1">Change language:</Typography>
        <Button
          variant={lan ? 'outlined' : 'contained'}
          sx={{
            borderColor: '#C8C8C8',
            fontSize: 12,
            minWidth: 100,
            padding: 0.5,
            color: lan ? '#656565' : '#fff',
          }}
          onClick={() => setlan(false)}
        >
          Hindi
        </Button>
        <Button
          onClick={() => setlan(true)}
          variant={lan ? 'contained' : 'outlined'}
          sx={{
            borderColor: '#C8C8C8',
            fontSize: 12,
            minWidth: 100,
            padding: 0.5,
            color: lan ? '#fff' : '#656565',
          }}
        >
          English
        </Button>
      </Box>
      <div className="cash-donation-div hold-form">
        <div className="cash-donation-container-innser">
          <div className="form-div">
            <div className="form-input-div_add_user">
              <div className="inner-input-div2">
                <label style={{ marginBottom: '0.3rem' }} htmlFor="hold-dharamshala">
                  Dharamshala
                </label>
                <Select
                  id="hold-dharamshala"
                  required
                  sx={{
                    width: '280px',
                    fontSize: 14,
                    '& .MuiSelect-select': {
                      padding: '10px 0px 10px 10px',
                      background: '#fff',
                    },
                  }}
                  value={dharamshalaname}
                  name="dharamshalaname"
                  onChange={(e) => {
                    setdharamshalaname(e.target.value);
                    getallcategory(e.target.value);
                  }}
                  displayEmpty
                >
                  <MenuItem sx={{ fontSize: 14 }} value={''}>
                    Please select
                  </MenuItem>
                  {Dharamshala
                    ? Dharamshala.map((item) => {
                        return (
                          <MenuItem
                            sx={{ fontSize: 14 }}
                            key={item?.dharmasala_id}
                            value={item?.dharmasala_id}
                          >
                            {item?.name}
                          </MenuItem>
                        );
                      })
                    : ''}
                </Select>
              </div>

              <div className="inner-input-div2">
                <label style={{ marginBottom: '0.3rem' }} htmlFor="hold-category">
                  Category
                </label>
                <Select
                  id="hold-category"
                  required
                  sx={{
                    width: '280px',
                    fontSize: 14,
                    '& .MuiSelect-select': {
                      padding: '10px 0px 10px 10px',
                      background: '#fff',
                    },
                  }}
                  value={categoryname}
                  name="categoryname"
                  onChange={(e) => setcategoryname(e.target.value)}
                  displayEmpty
                >
                  <MenuItem sx={{ fontSize: 14 }} value={''}>
                    Please select
                  </MenuItem>
                  {category &&
                    category.map((item) => {
                      return (
                        <MenuItem
                          sx={{ fontSize: 14 }}
                          key={item?.category_id}
                          value={item?.category_id}
                        >
                          {item?.name}
                        </MenuItem>
                      );
                    })}
                </Select>
              </div>

              <div className="inner-input-div2">
                <label style={{ marginBottom: '0.3rem' }} htmlFor="hold-check-avail">
                  &nbsp;
                </label>
                <button
                  type="button"
                  id="hold-check-avail"
                  onClick={() => checkavailability()}
                  className="check_babbs_btn"
                >
                  {showloader1 ? (
                    <CircularProgress
                      style={{ width: '21px', height: '21px' }}
                    />
                  ) : (
                    ' Check Availability'
                  )}
                </button>
              </div>
            </div>
          </div>
          <div className="form-div">
            <div className="form-input-div_add_user">
              <div className="inner-input-div2">
                <label
                  style={{ marginBottom: '0.3rem' }}
                  htmlFor="holdermobile"
                >
                  Holder Mobile No.
                </label>
                <CustomInput
                  id="holdermobile"
                  name="holdermobile"
                  placeholder="Enter  Holder Mobile No."
                  value={holdermobile}
                  onChange={(e) => setholdermobile(e.target.value)}
                />
              </div>
              {lan ? (
                <>
                  <div className="inner-input-div2">
                    <label
                      style={{ marginBottom: '0.3rem' }}
                      htmlFor="holdername"
                    >
                      Room holder Name
                    </label>
                    <CustomInput
                      id="holdername"
                      name="holdername"
                      placeholder="Enter Room holder Name"
                      value={holdername}
                      onChange={(e) => setholdername(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="inner-input-div2">
                    <label
                      style={{ marginBottom: '0.3rem' }}
                      htmlFor="holdername"
                    >
                      Room holder Name
                    </label>
                    <ReactTransliterate
                      placeholder="Enter Room holder Name"
                      style={custominput}
                      id="full-name"
                      required
                      value={holdername}
                      onChangeText={(holdername) => {
                        setholdername(holdername);
                      }}
                      onChange={(e) => setholdername(e.target.value)}
                      lang="hi"
                    />
                  </div>
                </>
              )}

              {lan ? (
                <>
                  <div className="inner-input-div2">
                    <label
                      style={{ marginBottom: '0.3rem' }}
                      htmlFor="holderaddress"
                    >
                      Address
                    </label>
                    <CustomInput
                      id="holderaddress"
                      name="holderaddress"
                      placeholder="Enter Address"
                      value={holderaddress}
                      onChange={(e) => setholderaddress(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="inner-input-div2">
                    <label
                      style={{ marginBottom: '0.3rem' }}
                      htmlFor="holderaddress"
                    >
                      Address
                    </label>
                    <ReactTransliterate
                      placeholder="Enter Address"
                      style={custominput}
                      id="holderaddress"
                      required
                      value={holderaddress}
                      onChangeText={(value) => {
                        setholderaddress(value);
                      }}
                      onChange={(e) => setholderaddress(e.target.value)}
                      lang="hi"
                    />
                  </div>
                </>
              )}

              <div className="inner-input-div2">
                <label style={{ marginBottom: '0.3rem' }} htmlFor="hold-idproof">
                  Id Proof
                </label>
                <Select
                  id="hold-idproof"
                  required
                  sx={{
                    width: '280px',
                    fontSize: 14,
                    '& .MuiSelect-select': {
                      padding: '10px 0px 10px 10px',
                      background: '#fff',
                    },
                  }}
                  value={idproffname}
                  name="idproffname"
                  onChange={(e) => setidproffname(e.target.value)}
                  displayEmpty
                >
                  <MenuItem sx={{ fontSize: 14 }} value="">
                    Please select
                  </MenuItem>
                  {idproff.map((item) => (
                    <MenuItem
                      sx={{ fontSize: 14 }}
                      key={item.id}
                      value={item.doc}
                    >
                      {item.doc}
                    </MenuItem>
                  ))}
                </Select>
              </div>

              <div className="inner-input-div2">
                <label
                  style={{ marginBottom: '0.3rem' }}
                  htmlFor="hold-idproofno"
                >
                  Id Proof Number
                </label>
                <CustomInput
                  id="hold-idproofno"
                  type="text"
                  name="idproffno"
                  placeholder="Enter the id proof no"
                  value={idproffno}
                  onChange={(e) => setidproffno(e.target.value)}
                />
              </div>

              <div className="inner-input-div2">
                <label
                  style={{ marginBottom: '0.3rem' }}
                  htmlFor="donation-time"
                >
                  Hold Since
                </label>
                <CustomInput
                  id="donation-time"
                  name="holdsince"
                  type="datetime-local"
                  placeholder="Hold Remain"
                  value={holdsince}
                  onChange={(e) => setholdsince(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="form-div">
            <div className="form-input-div_add_user">
              <div className="inner-input-div2">
                <label
                  style={{ marginBottom: '0.3rem' }}
                  htmlFor="donation-time"
                >
                  Hold Remain
                </label>
                <CustomInput
                  id="donation-time"
                  name="holdremain"
                  type="datetime-local"
                  placeholder="Hold Remain"
                  value={holdremain}
                  onChange={(e) => setholdremain(e.target.value)}
                />
              </div>

              {lan ? (
                <>
                  <div className="inner-input-div2">
                    <label
                      style={{ marginBottom: '0.3rem' }}
                      htmlFor="holdaprodeBy"
                    >
                      Hold Approved By
                    </label>
                    <CustomInput
                      id="holdaprodeBy"
                      name="holdaprodeBy"
                      type="text"
                      placeholder="Hold Approved By"
                      value={holdaprodeBy}
                      onChange={(e) => setholdaprodeBy(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="inner-input-div2">
                    <label
                      style={{ marginBottom: '0.3rem' }}
                      htmlFor="holdername"
                    >
                      Hold Approved By
                    </label>
                    <ReactTransliterate
                      placeholder="Hold Approved By"
                      style={custominput}
                      id="full-name"
                      required
                      value={holdaprodeBy}
                      onChangeText={(holdaprodeBy) => {
                        setholdaprodeBy(holdaprodeBy);
                      }}
                      onChange={(e) => setholdaprodeBy(e.target.value)}
                      lang="hi"
                    />
                  </div>
                </>
              )}

              {lan ? (
                <>
                  <div className="inner-input-div2">
                    <label style={{ marginBottom: '0.3rem' }} htmlFor="remarks">
                      Remarks
                    </label>
                    <CustomInput
                      id="remarks"
                      name="remarks"
                      type="text"
                      placeholder="Remarks"
                      value={remarks}
                      onChange={(e) => setremarks(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="inner-input-div2">
                    <label
                      style={{ marginBottom: '0.3rem' }}
                      htmlFor="holdername"
                    >
                      Remarks
                    </label>
                    <ReactTransliterate
                      placeholder="Remarks"
                      style={custominput}
                      id="full-name"
                      required
                      value={remarks}
                      onChangeText={(remarks) => {
                        setremarks(remarks);
                      }}
                      onChange={(e) => setremarks(e.target.value)}
                      lang="hi"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
          {roomlist ? (
            <>
              <div className="tablescrollbarss">
                <table className="table_ddd">
                  <tbody>
                    <tr>
                      <td className="table_tddd">Booked</td>
                      <td className="table_tddd">Room No</td>
                      <td className="table_tddd">Room Rent</td>
                      <td className="table_tddd">Advance Deposit</td>
                      <td className="table_tddd">Dharamshala</td>
                      <td className="table_tddd">Category</td>
                      <td className="table_tddd">Facility</td>
                      <td className="table_tddd">Time</td>
                    </tr>
                    {roomlist && roomlist.map((item, index) => {
                      return (
                        <tr key={index}>
                          <td className="table_tddd">
                            <input
                              type="checkbox"
                              name="roomSelection"
                              value={item?.RoomNo}
                              onChange={(e) => handleRoomSelection(e, item?.RoomNo)}
                            />
                          </td>
                          <td className="table_tddd">{item?.RoomNo}</td>
                          <td className="table_tddd">{item?.Rate}</td>
                          <td className="table_tddd">{item?.advance}</td>
                          <td className="table_tddd">{item?.dharmasala && item?.dharmasala.name}</td>
                          <td className="table_tddd">{item?.category_name}</td>
                          <td className="table_tddd">
                            {item?.facility_name.map((element, i) => (
                              <span key={i} style={{ marginRight: '5px' }}>
                                {element}
                              </span>
                            ))}
                          </td>
                          <td className="table_tddd">Auto</td>
                        </tr>
                      );
                    })}

                  </tbody>
                </table>
              </div>
            </>
          ) : (
            ''
          )}
          <div className="save-div-btn">
            <button onClick={() => handlesubmit()} className="save-div-btn-btn">
              {showloader ? (
                <CircularProgress style={{ width: '21px', height: '21px' }} />
              ) : (
                'Save'
              )}
            </button>
            <button
              onClick={() => setOpen(false)}
              className="save-div-btn-btn-cancel"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default Holdfrom;
