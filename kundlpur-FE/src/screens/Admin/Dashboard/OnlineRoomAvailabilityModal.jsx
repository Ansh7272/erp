import React, { useState, useEffect, useCallback } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import PrintIcon from '@mui/icons-material/Print';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Moment from 'moment-js';
import moment from 'moment';
import { serverInstance } from '../../../API/ServerInstance';

const STATUS_COLORS = {
  booked: { bg: '#ffcdd2', label: '#c62828', text: 'Booked' },
  held: { bg: '#fff9c4', label: '#f57f17', text: 'Held' },
  available: { bg: '#c8e6c9', label: '#2e7d32', text: 'Available' },
};

const CELL_SX = {
  fontSize: '0.78rem',
  padding: '4px 8px',
  whiteSpace: 'nowrap',
};

const HEAD_SX = {
  ...CELL_SX,
  fontWeight: 700,
  background: '#f5f5f5',
};

const formatDate = (val) => {
  if (!val) return '—';
  const d = Moment(val);
  return d.isValid() ? d.format('DD-MM-YYYY') : '—';
};

const formatTime = (val) => {
  if (!val) return '';
  const t = moment(val, ['HH:mm:ss', 'H:mm:ss', 'HH:mm'], true);
  return t.isValid() ? t.format('HH:mm') : '';
};

/** Room numbers with an active check-in booked as online (modeOfBooking === 2). */
const getOnlineBookedRoomNos = (dh) =>
  dh.rooms
    .filter(
      (r) =>
        r.status === 'booked' && Number(r.booking?.modeOfBooking) === 2,
    )
    .map((r) => r.roomNo)
    .sort((a, b) => Number(a) - Number(b));

