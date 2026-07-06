/**
 * Online room booking — overstay cash after the booked checkout window.
 *
 * Business rule (example: 1-day book from T0, booked checkout T0+24h):
 *   - Checkout at 24h, 25h, 26h: no extra charge (included: end of paid stay + 2h grace).
 *   - After 26h (e.g. 27h): guest pays for the next day — i.e. one extra day’s rent
 *     (total stay is billed as 2 days; they already prepaid 1, so remaining = 1 × daily rate).
 *
 * Prepaid length is derived from **money** when `dailyRoomRate` and `nRooms` are known:
 *   prepaid days = round(rentTotal / (dailyRoomRate × nRooms)) (minimum 1).
 * Each prepaid day covers 24h from check-in. This matches what the donor app charges and fixes
 * cases where `coutDate`/`coutTime` were stored earlier than the paid N×24h window.
 *
 * Grace ends 2h after **max(money-based prepaid end, stored cout)** so a later stored cout
 * (e.g. desk extension) still extends the free window, but `bookedDays` / `dailyRate` stay
 * tied to what was prepaid so per-day overstay amounts stay correct.
 */

const GRACE_MS = 2 * 60 * 60 * 1000;
const BILLING_DAY_MS = 24 * 60 * 60 * 1000;

function parseBookedCheckoutMs(bookedCoutDate, bookedCoutTime) {
  if (!bookedCoutDate) return null;
  const datePart = String(bookedCoutDate).split('T')[0];
  const timePart =
    bookedCoutTime && String(bookedCoutTime).trim()
      ? String(bookedCoutTime).trim()
      : '23:59:59';
  const d = new Date(`${datePart}T${timePart}`);
  if (Number.isNaN(d.getTime())) return null;
  return d.getTime();
}

/**
 * @param {object} params
 * @param {number|string|Date} params.checkInDate
 * @param {string|Date} params.bookedCoutDate
 * @param {string} [params.bookedCoutTime]
 * @param {Date} params.actualCheckoutAt — real checkout moment (e.g. new Date())
 * @param {number} params.rentTotal — roomAmountSum (full pre-paid stay total)
 * @param {number} [params.dailyRoomRate] — category Rate for the booked room (per room per day)
 * @param {number} [params.nRooms] — room count for the booking (`nRoom` or `roomNumbers.length`)
 */
export function computeOnlineOverstayCharge({
  checkInDate,
  bookedCoutDate,
  bookedCoutTime,
  actualCheckoutAt,
  rentTotal,
  dailyRoomRate,
  nRooms,
}) {
  const checkIn = checkInDate ? new Date(checkInDate) : null;
  const rent = Number(rentTotal) || 0;

  if (!checkIn || Number.isNaN(checkIn.getTime()) || !actualCheckoutAt) {
    return {
      extraDays: 0,
      remainingDue: 0,
      bookedDays: 1,
      dailyRate: rent,
    };
  }

  const checkInMs = checkIn.getTime();
  const coutMs = parseBookedCheckoutMs(bookedCoutDate, bookedCoutTime);

  const unitRate = Number(dailyRoomRate);
  const roomCount = Math.max(1, Number(nRooms) || 1);
  const hasMoneyAnchor =
    Number.isFinite(unitRate) && unitRate > 0 && rent > 0;

  let bookedDays;
  let graceAnchorMs;

  if (hasMoneyAnchor) {
    const unitDayCharge = unitRate * roomCount;
    const prepaidSlots = Math.max(1, Math.round(rent / unitDayCharge));
    const moneyEndMs = checkInMs + prepaidSlots * BILLING_DAY_MS;
    bookedDays = prepaidSlots;
    graceAnchorMs =
      coutMs != null ? Math.max(moneyEndMs, coutMs) : moneyEndMs;
  } else {
    if (coutMs == null) {
      return {
        extraDays: 0,
        remainingDue: 0,
        bookedDays: 1,
        dailyRate: rent,
      };
    }
    graceAnchorMs = coutMs;
    const bookedMs = graceAnchorMs - checkInMs;
    bookedDays = Math.max(1, Math.ceil(bookedMs / BILLING_DAY_MS) || 1);
  }

  const dailyRate = bookedDays > 0 ? rent / bookedDays : rent;
  const graceEndMs = graceAnchorMs + GRACE_MS;
  const actualMs = actualCheckoutAt.getTime();

  if (actualMs <= graceEndMs) {
    return {
      extraDays: 0,
      remainingDue: 0,
      bookedDays,
      dailyRate,
    };
  }

  const overageMs = actualMs - graceEndMs;
  const extraDays = Math.ceil(overageMs / BILLING_DAY_MS);
  const remainingDue = Math.round(dailyRate * extraDays);

  return {
    extraDays,
    remainingDue,
    bookedDays,
    dailyRate,
  };
}

export const ONLINE_CHECKOUT_GRACE_HOURS = 2;
