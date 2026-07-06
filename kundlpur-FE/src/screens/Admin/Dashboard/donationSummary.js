export const getTodayDateParam = () => {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().split('T')[0];
};

export const buildDonationDashboardSummary = (records = []) => {
  const grouped = records.reduce((acc, record) => {
    const userKey =
      record?.created_by ?? record?.createdBy ?? record?.employee_name ?? 'unknown';
    const employeeName =
      record?.createdBy || record?.employee_name || `User ${userKey}`;
    const amount = Array.isArray(record?.elecItemDetails)
      ? record.elecItemDetails.reduce(
          (sum, item) => sum + Number(item?.amount || 0),
          0,
        )
      : Number(record?.total || 0);

    if (!acc[userKey]) {
      acc[userKey] = {
        created_by: userKey,
        employee_name: employeeName,
        cash_amount: 0,
        bank_amount: 0,
        cheque_amount: 0,
        item_amount: 0,
        total: 0,
      };
    }

    const modeOfDonation = Number(record?.modeOfDonation);

    if (modeOfDonation === 1) {
      acc[userKey].bank_amount += amount;
    } else if (modeOfDonation === 2) {
      acc[userKey].cash_amount += amount;
    } else if (modeOfDonation === 3) {
      acc[userKey].cheque_amount += amount;
    } else if (modeOfDonation === 4) {
      acc[userKey].item_amount += amount;
    }

    acc[userKey].total += amount;
    return acc;
  }, {});

  return Object.values(grouped);
};
