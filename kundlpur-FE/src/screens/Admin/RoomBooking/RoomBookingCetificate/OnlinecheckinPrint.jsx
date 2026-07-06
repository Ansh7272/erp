import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useReactToPrint } from 'react-to-print';
import './RoomBookingCetificate.css';
import moment from 'moment';
import { formatTime24h, resolveBookingTime } from '../../../../utils/formatTime24h';
import { computeOnlineOverstayCharge } from '../../../../utils/onlineCheckoutOverstay';
function OnlinecheckinPrint({ setopendashboard }) {
  const navigate = useNavigate();
  const adminName = sessionStorage.getItem('adminName');
  const empName = sessionStorage.getItem('empName');
  const location = useLocation();
  const componentRef = useRef();
  const [isData, setisData] = useState('');
  const [checkindata, setcheckindata] = useState('');
  console.log('data from certifucate', isData);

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
    }
    setopendashboard(true);
    setTimeout(() => {
      handlePrint();
    }, 10);
  }, []);
  console.log('certificate', isData);

  var options = { year: 'numeric', month: 'short', day: '2-digit' };
  var today = new Date(isData && isData?.date);
  const currDate = today
    .toLocaleDateString('en-IN', options)
    .replace(/-/g, ' ');
  const currTime = resolveBookingTime(isData?.time, isData?.date);

  // ******************
  const [date, setDate] = useState('');
  async function getCorrectTime() {
    try {
      const response = await fetch('https://worldtimeapi.org/api/ip');
      const data = await response.json();
      // return new Date(data.utc_datetime);
      console.log(data);
      setDate(data);
    } catch (error) {
      console.error('Error fetching time:', error);
      return new Date(); // Return local time if external source is unavailable
    }
  }
  // ******************

  var today1 = new Date();
  if (Object.keys(date).length > 0) {
    today1 = new Date(date.utc_datetime);
  }

  const currDatecheckout = today1
    .toLocaleDateString('en-IN', options)
    .replace(/-/g, ' ');
  const currTimecheckout = formatTime24h(today1, { withSeconds: true });

  let TotalDays;

  const days_diff = Math.floor(
    (today1.getTime() - new Date(isData?.date).getTime()) /
      (1000 * 3600 * Number(isData?.coTime - 3)),
  );

  const hours_difference = Math.floor(
    ((today1.getTime() - new Date(isData?.date).getTime()) / (1000 * 60 * 60)) %
      Number(isData?.coTime - 3),
  );

  if (days_diff === 0) {
    TotalDays = days_diff + 1;
  } else if (days_diff > 0 && hours_difference < 3) {
    TotalDays = days_diff;
  } else if (days_diff > 0 && hours_difference >= 3) {
    TotalDays = days_diff + 1;
  }

  // Online bookings pre-paid Rate × bookedDays at booking time (stored as roomAmountSum).
  // Anything beyond that is overstay-only and is the only amount left to collect. We
  // prefer the snapshot (extraAmountSum / extraDays) the BE saved at checkout so re-prints
  // never drift; if it's not present (e.g. the row predates the feature) we fall back to
  // recomputing from booked vs actual days.
  const rentPaid = Number(isData?.roomAmountSum) || 0;
  const onlineOverstayRoomCount =
    Number(isData?.nRoom) > 0
      ? Number(isData.nRoom)
      : Array.isArray(isData?.roomNumbers)
        ? isData.roomNumbers.length
        : 1;
  const onlineDailyRoomRate = Number(isData?.roomDetails?.Rate);
  const computedOverstay = computeOnlineOverstayCharge({
    checkInDate: isData?.date,
    bookedCoutDate: isData?.coutDate,
    bookedCoutTime: isData?.coutTime,
    actualCheckoutAt: today1,
    rentTotal: rentPaid,
    dailyRoomRate: onlineDailyRoomRate,
    nRooms: onlineOverstayRoomCount,
  });
  const computedExtraDays = computedOverstay.extraDays;
  const computedRemaining = computedOverstay.remainingDue;
  const snapshotExtraAmount = Number(isData?.extraAmountSum);
  const snapshotExtraDays = Number(isData?.extraDays);
  const hasSnapshot = Number.isFinite(snapshotExtraAmount) && snapshotExtraAmount > 0;
  const extraDays = hasSnapshot ? snapshotExtraDays : computedExtraDays;
  const remainingDue = hasSnapshot ? Math.round(snapshotExtraAmount) : computedRemaining;
  const totalRent = rentPaid + remainingDue;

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
            style={{ marginLeft: '0rem', marginTop: '5.2rem' }}
          >
            <div>
              <p className="yadda_text lineheight">
                यात्री प्रस्थान रसीद (ओनलाईन)
              </p>
            </div>

            <div className="innear_div_texx">
              <div className="innear_div_texx_dd">
                <div>
                  <p className="lineheight">आवास क्र :</p>
                  <p className="lineheight">मोबाईल न :</p>
                  <p className="lineheight">यात्री का नाम :</p>
                  <p className="lineheight">पिता/पति श्री :</p>
                </div>
                <div className="main_left">
                  <p className="lineheight">{isData && isData?.booking_id}</p>
                  <p className="lineheight">{isData && isData?.contactNo}</p>
                  <p className="lineheight">{isData && isData?.name}</p>
                  <p className="lineheight">{isData && isData?.Fname}</p>
                </div>
              </div>
              <div className="innear_div_texx_dd" style={{ marginLeft: '0px' }}>
                <div>
                  <p className="lineheight">प्रस्थान दिनाँक :</p>
                  <p className="lineheight">आगमन दिनांक:</p>

                  <p className="lineheight">स्टे :</p>
                  <p className="lineheight">शहर :</p>
                </div>
                <div className="main_left">
                  <p className="lineheight">
                    {currDatecheckout}/{currTimecheckout}
                  </p>
                  <p className="lineheight">
                    {currDate}/{currTime}
                  </p>

                  <p className="lineheight">{TotalDays && TotalDays} Days</p>
                  <p className="lineheight">{isData && isData?.city}</p>
                </div>
              </div>
            </div>

            <div>
              <table className="table_ddd">
                <tbody>
                  <tr>
                    <td className="table_tddd lineheight10">धर्मशाला नाम</td>
                    <td className="table_tddd lineheight10">
                      रूम टाईप & रूम न.
                    </td>
                    <td className="table_tddd lineheight10">सहयोग राशि</td>
                    <td className="table_tddd lineheight10">जमा सहयोग राशि</td>
                    <td className="table_tddd lineheight10">शेष सहयोग राशि</td>
                  </tr>
                  <tr>
                    <td className="table_tddd lineheight10">
                      {isData && isData?.dharmasalaData?.name}
                    </td>
                    <td className="table_tddd lineheight10">
                      ( {isData && isData?.categoryName}
                      {isData &&
                        isData?.facility_name &&
                        isData?.facility_name.map((element, index) => (
                          <span key={index}> {element}</span>
                        ))}
                      -{isData && isData?.category_name}
                      {isData && isData?.facilityName})-
                      {isData &&
                        isData?.roomNumbers?.map((item, idx) => (
                          <span key={idx}>{item},</span>
                        ))}
                    </td>
                    <td className="table_tddd lineheight10">{totalRent}.00</td>
                    <td className="table_tddd lineheight10">{rentPaid}.00</td>
                    <td className="table_tddd lineheight10">{remainingDue}.00</td>
                  </tr>
                </tbody>
              </table>
              <p
                style={{
                  textAlign: 'center',
                  margin: '0.5rem 0',
                  fontWeight: 700,
                  fontSize: '1rem',
                }}
              >
                शेष सहयोग राशि (प्रस्थान पर देय) : ₹{remainingDue}.00
                {remainingDue <= 0 ? ' — कोई अतिरिक्त देय नहीं' : ''}
              </p>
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

export default OnlinecheckinPrint;
