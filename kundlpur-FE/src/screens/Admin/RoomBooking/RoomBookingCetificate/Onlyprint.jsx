import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Converter, hiIN } from 'any-number-to-words';
import { backendApiUrl } from '../../../../config/config';
import { serverInstance } from '../../../../API/ServerInstance';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import axios from 'axios';
import Swal from 'sweetalert2';
import moment from 'moment';
import '../../../Admin/Reciept/cashrecipt.css';

const converter = new Converter(hiIN);

const getFatherName = (row) => {
  if (!row) return '';
  const value =
    row.Fname ?? row.fname ?? row.fatherName ?? row.FatherName ?? '';
  return String(value).trim();
};

const getProof = (row) => {
  if (!row) return '';
  return String(row.proof ?? row.idproffname ?? row.proofName ?? '').trim();
};

const getIdNumber = (row) => {
  if (!row) return '';
  return String(
    row.idNumber ?? row.idproffno ?? row.id_number ?? row.IdNumber ?? '',
  ).trim();
};

/** e.g. "Aadhar Card - 367301518027" */
const formatIdProofValue = (row) => {
  const proof = getProof(row);
  const idNum = getIdNumber(row);
  if (proof && idNum) return `${proof} - ${idNum}`;
  return proof || idNum || '';
};

const buildReceiptRow = (row, roomdata) => {
  if (!row) return null;
  const matched = Array.isArray(roomdata)
    ? roomdata.find(
        (item) => String(item?.booking_id) === String(row?.booking_id),
      )
    : null;

  return {
    ...(matched || {}),
    ...row,
    Fname: getFatherName(row) || getFatherName(matched),
    proof: getProof(row) || getProof(matched),
    idNumber: getIdNumber(row) || getIdNumber(matched),
    name: row?.name ?? matched?.name,
    contactNo: row?.contactNo ?? matched?.contactNo,
    city: row?.city ?? matched?.city,
    roomNumbers: row?.roomNumbers ?? matched?.roomNumbers,
    roomAmountSum: row?.roomAmountSum ?? matched?.roomAmountSum,
    advanceAmountSum: row?.advanceAmountSum ?? matched?.advanceAmountSum,
    dharmasalaData: row?.dharmasalaData ?? matched?.dharmasalaData,
    bankName: row?.bankName ?? matched?.bankName,
    transactionId: row?.transactionId ?? matched?.transactionId,
    categoryName: row?.categoryName ?? matched?.categoryName,
    facility_name: row?.facility_name ?? matched?.facility_name,
    category_name: row?.category_name ?? matched?.category_name,
    facilityName: row?.facilityName ?? matched?.facilityName,
    bookedByName: row?.bookedByName ?? matched?.bookedByName,
    paymentMode: row?.paymentMode ?? matched?.paymentMode,
    male: row?.male ?? matched?.male,
    female: row?.female ?? matched?.female,
    child: row?.child ?? matched?.child,
    date: row?.date ?? matched?.date,
    coutDate: row?.coutDate ?? matched?.coutDate,
    coTime: row?.coTime ?? matched?.coTime,
    id: row?.id ?? matched?.id,
    booking_id: row?.booking_id ?? matched?.booking_id,
  };
};

const mergeDetailIntoReceipt = (receiptRow, detail) => {
  if (!detail) return receiptRow;
  return {
    ...receiptRow,
    Fname: getFatherName(receiptRow) || getFatherName(detail),
    proof: getProof(receiptRow) || getProof(detail),
    idNumber: getIdNumber(receiptRow) || getIdNumber(detail),
  };
};