const OnlineRoomAvailabilityModal = ({ open, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    moment().format('YYYY-MM-DD'),
  );
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchReport = useCallback((dateStr) => {
    setLoading(true);
    setReportData(null);
    const url = dateStr
      ? `room/online-room-availability?date=${dateStr}`
      : 'room/online-room-availability';

    serverInstance(url, 'get')
      .then((res) => {
        const payload = res?.data?.data ?? res?.data ?? null;
        setReportData(payload);
      })
      .catch((err) => {
        console.error('[RoomAvailability] fetch error:', err);
        setReportData(null);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (open) {
      fetchReport(selectedDate);
    }
  }, [open, fetchReport, selectedDate]);

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
  };

  const handlePrint = () => {
    if (!reportData?.dharamsalas?.length) return;

    const displayDate = moment(selectedDate, 'YYYY-MM-DD').format('DD-MM-YYYY');
    const dhs = reportData.dharamsalas;

    const stats = dhs.reduce(
      (a, d) => ({
        total: a.total + d.totalRooms,
        booked: a.booked + d.bookedCount,
        held: a.held + d.heldCount,
        available: a.available + d.availableCount,
      }),
      { total: 0, booked: 0, held: 0, available: 0 },
    );

    const statusLabel = (s) =>
      s === 'booked' ? 'Booked' : s === 'held' ? 'Held' : 'Available';
    const statusBg = (s) =>
      s === 'booked' ? '#ffcdd2' : s === 'held' ? '#fff9c4' : '#c8e6c9';
    const modeLabel = (m) => (m === 2 ? 'Online' : 'Offline');

    const fmtDt = (v) => {
      if (!v) return '—';
      const d = Moment(v);
      return d.isValid() ? d.format('DD-MM-YYYY') : '—';
    };
    const fmtTm = (v) => {
      if (!v) return '';
      const t = moment(v, ['HH:mm:ss', 'H:mm:ss', 'HH:mm'], true);
      return t.isValid() ? t.format('HH:mm') : '';
    };

    let dharamsalaHtml = '';

    for (const dh of dhs) {
      const rooms =
        filterStatus === 'all'
          ? dh.rooms
          : dh.rooms.filter((r) => r.status === filterStatus);
      if (rooms.length === 0 && filterStatus !== 'all') continue;

      const availNums = dh.rooms
        .filter((r) => r.status === 'available')
        .map((r) => r.roomNo)
        .sort((a, b) => Number(a) - Number(b));
      const onlineBookedNums = getOnlineBookedRoomNos(dh);

      dharamsalaHtml += `
        <div style="margin-bottom:18px;">
          <div style="background:#f5f5f5;padding:8px 12px;border:1px solid #ddd;border-bottom:none;font-weight:700;font-size:13px;display:flex;justify-content:space-between;align-items:center;">
            <span>${dh.name}</span>
            <span style="font-weight:400;font-size:12px;">
              Total: ${dh.totalRooms} &nbsp;|&nbsp;
              <span style="color:#c62828;">Booked: ${dh.bookedCount}</span> &nbsp;|&nbsp;
              <span style="color:#2e7d32;">Available: ${dh.availableCount}</span>
              ${dh.heldCount > 0 ? ` &nbsp;|&nbsp; <span style="color:#f57f17;">Held: ${dh.heldCount}</span>` : ''}
            </span>
          </div>
          ${
            availNums.length > 0
              ? `<div style="background:#e8f5e9;padding:6px 12px;border:1px solid #c8e6c9;${
                  onlineBookedNums.length > 0 ? 'border-bottom:none;' : ''
                }font-size:12px;">
                  <b style="color:#2e7d32;">Available Rooms:</b>&nbsp;
                  ${availNums.join(', ')}
                </div>`
              : ''
          }
          ${
            onlineBookedNums.length > 0
              ? `<div style="background:#ffebee;padding:6px 12px;border:1px solid #ffcdd2;border-bottom:none;font-size:12px;">
                  <b style="color:#c62828;">Booked (Online):</b>&nbsp;
                  ${onlineBookedNums.join(', ')}
                </div>`
              : ''
          }
          <table style="width:100%;border-collapse:collapse;font-size:11px;">
            <thead>
              <tr style="background:#f5f5f5;">
                <th style="border:1px solid #ddd;padding:4px 6px;text-align:left;">Room No</th>
                <th style="border:1px solid #ddd;padding:4px 6px;text-align:left;">Rate (₹)</th>
                <th style="border:1px solid #ddd;padding:4px 6px;text-align:left;">Status</th>
                <th style="border:1px solid #ddd;padding:4px 6px;text-align:left;">Guest</th>
                <th style="border:1px solid #ddd;padding:4px 6px;text-align:left;">Contact</th>
                <th style="border:1px solid #ddd;padding:4px 6px;text-align:left;">Booking ID</th>
                <th style="border:1px solid #ddd;padding:4px 6px;text-align:left;">Check-In</th>
                <th style="border:1px solid #ddd;padding:4px 6px;text-align:left;">Check-Out</th>
                <th style="border:1px solid #ddd;padding:4px 6px;text-align:left;">Mode</th>
              </tr>
            </thead>
            <tbody>
              ${rooms
                .map(
                  (r) => `
                <tr style="background:${statusBg(r.status)}55;">
                  <td style="border:1px solid #ddd;padding:3px 6px;font-weight:700;">${r.roomNo}</td>
                  <td style="border:1px solid #ddd;padding:3px 6px;">${r.rate ?? '—'}</td>
                  <td style="border:1px solid #ddd;padding:3px 6px;">${statusLabel(r.status)}</td>
                  <td style="border:1px solid #ddd;padding:3px 6px;">${r.booking?.guest ?? '—'}</td>
                  <td style="border:1px solid #ddd;padding:3px 6px;">${r.booking?.contactNo ?? '—'}</td>
                  <td style="border:1px solid #ddd;padding:3px 6px;">${r.booking?.booking_id ?? '—'}</td>
                  <td style="border:1px solid #ddd;padding:3px 6px;">${r.booking ? `${fmtDt(r.booking.checkIn)} ${fmtTm(r.booking.checkInTime)}` : '—'}</td>
                  <td style="border:1px solid #ddd;padding:3px 6px;">${r.booking ? `${fmtDt(r.booking.checkOut)} ${fmtTm(r.booking.checkOutTime)}` : '—'}</td>
                  <td style="border:1px solid #ddd;padding:3px 6px;">${r.booking ? modeLabel(r.booking.modeOfBooking) : '—'}</td>
                </tr>`,
                )
                .join('')}
            </tbody>
          </table>
        </div>`;
    }

    const html = `<!DOCTYPE html>
<html>
<head>
  <title>Room Availability Report - ${displayDate}</title>
  <style>
    @media print {
      body { margin: 0; padding: 10px; }
      .no-print { display: none !important; }
      table { page-break-inside: auto; }
      tr { page-break-inside: avoid; }
    }
    body { font-family: Arial, Helvetica, sans-serif; font-size: 12px; color: #333; }
  </style>
</head>
<body>
  <div style="text-align:center;margin-bottom:16px;">
    <h2 style="margin:0 0 4px 0;">Room Availability Report</h2>
    <p style="margin:0;font-size:13px;color:#555;">Date: ${displayDate}</p>
    <p style="margin:4px 0 0 0;font-size:12px;">
      Total: ${stats.total} &nbsp;|&nbsp;
      <span style="color:#c62828;">Booked: ${stats.booked}</span> &nbsp;|&nbsp;
      <span style="color:#f57f17;">Held: ${stats.held}</span> &nbsp;|&nbsp;
      <span style="color:#2e7d32;">Available: ${stats.available}</span>
    </p>
  </div>
  ${dharamsalaHtml}
  <script>window.onload=function(){window.print();}</script>
</body>
</html>`;

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
    }
  };

  const dharamsalas = reportData?.dharamsalas ?? [];

  const totalStats = dharamsalas.reduce(
    (acc, dh) => ({
      total: acc.total + dh.totalRooms,
      booked: acc.booked + dh.bookedCount,
      held: acc.held + dh.heldCount,
      available: acc.available + dh.availableCount,
    }),
    { total: 0, booked: 0, held: 0, available: 0 },
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{ sx: { minHeight: '60vh', maxHeight: '90vh' } }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#1565c0',
          color: '#fff',
          py: 1.2,
          px: 2,
        }}
      >
        <span style={{ fontWeight: 700, fontSize: '1rem' }}>
          Room Availability Report
        </span>
        <IconButton onClick={onClose} sx={{ color: '#fff' }} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: '16px !important', px: 2, pb: 2 }}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            alignItems: 'center',
            mb: 2,
          }}
        >
          <TextField
            label="Select Date"
            type="date"
            size="small"
            value={selectedDate}
            onChange={handleDateChange}
            InputLabelProps={{ shrink: true }}
            sx={{ width: 200 }}
          />

          <Box sx={{ display: 'flex', gap: 1 }}>
            {['all', 'booked', 'available', 'held'].map((st) => (
              <Chip
                key={st}
                label={st === 'all' ? 'All' : STATUS_COLORS[st]?.text ?? st}
                size="small"
                variant={filterStatus === st ? 'filled' : 'outlined'}
                onClick={() => setFilterStatus(st)}
                sx={{
                  cursor: 'pointer',
                  fontWeight: filterStatus === st ? 700 : 400,
                  ...(filterStatus === st && st !== 'all'
                    ? {
                        backgroundColor: STATUS_COLORS[st]?.bg,
                        color: STATUS_COLORS[st]?.label,
                      }
                    : {}),
                }}
              />
            ))}
          </Box>

          {!loading && reportData && (
            <Box
              sx={{
                ml: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                fontSize: '0.85rem',
              }}
            >
              <span>
                <b>Total:</b> {totalStats.total}
              </span>
              <span style={{ color: '#c62828' }}>
                <b>Booked:</b> {totalStats.booked}
              </span>
              <span style={{ color: '#f57f17' }}>
                <b>Held:</b> {totalStats.held}
              </span>
              <span style={{ color: '#2e7d32' }}>
                <b>Available:</b> {totalStats.available}
              </span>
              <Button
                variant="outlined"
                size="small"
                startIcon={<PrintIcon />}
                onClick={handlePrint}
                sx={{
                  ml: 1,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                }}
              >
                Print
              </Button>
            </Box>
          )}
        </Box>

        {loading && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              py: 8,
            }}
          >
            <CircularProgress />
          </Box>
        )}

        {!loading && !reportData && (
          <Typography
            sx={{ textAlign: 'center', py: 6, color: '#999' }}
          >
            No data available
          </Typography>
        )}

        {!loading &&
          dharamsalas.map((dh) => {
            const filteredRooms =
              filterStatus === 'all'
                ? dh.rooms
                : dh.rooms.filter((r) => r.status === filterStatus);

            if (filteredRooms.length === 0 && filterStatus !== 'all') {
              return null;
            }

            return (
              <Accordion
                key={dh.dharmasala_id}
                defaultExpanded={dharamsalas.length <= 4}
                sx={{ mb: 0.5 }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  sx={{ background: '#f5f5f5', minHeight: 42 }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      width: '100%',
                    }}
                  >
                    <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>
                      {dh.name}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, ml: 'auto', mr: 2 }}>
                      <Chip
                        label={`${dh.totalRooms} Total`}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={`${dh.bookedCount} Booked`}
                        size="small"
                        sx={{
                          backgroundColor: STATUS_COLORS.booked.bg,
                          color: STATUS_COLORS.booked.label,
                        }}
                      />
                      <Chip
                        label={`${dh.availableCount} Available`}
                        size="small"
                        sx={{
                          backgroundColor: STATUS_COLORS.available.bg,
                          color: STATUS_COLORS.available.label,
                        }}
                      />
                      {dh.heldCount > 0 && (
                        <Chip
                          label={`${dh.heldCount} Held`}
                          size="small"
                          sx={{
                            backgroundColor: STATUS_COLORS.held.bg,
                            color: STATUS_COLORS.held.label,
                          }}
                        />
                      )}
                    </Box>
                  </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 0 }}>
                  {(() => {
                    const availRooms = dh.rooms
                      .filter((r) => r.status === 'available')
                      .map((r) => r.roomNo)
                      .sort((a, b) => Number(a) - Number(b));
                    const onlineBookedRooms = getOnlineBookedRoomNos(dh);
                    if (availRooms.length === 0 && onlineBookedRooms.length === 0) {
                      return null;
                    }
                    return (
                      <Box>
                        {availRooms.length > 0 && (
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              px: 1.5,
                              py: 1,
                              background: '#e8f5e9',
                              borderBottom:
                                onlineBookedRooms.length > 0
                                  ? 'none'
                                  : '1px solid #c8e6c9',
                              flexWrap: 'wrap',
                            }}
                          >
                            <Typography
                              sx={{
                                fontWeight: 700,
                                fontSize: '0.8rem',
                                color: '#2e7d32',
                                mr: 0.5,
                              }}
                            >
                              Available Rooms:
                            </Typography>
                            {availRooms.map((rn) => (
                              <Chip
                                key={rn}
                                label={rn}
                                size="small"
                                sx={{
                                  backgroundColor: '#c8e6c9',
                                  color: '#1b5e20',
                                  fontWeight: 600,
                                  fontSize: '0.75rem',
                                  height: 24,
                                }}
                              />
                            ))}
                          </Box>
                        )}
                        {onlineBookedRooms.length > 0 && (
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              px: 1.5,
                              py: 1,
                              background: '#ffebee',
                              borderBottom: '1px solid #ffcdd2',
                              flexWrap: 'wrap',
                            }}
                          >
                            <Typography
                              sx={{
                                fontWeight: 700,
                                fontSize: '0.8rem',
                                color: '#c62828',
                                mr: 0.5,
                              }}
                            >
                              Booked (Online):
                            </Typography>
                            {onlineBookedRooms.map((rn) => (
                              <Chip
                                key={rn}
                                label={rn}
                                size="small"
                                sx={{
                                  backgroundColor: '#ffcdd2',
                                  color: '#b71c1c',
                                  fontWeight: 600,
                                  fontSize: '0.75rem',
                                  height: 24,
                                }}
                              />
                            ))}
                          </Box>
                        )}
                      </Box>
                    );
                  })()}
                  <Box sx={{ overflowX: 'auto' }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={HEAD_SX}>Room No</TableCell>
                          <TableCell sx={HEAD_SX}>Rate (₹)</TableCell>
                          <TableCell sx={HEAD_SX}>Status</TableCell>
                          <TableCell sx={HEAD_SX}>Guest</TableCell>
                          <TableCell sx={HEAD_SX}>Contact</TableCell>
                          <TableCell sx={HEAD_SX}>Booking ID</TableCell>
                          <TableCell sx={HEAD_SX}>Check-In</TableCell>
                          <TableCell sx={HEAD_SX}>Check-Out</TableCell>
                          <TableCell sx={HEAD_SX}>Mode</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredRooms.map((room) => {
                          const sc = STATUS_COLORS[room.status] ?? STATUS_COLORS.available;
                          const bk = room.booking;
                          return (
                            <TableRow
                              key={room.roomNo}
                              sx={{ backgroundColor: sc.bg + '55' }}
                            >
                              <TableCell sx={CELL_SX}>
                                <b>{room.roomNo}</b>
                              </TableCell>
                              <TableCell sx={CELL_SX}>
                                {room.rate ?? '—'}
                              </TableCell>
                              <TableCell sx={CELL_SX}>
                                <Chip
                                  label={sc.text}
                                  size="small"
                                  sx={{
                                    backgroundColor: sc.bg,
                                    color: sc.label,
                                    fontWeight: 600,
                                    fontSize: '0.72rem',
                                    height: 22,
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={CELL_SX}>
                                {bk?.guest ?? '—'}
                              </TableCell>
                              <TableCell sx={CELL_SX}>
                                {bk?.contactNo ?? '—'}
                              </TableCell>
                              <TableCell sx={CELL_SX}>
                                {bk?.booking_id ?? '—'}
                              </TableCell>
                              <TableCell sx={CELL_SX}>
                                <Tooltip
                                  title={
                                    bk
                                      ? `${formatDate(bk.checkIn)} ${formatTime(bk.checkInTime)}`
                                      : ''
                                  }
                                  arrow
                                >
                                  <span>
                                    {bk
                                      ? `${formatDate(bk.checkIn)} ${formatTime(bk.checkInTime)}`
                                      : '—'}
                                  </span>
                                </Tooltip>
                              </TableCell>
                              <TableCell sx={CELL_SX}>
                                <Tooltip
                                  title={
                                    bk
                                      ? `${formatDate(bk.checkOut)} ${formatTime(bk.checkOutTime)}`
                                      : ''
                                  }
                                  arrow
                                >
                                  <span>
                                    {bk
                                      ? `${formatDate(bk.checkOut)} ${formatTime(bk.checkOutTime)}`
                                      : '—'}
                                  </span>
                                </Tooltip>
                              </TableCell>
                              <TableCell sx={CELL_SX}>
                                {bk
                                  ? bk.modeOfBooking === 2
                                    ? 'Online'
                                    : 'Offline'
                                  : '—'}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                        {filteredRooms.length === 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={9}
                              sx={{ textAlign: 'center', py: 3, color: '#999' }}
                            >
                              No rooms match the selected filter
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </Box>
                </AccordionDetails>
              </Accordion>
            );
          })}
      </DialogContent>
    </Dialog>
  );
};

export default OnlineRoomAvailabilityModal;
