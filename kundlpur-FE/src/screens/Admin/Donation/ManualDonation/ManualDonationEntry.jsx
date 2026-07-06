import React, { useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { useLocation } from 'react-router-dom';
import { serverInstance } from '../../../../API/ServerInstance';
import UnderlinedTab from './common/UnderlinedTab';
import ElectronicDonation from './ElectronicDonationManual/ElectronicDonation';
import CashDonation from './CashDonationManaul';
import ItemDonation from './ItemDonationManual';
import ChequeDonation from './ChequeDonationManual';

const donationColorTheme = {
  cash: '#000080',
  electronic: '#9F2B68',
  cheque: '#808080',
  item: '#FF0000',
};

const DONATION_TYPE_CACHE_TTL_MS = 15 * 60 * 1000;
const DONATION_TYPE_CACHE_PREFIX = 'donationTypes';

const readDonationTypeCache = (type) => {
  try {
    const raw = sessionStorage.getItem(
      `${DONATION_TYPE_CACHE_PREFIX}:${type}`,
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.data || !parsed?.ts) return null;
    if (Date.now() - parsed.ts > DONATION_TYPE_CACHE_TTL_MS) return null;
    return parsed.data;
  } catch (error) {
    return null;
  }
};

const writeDonationTypeCache = (type, data) => {
  try {
    sessionStorage.setItem(
      `${DONATION_TYPE_CACHE_PREFIX}:${type}`,
      JSON.stringify({ ts: Date.now(), data }),
    );
  } catch (error) {}
};

const ManualDonationEntry = ({ setopendashboard }) => {
  const location = useLocation();
  const [donationTypes, setDonationTypes] = useState([]);
  const [donationItemTypes, setDonationItemTypes] = useState([]);
  const [showalert, setshowalert] = useState(false);
  const bolidata = location?.state?.data || '';

  const fetchDonationTypes = (type, setter) => {
    const cached = readDonationTypeCache(type);
    if (cached) {
      setter(cached);
      return;
    }
    serverInstance(`admin/donation-type?type=${type}`, 'get').then((res) => {
      if (res.status) {
        setter(res.data);
        writeDonationTypeCache(type, res.data);
      } else {
        Swal.fire('Error', 'somthing went  wrong', 'error');
      }
    });
  };

  useEffect(() => {
    setopendashboard(true);
    fetchDonationTypes(1, setDonationTypes);
    fetchDonationTypes(2, setDonationItemTypes);
  }, [setopendashboard]);

  const tabs = useMemo(
    () => [
      {
        label: ' Manual Cash Donation',
        component: (
          <CashDonation
            setshowalert={setshowalert}
            handleClose={() => {}}
            themeColor={donationColorTheme.cash}
            handleOpen4={() => {}}
            setopendashboard={setopendashboard}
            donationTypes={donationTypes}
            bolidata={bolidata}
          />
        ),
      },
      {
        label: ' Manual Electronic Donation',
        component: (
          <ElectronicDonation
            setshowalert={setshowalert}
            handleClose={() => {}}
            themeColor={donationColorTheme.electronic}
            handleOpen4={() => {}}
            setopendashboard={setopendashboard}
            donationTypes={donationTypes}
            bolidatasss={bolidata}
          />
        ),
      },
      {
        label: ' Manual Cheque Donation',
        component: (
          <ChequeDonation
            setshowalert={setshowalert}
            handleClose={() => {}}
            themeColor={donationColorTheme.cheque}
            handleOpen4={() => {}}
            setopendashboard={setopendashboard}
            donationTypes={donationTypes}
            bolidatasss={bolidata}
          />
        ),
      },
      {
        label: ' Manual Item Donation',
        component: (
          <ItemDonation
            setshowalert={setshowalert}
            handleClose={() => {}}
            themeColor={donationColorTheme.item}
            handleOpen4={() => {}}
            setopendashboard={setopendashboard}
            donationTypes={donationItemTypes}
            bolidatasss={bolidata}
          />
        ),
      },
    ],
    [bolidata, donationItemTypes, donationTypes, setopendashboard],
  );

  return (
    <div
      style={{
        padding: '0.5rem',
        paddingTop: '1.5rem',
        marginLeft: '5.3%',
        width: 'calc(100% - 5.3%)',
        boxSizing: 'border-box',
      }}
    >
      <UnderlinedTab
        tabs={tabs}
        themeColor={donationColorTheme}
        handleClose={() => {}}
        hideCloseButton
        stickyHeader
        stickyTop={72}
        contentTopOffset={24}
      />
    </div>
  );
};

export default ManualDonationEntry;