const enrichReceiptRow = async (receiptRow) => {
  if (!receiptRow) return receiptRow;

  const hasAll =
    getFatherName(receiptRow) &&
    getProof(receiptRow) &&
    getIdNumber(receiptRow);
  if (hasAll) return receiptRow;

  const bookingId = receiptRow.booking_id;
  const checkinId = receiptRow.id;

  try {
    if (checkinId) {
      const byId = await serverInstance(
        `room/checkin-id?id=${encodeURIComponent(checkinId)}`,
        'get',
      );
      const detail = byId?.data ?? byId;
      if (detail) {
        return mergeDetailIntoReceipt(receiptRow, detail);
      }
    }

    if (bookingId) {
      const certRes = await serverInstance(
        `room/checkin-certificate?booking_id=${encodeURIComponent(bookingId)}`,
        'get',
      );
      const certList = Array.isArray(certRes?.data) ? certRes.data : [];
      if (certList[0]) {
        return mergeDetailIntoReceipt(receiptRow, certList[0]);
      }

      const roomsRes = await serverInstance(
        `room/roomsByBookingId?booking_id=${encodeURIComponent(bookingId)}`,
        'get',
      );
      const rooms = Array.isArray(roomsRes?.data) ? roomsRes.data : [];
      if (rooms[0]) {
        return mergeDetailIntoReceipt(receiptRow, rooms[0]);
      }
    }
  } catch (error) {
    console.warn('[Onlyprint] Unable to enrich receipt row', error);
  }

  return receiptRow;
};

