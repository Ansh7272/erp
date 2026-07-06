import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useReactToPrint } from 'react-to-print';
import './RoomBookingCetificate.css';

import moment from 'moment';
function AllCheckoutPrint({ setopendashboard }) {
  const navigate = useNavigate();
  const location = useLocation();
  const componentRef = useRef();
  const [isData, setisData] = useState('');
  const [checkindata, setcheckindata] = useState('');
  const adminName = sessionStorage.getItem('adminName');
  const empName = sessionStorage.getItem('empName');

  function down() {
    console.log('cliii');
    const input = document.getElementById('receipt');
    html2canvas(input).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'pt', 'a4', false);
      pdf.addImage(imgData, 'PNG', 0, 0, 600, 0, undefined, false);
      pdf.save('download.pdf');
    });
  }
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  });
  useEffect(() => {
    if (location.state) {
      setisData(location.state?.data);
      console.log('ddddddddddddddd', location?.state?.data);
    }
    if (location?.state?.checkoutdata) {
      setisData(location?.state?.checkoutdata);

      console.log('data', location?.state?.checkoutdata);
    }
    setopendashboard(true);
    setTimeout(() => {
      handlePrint();
    }, 10);
  }, []);

  var options = { year: 'numeric', month: 'short', day: '2-digit' };
  var today = new Date(isData && isData[0]?.date);
  const currDate = today
    .toLocaleDateString('en-IN', options)
    .replace(/-/g, ' ');
  const currTime = today.toLocaleString('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  });

  var today1 = new Date();
  const currDatecheckout = today1
    .toLocaleDateString('en-IN', options)
    .replace(/-/g, ' ');
  const currTimecheckout = today1.toLocaleString('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  });

  let difference = today1.getTime() - today.getTime();
  let TotalDays = Math.ceil(difference / (1000 * 3600 * 24));

  var checkindate = moment(isData[0]?.date).format('DD');
  var checkoutdate = moment(new Date()).format('DD');
  let days =
    Math.floor(
      (new Date().getTime() - new Date(isData[0]?.date).getTime()) /
        (1000 * 3600 * 27),
    ) > 0
      ? Math.floor(
          (new Date().getTime() - new Date(isData[0]?.date).getTime()) /
            (1000 * 3600 * 27),
        ) + 1
      : 1;
  return (
    <>
      <div
        className="button_div_print_download10"
        style={{ marginBottom: '-10rem' }}
      >
        <button onClick={() => navigate(-1)}>Back</button>

        <div />
      </div>
      <div className="main_room_receipt">
        <div className="print_ddd" id="receipt">
          <div
            className="main_room_receipt_innear"
            ref={componentRef}
            style={{ marginLeft: '0rem', marginTop: '5.5rem' }}
          >
            <div>
              <p className="yadda_text lineheight">
                यात्री प्रस्थान रसीद
                {/* <span style={{ fontSize: '13px' }}>
                  ({isData[0]?.paymentMode === 2 ? 'Cash' : 'Online'})
                </span> */}
              </p>
            </div>

            <div className="innear_div_texx">
              <div className="innear_div_texx_ddd">
                <div>
                  <p className="lineheight">आवास क्र :</p>
                  <p className="lineheight">मोबाईल न :</p>
                  <p className="lineheight">यात्री का नाम :</p>
                  <p className="lineheight">पिता/पति श्री :</p>
                </div>
                <div className="main_left">
                  <p className="lineheight">
                    {isData && isData[0]?.booking_id}
                  </p>
                  <p className="lineheight">{isData && isData[0]?.contactNo}</p>
                  <p className="lineheight">{isData && isData[0]?.name}</p>
                  <p className="lineheight">{isData && isData[0]?.Fname}</p>
                </div>
              </div>
              <div className="innear_div_texx_ddd">
                <div>
                  <p className="lineheight">प्रस्थान दिनाँक :</p>
                  <p className="lineheight">आगमन दिनांक :</p>

                  <p className="lineheight">स्टे :</p>
                  <p className="lineheight">पता :</p>
                </div>
                <div className="main_left">
                  <p className="lineheight">
                    {currDatecheckout}/{currTimecheckout}
                  </p>
                  <p className="lineheight">
                    {currDate}/{currTime}
                  </p>

                  <p className="lineheight">{days} Days</p>
                  <p className="lineheight">{isData && isData?.address}</p>
                </div>
              </div>
            </div>
            <div>
              <table className="table_ddd">
                <tbody>
                  <tr>
                    <td className="table_tddd lineheight10">धर्मशाला नाम</td>
                    <td className="table_tddd lineheight10">
                      रूम टाईप & फेसिलिटी
                    </td>
                    <td className="table_tddd lineheight10">रूम न</td>

                    <td className="table_tddd lineheight10">सहयोग राशि</td>
                    <td className="table_tddd lineheight10">अमानत राशि</td>
                    <td className="table_tddd lineheight10">
                      {isData &&
                      isData?.reduce((acc, item) => {
                        return acc + parseInt(item?.roomAmount);
                      }, 0) *
                        Number(days) -
                        isData?.reduce((acc, item) => {
                          return acc + parseInt(item?.advanceAmount);
                        }, 0) <
                        0
                        ? 'शेष राशि देना'
                        : isData &&
                          isData?.reduce((acc, item) => {
                            return acc + parseInt(item?.roomAmount);
                          }, 0) *
                            Number(days) -
                            isData?.reduce((acc, item) => {
                              return acc + parseInt(item?.advanceAmount);
                            }, 0) >
                            0
                        ? 'शेष राशि लेना'
                        : 'शेष राशि'}
                    </td>
                  </tr>
                  <tr>
                    <td className="table_tddd lineheight10">
                      {isData && isData[0]?.dharmasala?.name}
                    </td>
                    <td className="table_tddd lineheight10">
                      {isData && isData[0]?.categoryName}
                      {isData &&
                        isData[0].facility_name &&
                        isData &&
                        isData[0]?.facility_name.map((element, index) => (
                          <span key={index}>{element}</span>
                        ))}
                      -{isData && isData[0]?.category_name}
                      {isData && isData[0]?.facilityName}
                    </td>
                    <td className="table_tddd lineheight10">
                      {isData &&
                        isData.map((item) => {
                          return <span>{item?.RoomNo},</span>;
                        })}
                    </td>

                    <td className="table_tddd lineheight10">
                      {isData &&
                        isData?.reduce((acc, item) => {
                          return acc + parseInt(item?.roomAmount);
                        }, 0) * Number(days)}
                      .00
                    </td>
                    <td className="table_tddd lineheight10">
                      {isData &&
                        isData?.reduce((acc, item) => {
                          return acc + parseInt(item?.advanceAmount);
                        }, 0)}
                      .00
                    </td>

                    <td className="table_tddd lineheight10">
                      {isData &&
                        isData?.reduce((acc, item) => {
                          return acc + parseInt(item?.roomAmount);
                        }, 0) *
                          Number(days) -
                          isData?.reduce((acc, item) => {
                            return acc + parseInt(item?.advanceAmount);
                          }, 0)}
                      .00
                    </td>
                  </tr>
                </tbody>
              </table>
              <p
                style={{
                  textAlign: 'right',
                  marginRight: '2rem',
                  marginTop: '0.5rem',
                  marginBottom: '0.5rem',
                }}
              >
                {empName ? empName : adminName}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="button_div_print_download">
        <button onClick={() => handlePrint()}>Print</button>
      </div>
    </>
  );
}

export default AllCheckoutPrint;
