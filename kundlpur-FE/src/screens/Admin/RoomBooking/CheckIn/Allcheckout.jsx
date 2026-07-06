import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Allcheckout.css';
function Allcheckout({ data, bookingid, changedata }) {
  const navigation = useNavigate();
  const [isdata, setisData] = useState('');
  const sourceData = data ?? changedata;
  useEffect(() => {
    const particularData = sourceData?.filter((item) => item?.booking_id === bookingid);
    setisData(particularData || []);
  }, [sourceData, bookingid]);

  const handlesubmit = async () => {
    navigation('/admin-panel/AllChoutRecript', {
      state: {
        checkoutdata: isdata,
      },
    });
  };

  const roomList = isdata?.[0]?.roomNumbers ?? isdata?.map((item) => item?.RoomNo).filter(Boolean);
  const dharamshalaName = isdata?.[0]?.dharmasalaData?.name ?? isdata?.[0]?.dharmasala?.name ?? data?.[0]?.dharmasala?.name;

  return (
    <>
      <div>
        <p>
          Dharamshala Name :- &nbsp;<span>{dharamshalaName}</span>
        </p>
        <p>Room List</p>
        {roomList && roomList.map((roomNo) => (
          <p key={roomNo}>{roomNo},</p>
        ))}
      </div>
      <button className="chaneRoom" onClick={() => handlesubmit()}>
        Checkout
      </button>
    </>
  );
}

export default Allcheckout;