const Onlyprint = ({ setopendashboard }) => {
  const navigation = useNavigate();
  const location = useLocation();
  const componentRef = useRef();
  const [isData, setisData] = React.useState('');

  const handlesubmit = async () => {
    try {
      serverInstance('/room/force-checkout', 'POST', {
        id: isData?.id,
      }).then((res) => {
        console.log(res);
        if (res.data?.status === true) {
          Swal.fire('Great!', res?.data?.message, 'success');
        }
      });
    } catch (error) {
      console.log(error);
    }
  };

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

  var today1 = new Date(isData && isData[0]?.coutDate);
  const currDatecheckout = today1
    .toLocaleDateString('en-IN', options)
    .replace(/-/g, ' ');
  const currTimecheckout = today1.toLocaleString('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  });

  let days;

  const days_diff = Math.floor(
    (today1.getTime() - new Date(isData?.date).getTime()) /
    (1000 * 3600 * Number(isData?.coTime - 3)),
  );

  const hours_difference = Math.floor(
    ((today1.getTime() - new Date(isData?.date).getTime()) / (1000 * 60 * 60)) %
    Number(isData?.coTime - 3),
  );

  if (days_diff === 0) {
    days = days_diff + 1;
  } else if (days_diff > 0 && hours_difference < 3) {
    days = days_diff;
  } else if (days_diff > 0 && hours_difference >= 3) {
    days = days_diff + 1;
  }

  useEffect(() => {
    let cancelled = false;

    const loadReceipt = async () => {
      if (!location.state) {
        setopendashboard(true);
        return;
      }

      if (location?.state?.checkoutdata) {
        const checkoutRows = Array.isArray(location.state.checkoutdata)
          ? location.state.checkoutdata
          : [location.state.checkoutdata];
        const enriched = await enrichReceiptRow(
          buildReceiptRow(checkoutRows[0], checkoutRows),
        );
        if (!cancelled) {
          setisData(enriched ? [enriched] : checkoutRows);
        }
        setopendashboard(true);
        return;
      }

      const row = location?.state?.data;
      const roomdata = location?.state?.roomdata;
      if (row) {
        const receiptRow = buildReceiptRow(row, roomdata);
        const enriched = await enrichReceiptRow(receiptRow);
        if (!cancelled) {
          setisData(enriched ? [enriched] : []);
        }
      }

      setopendashboard(true);
    };

    loadReceipt();

    return () => {
      cancelled = true;
    };
  }, [location.state, setopendashboard]);
  const shareReceipt = () => {
    serverInstance(
      `room/checkin-certificate?booking_id=${isData[0]?.booking_id}`,
      'get',
    ).then((res) => { });
  };

  const printReceipt = () => {
    shareReceipt();
    navigation('/admin-panel/Room/PrintOnlysetup', {
      state: {
        data: isData,
      },
    });
  };

  console.log("data ", isData);
  return (
    <>
      <div>
        <div
          className="button_div_print_download"
          style={{
            marginBottom: '1rem',
            marginTop: '5rem',
            position: 'fixed',
            width: '100%',
          }}
        >
          <button onClick={() => navigation(-1)}>Back</button>
          <button onClick={() => down()}>Download</button>
          <button onClick={() => printReceipt()} style={{ width: '17rem' }}>
            Share on whatsaap and Print
          </button>
        </div>
        <div style={{ height: '10rem' }} />
        <div style={{ padding: '1rem' }} ref={componentRef}>
          <div className="main-certificate" id="receipt">
            <div className="topinfo-flex">
              <p>E-mail:badebaba.kundalpur@gmail.com</p>
              <p>॥ श्री बड़े बाबा नम:॥</p>
              <p>Web:www.shreebadebaba.com</p>
            </div>
            <div className="main-head">
              <div className="main-head-container">
                <span className="hessaxxd-sn"></span>
                <span className="head-name">
                  <h2>श्री दिगम्बर जैन सिद्धक्षेत्र कुण्डलगिरि</h2>
                  <p>(सार्व, न्यास क्रं. 17 - ह)</p>
                  <h4>पिनकोड - 470773, तहसील पटेरा, जिला-दमोह (म.प्र.)</h4>
                </span>
                <span className="main-headmain-head-containerhead-contact">
                  <p>+91-7771835891</p>
                  <p>+91-7771834880</p>
                </span>
              </div>
            </div>
            <div className="reciptimg">
              <div className="reciptbody" style={{ padding: '0px' }}>
                <div className="bankjankari">
                  <div className="main_room_receipt10">
                    <div
                      className="prinht_ddd"
                      id="receipt"
                      ref={componentRef}
                      style={{ width: '100%' }}
                    >
                      <div className="maxxin_room_receipt_innear">
                        <div style={{ backgroundColor: '#01B0F1' }}>
                          <p className="yadda_text lineheight">
                            यात्री आगमन रसीद{' '}
                            <span style={{ fontSize: '13px' }}>
                              (
                              {isData[0]?.paymentMode === 2 ? 'Cash' : 'Online'}
                              )
                            </span>
                          </p>
                        </div>

                        <div className="innear_div_texx">
                          <div className="innear_div_texx_ddd">
                            <div>
                              <p
                                className="lineheight"
                                style={{ color: 'gray' }}
                              >
                                आवास क्र :
                              </p>

                              <p
                                style={{ color: 'gray' }}
                                className="lineheight"
                              >
                                यात्री का नाम :
                              </p>
                              <p
                                style={{ color: 'gray' }}
                                className="lineheight"
                              >
                                पिता/पति श्री :
                              </p>
                              {isData && isData[0]?.bankName ? (
                                <p style={{ color: 'gray' }} className="lineheight">
                                  भुगतान विवरण :
                                </p>
                              ) : null}
                            </div>
                            <div className="main_left">
                              <p className="lineheight">
                                {isData && isData[0]?.booking_id ? (
                                  isData && isData[0]?.booking_id
                                ) : (
                                  <>
                                    <p>&nbsp;</p>
                                  </>
                                )}
                              </p>

                              <p className="lineheight">
                                {isData && isData[0]?.name ? (
                                  isData && isData[0]?.name
                                ) : (
                                  <>
                                    <p>&nbsp;</p>
                                  </>
                                )}
                              </p>
                              <p className="lineheight">
                                {getFatherName(isData?.[0]) || (
                                  <span>&nbsp;</span>
                                )}
                              </p>
                              {isData && isData[0]?.bankName ? (
                                <p className="lineheight">
                                  {`${isData[0].bankName} (${isData[0].transactionId})`}
                                </p>
                              ) : null}
                            </div>
                          </div>
                          <div className="innear_div_texx_ddd">
                            <div>
                              <p
                                style={{ color: 'gray' }}
                                className="lineheight"
                              >
                                आगमन दिनांक :
                              </p>
                              <p
                                style={{ color: 'gray' }}
                                className="lineheight"
                              >
                                मोबाईल न :
                              </p>
                              {/* <p
                                style={{ color: 'gray' }}
                                className="lineheight"
                              >
                                स्टे :
                              </p> */}

                              <p
                                style={{ color: 'gray' }}
                                className="lineheight"
                              >
                                शहर :
                              </p>
                              <p
                                style={{ color: 'gray' }}
                                className="lineheight"
                              >
                                Id Proof :
                              </p>
                            </div>
                            <div className="main_left">
                              <p className="lineheight">
                                {currDate}/{currTime}
                              </p>
                              <p className="lineheight">
                                {isData && isData[0]?.contactNo ? (
                                  isData && isData[0]?.contactNo
                                ) : (
                                  <>
                                    <p>&nbsp;</p>
                                  </>
                                )}
                              </p>
                              {/* <p className="lineheight">{days} Days</p> */}
                              <p className="lineheight">
                                {isData && isData[0]?.city ? (
                                  isData && isData[0]?.city
                                ) : (
                                  <>
                                    <p>&nbsp;</p>
                                  </>
                                )}
                              </p>
                              <p
                                className="lineheight receipt-id-proof-value"
                                style={{ whiteSpace: 'nowrap' }}
                              >
                                {formatIdProofValue(isData?.[0]) || (
                                  <span>&nbsp;</span>
                                )}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="yyy_text_div">
                          <p className="lineheight">यात्री संख्या</p>
                          <p className="lineheight">
                            Male: {isData && isData[0]?.male}
                          </p>
                          <p className="lineheight">
                            Female: {isData && isData[0]?.female}
                          </p>
                          <p className="lineheight">
                            Child: {isData && isData[0]?.child}
                          </p>
                          <p className="lineheight">
                            Total:
                            {Number(isData && isData[0]?.male) +
                              Number(isData && isData[0]?.female) +
                              Number(isData && isData[0]?.child)}
                          </p>
                        </div>

                        <div>
                          <table className="table_ddd">
                            <tbody>
                              <tr>
                                <td className="table_tddd lineheight10">
                                  धर्मशाला नाम
                                </td>
                                <td className="table_tddd lineheight10">
                                  रूम टाईप & फेसिलिटी
                                </td>
                                <td className="table_tddd lineheight10">
                                  रूम न
                                </td>

                                <td className="table_tddd lineheight10">
                                  सहयोग राशि
                                </td>
                                <td className="table_tddd lineheight10">
                                  अमानत राशि
                                </td>
                              </tr>
                              <tr>
                                <td className="table_tddd lineheight10">
                                  {isData && isData[0]?.dharmasalaData?.name}
                                </td>
                                <td className="table_tddd lineheight10">
                                  {isData && isData[0]?.categoryName}
                                  {isData &&
                                    isData[0]?.facility_name &&
                                    isData &&
                                    isData[0]?.facility_name.map(
                                      (element, index) => (
                                        <span key={index}>{element}</span>
                                      ),
                                    )}
                                  -{isData && isData[0]?.category_name}
                                  {isData && isData[0]?.facilityName}
                                </td>
                                <td className="table_tddd lineheight10">
                                  {isData &&
                                    isData[0]?.roomNumbers?.map((item) => (
                                      <span>{item},</span>
                                    ))}
                                </td>
                                {/* roomAmountSum advanceAmountSum */}
                                <td className="table_tddd lineheight10">
                                  {Number(isData && isData[0]?.roomAmountSum)}
                                  .00
                                </td>
                                <td className="table_tddd lineheight10">
                                  {Number(
                                    isData && isData[0]?.advanceAmountSum,
                                  )}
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
                            {isData[0]?.bookedByName}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="note_text">
              <p>
                नोट : रूम चेक आउट समय 24 घंटे के पश्चात दूसरे दिन का चार्ज मान्य
                होगा। रूम केन्सिल एवं बदलने का समय 1 घंटे रहेगा ।
              </p>
            </div>
            <div className="main-certificatenote">
              <h2 className="h2text">आवास व्यवस्था हेतु नियम/सावधानियां</h2>
              <p>
                1. कमरें खुले ना छोड़े, स्वयं के ताले का उपयोग करें, सामान की
                सुरक्षा स्वयं करें ।
              </p>
              <p>
                2. प्रस्थान से 1 घंटे पूर्व अपनी पर्ची (कमरे) कार्यालय में ले
                जाकर उसका पूर्ण हिसाब कर लेवें ।
              </p>
              <p>
                3. आवासीय इकायईयों के सभी कमरों में गैस/स्टोव/सिगड़ी/इंडक्शन का
                प्रयोग वर्जित है ।
              </p>
              <p>
                4. अनजान व्यक्तियों से किसी भी प्रकार की खाद्य सामग्री ना खरीदे
                अधिकृत दुकानों से ही लेवें ।
              </p>
              <p>
                5. कार्यरत कर्मचारियों को किसी भी प्रकार का ईनाम या प्रलोभन
                देकर, व्यवस्था खराब ना करें ।
              </p>
              <p>
                6. यात्रीगण को जारी की गई सामग्री खोने/टूटफूट होने की स्थिति में
                नियमानुसार राशि जमा करानी होगी ।
              </p>
              <p>
                7. आवास (कमरा) खाली करते समय धर्मशाला इंचार्ज (चौकीदार) के
                हस्ताक्षर पर्ची पर लाने का कष्ट करें, उसके पश्चात ही चेकआउट होगा
                ।
              </p>
              <p>
                8. यात्रीगण अपने अमूल्य सुझाव श्री दिगम्बर जैन सिद्धक्षेत्र
                कुण्डलगिरि, कुण्डलपुर के अध्यक्ष/महामंत्री को लिखित में कार्यालय
                में प्रेषित कर सकते हैं ।
              </p>
              <p>
                9. क्षेत्र में 3 दिन से अधिक ठहरने हेतु प्रबंधक एवं 7 दिन से
                अधिक ठहरने हेतु अध्यक्ष/महामंत्री जी से लिखित में स्वीकृति
                आवश्यक है ।
              </p>
              <p>
                10. आवासीय इकाइयों में पॉलीथिन का उपयोग ना करें, साफ-सफाई रखें,
                आवश्यक्तानुसार जल, बिजली एवं अन्य उपकरणों का उपयोग करें, उपयोग
                ना होने पर उपकरणों को बंद कर व्यवस्थाओं में सहयोग प्रदान करें ।
              </p>
              <p>
                11. क्षेत्र पर एवं धर्मशाला/आवास में धर्म विरूद्ध कार्य होते पाए
                जाने पर आवास/कमरा तुरंत खाली करवाने हेतु प्रबंधक को पूर्ण अधिकार
                हैं, यह पवित्र धार्मिक/सिद्धक्षेत्र है इसकी मर्यादा/पवित्रता
                बनाए रखना हम सभी का कर्त्तव्य एवं अधिकर है ।s
              </p>
              <p>
                12. आवासीय इकाइयों (कमरा) में यदि किसी भी प्रकार के
                नल/बिजली/सफाई आदि संबंधित कोई भी समस्या हो तो कमरा बुक करवाने के
                1 घंटे के अंदर ही कार्यालय में जाकर चेंज करा लेवें अन्यथा 1 घंटे
                बाद कमरा चेंज (बदला) नहीं जावेगा एवं नियमानुसार सहयोग राशि देय
                होगी ।
              </p>
              <p>
                13. रूम चेकआउट का समय चेकिन के समय से 24 घंटे तक है उसके पश्चात
                दूसरे दिन की सहयोग राशि मान्य होगी, रूम बदलने (शिफ्ट) का समय 1
                घंटे तक ही रहेगा ।
              </p>
              <div className="absolute_text">
                <p>
                  क्षेत्र में हो रहे निर्माण कार्य की जानकारी आप कार्यालय से
                  प्राप्त । कर सकते है एवं दान राशि क्षेत्र के बैंक खातों में भी
                  जमा करा सकते है।
                </p>
              </div>
            </div>
            <div className="reciept-footer-style">
              <p>
                मोबाईल : +91-7771834880, +91-7771835891 पर कार्यदिवस में संपर्क
                कर सकते हैं।
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Onlyprint;
