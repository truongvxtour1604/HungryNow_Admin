import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  fetchDashboardInvoiceThunk,
  fetchTopSellingFoodsThunk,
  fetchOrdersAndRefundsSummaryThunk,
} from '../redux/actions/invoiceAction';
import {
  dashboardInvoiceSelector,
  topSellingFoodsSelector,
  ordersAndRefundsSummarySelector,
  dashboardLoadingSelector,
} from '../redux/reducer/invoiceReducer';
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import { Modal, Button } from 'react-bootstrap';
import dayjs from 'dayjs';
import '../style/DashBordPage.css';
import { useAppDispatch } from '../redux/hooks';

const CHART_COLORS = ['#ff9900', '#111827', '#d1d5db'];

const getDateRange = (type: string, custom: { from: string; to: string }) => {
  const now = dayjs();
  switch (type) {
    case 'today':
      return {
        from: now.startOf('day').toISOString(),
        to: now.endOf('day').toISOString(),
      };
    case 'week':
      return {
        from: now.startOf('week').toISOString(),
        to: now.endOf('week').toISOString(),
      };
    case 'month':
      return {
        from: now.startOf('month').toISOString(),
        to: now.endOf('month').toISOString(),
      };
    case 'year':
      return {
        from: now.startOf('year').toISOString(),
        to: now.endOf('year').toISOString(),
      };
    case 'custom':
      return {
        from: custom.from
          ? dayjs(custom.from).startOf('day').toISOString()
          : undefined,
        to: custom.to ? dayjs(custom.to).endOf('day').toISOString() : undefined,
      };
    default:
      return {};
  }
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: '#fff',
          padding: 8,
          border: '1px solid #e5e7eb',
          borderRadius: 6,
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: 4 }}>{label}</div>
        {payload.map((p: any, idx: number) => (
          <div key={idx} style={{ color: p.stroke }}>
            {p.name}: {Number(p.value ?? 0).toLocaleString()}
            {p.name === 'Hoàn tiền' ? '%' : ''}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const DashBordPage: React.FC = () => {
  const dispatch = useAppDispatch();

  const [dialog, setDialog] = useState({
    show: false,
    message: '',
  });

  const FILTERS = useMemo(
    () => [
      { key: 'today', label: 'Hôm nay' },
      { key: 'week', label: 'Tuần này' },
      { key: 'month', label: 'Tháng này' },
      { key: 'year', label: 'Năm này' },
      { key: 'custom', label: 'Tùy chỉnh' },
    ],
    [],
  );

  const [filter, setFilter] = useState('year');
  const [custom, setCustom] = useState({ from: '', to: '' });

  const dashboardInvoice = useSelector(dashboardInvoiceSelector);
  const topSellingFoods = useSelector(topSellingFoodsSelector);
  const ordersAndRefundsSummary = useSelector(ordersAndRefundsSummarySelector);
  const loading = useSelector(dashboardLoadingSelector);

  const { from, to } = getDateRange(filter, custom);

  useEffect(() => {
    const fetchData = async () => {
      try {
        await dispatch(fetchDashboardInvoiceThunk({ from, to })).unwrap();
        await dispatch(
          fetchTopSellingFoodsThunk({ from, to, page: 1, limit: 10 }),
        ).unwrap();
        await dispatch(
          fetchOrdersAndRefundsSummaryThunk({ from, to }),
        ).unwrap();
      } catch (err: any) {
        setDialog({
          show: true,
          message: err?.message || 'Lỗi tải dữ liệu dashboard',
        });
      }
    };
    fetchData();
  }, [dispatch, from, to]);

  const pieData = [
    { name: 'Món ăn', value: dashboardInvoice?.totalByType?.Food ?? 0 },
    { name: 'Combo', value: dashboardInvoice?.totalByType?.Combo ?? 0 },
    { name: 'Khác', value: dashboardInvoice?.totalByType?.Others ?? 0 },
  ];

  interface DailySelling {
    date: string;
    value: number;
  }

  interface DailyRefund {
    date: string;
    rate: number;
  }

  const mergedSellingData = useMemo(() => {
    const current: DailySelling[] = dashboardInvoice?.dailySelling ?? [];
    const previous: DailySelling[] =
      dashboardInvoice?.dailySellingPreviousPeriod ?? [];

    const prevMap: Record<number, number> = {};
    previous.forEach((d: DailySelling, i: number) => {
      prevMap[i] = d.value;
    });

    return current.map((d: DailySelling, idx: number) => ({
      date: d.date,
      current: d.value,
      previous: prevMap[idx] ?? 0,
    }));
  }, [dashboardInvoice]);

  const refundData = useMemo(
    () =>
      (dashboardInvoice?.dailyRefundRate ?? []).map((d: DailyRefund) => ({
        date: d.date,
        rate: Number(d.rate ?? 0),
      })),
    [dashboardInvoice],
  );

  return (
    <div className="dashboard">
      <Modal
        show={dialog.show}
        onHide={() => setDialog({ ...dialog, show: false })}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Lỗi</Modal.Title>
        </Modal.Header>
        <Modal.Body>{dialog.message}</Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setDialog({ ...dialog, show: false })}
          >
            Đóng
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="dashboard__header">
        <h2 className="dashboard__title">Thống kê</h2>
        <div className="dashboard__filters">
          {FILTERS.map(f => (
            <button
              key={f.key}
              className={`filter-btn ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
          {filter === 'custom' && (
            <div className="custom-range">
              <input
                type="date"
                value={custom.from}
                onChange={e => setCustom(c => ({ ...c, from: e.target.value }))}
              />
              <span>đến</span>
              <input
                type="date"
                value={custom.to}
                onChange={e => setCustom(c => ({ ...c, to: e.target.value }))}
              />
            </div>
          )}
        </div>
      </div>

      <div className="dashboard__grid">
        {/* Tổng thu nhập */}
        {/* ===== TOTAL INCOME - MODERN ===== */}
        <div className="card col-span-4 income-modern">
          <div className="card__header income-header">
            <span>💰 Tổng thu nhập</span>
            <span className="income-growth">
              +{dashboardInvoice?.growthRate ?? 0}%
            </span>
          </div>

          {/* BIG NUMBER */}
          <div className="income-main">
            <div className="income-value">
              {Number(dashboardInvoice?.totalIncome ?? 0).toLocaleString()} đ
            </div>
            <div className="income-sub">So với kỳ trước</div>
          </div>

          {/* MINI STATS */}
          <div className="income-stats">
            <div className="income-box">
              <span>Đơn hàng</span>
              <b>{dashboardInvoice?.totalOrders ?? 0}</b>
            </div>

            <div className="income-box">
              <span>Trung bình</span>
              <b>
                {(
                  (dashboardInvoice?.totalIncome ?? 0) /
                  (dashboardInvoice?.totalOrders || 1)
                ).toLocaleString()}
                đ
              </b>
            </div>
          </div>

          {/* PIE MINI */}
          <div className="income-pie">
            <PieChart width={140} height={140}>
              <Pie
                data={pieData}
                dataKey="value"
                innerRadius={45}
                outerRadius={60}
                stroke="none"
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i]} />
                ))}
              </Pie>
            </PieChart>
          </div>
        </div>

        {/* ===== BALANCE - MODERN ===== */}
        <div className="card col-span-4 balance-modern">
          <div className="card__header">💳 Số dư hiện tại</div>

          <div className="balance-main">
            {Number(dashboardInvoice?.totalBalance ?? 0).toLocaleString()} đ
          </div>

          {/* STATUS */}
          <div className="balance-status">
            <span className="dot" />
            Hoạt động bình thường
          </div>

          {/* QUICK INFO */}
          <div className="balance-extra">
            <div className="balance-box">
              <span>Đã rút</span>
              <b>
                {Number(dashboardInvoice?.withdrawn ?? 0).toLocaleString()}đ
              </b>
            </div>

            <div className="balance-box">
              <span>Có thể rút</span>
              <b className="green">
                {Number(dashboardInvoice?.available ?? 0).toLocaleString()}đ
              </b>
            </div>
          </div>
        </div>

        {/* Tổng hoàn tiền */}
        {/* Tổng hoàn tiền - Modern */}
        <div className="card col-span-4 refund-modern">
          <div className="card__header refund-header">
            <span>💸 Tổng hoàn tiền</span>
            <span className="refund-badge">Risk</span>
          </div>

          {/* KPI lớn */}
          <div className="refund-main">
            <div className="refund-amount">
              {Number(
                ordersAndRefundsSummary?.refundedAmount ?? 0,
              ).toLocaleString()}{' '}
              VNĐ
            </div>
            <div className="refund-sub">
              {ordersAndRefundsSummary?.refundSucceededCount ?? 0} đơn hoàn
            </div>
          </div>

          {/* Progress ratio */}
          <div className="refund-progress">
            <div className="refund-progress-bar">
              <div
                className="refund-progress-fill"
                style={{
                  width: `${Math.min(
                    ((ordersAndRefundsSummary?.refundSucceededCount ?? 0) /
                      (ordersAndRefundsSummary?.totalOrders ?? 1)) *
                      100,
                    100,
                  )}%`,
                }}
              />
            </div>
            <div className="refund-progress-label">
              {(
                ((ordersAndRefundsSummary?.refundSucceededCount ?? 0) /
                  (ordersAndRefundsSummary?.totalOrders ?? 1)) *
                100
              ).toFixed(1)}
              % đơn bị hoàn
            </div>
          </div>

          {/* Mini stats */}
          <div className="refund-extra">
            <div className="refund-box">
              <span>Trung bình / đơn</span>
              <b>
                {(
                  (ordersAndRefundsSummary?.refundedAmount ?? 0) /
                  (ordersAndRefundsSummary?.refundSucceededCount || 1)
                ).toLocaleString()}
                đ
              </b>
            </div>

            <div className="refund-box">
              <span>Trạng thái</span>
              <b className="danger">
                {((ordersAndRefundsSummary?.refundSucceededCount ?? 0) /
                  (ordersAndRefundsSummary?.totalOrders ?? 1)) *
                  100 >
                10
                  ? 'Cao'
                  : 'Ổn định'}
              </b>
            </div>
          </div>
        </div>

        {/* Bán hàng theo ngày (hiện tại vs kỳ trước) */}
        <div className="card col-span-8 card--chart">
          <div className="card__header">Thống kê</div>
          <div className="card__body">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={mergedSellingData}
                margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
              >
                {/* Gradient */}
                <defs>
                  <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff9900" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#ff9900" stopOpacity={0} />
                  </linearGradient>

                  <linearGradient
                    id="colorPrevious"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#111827" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#111827" stopOpacity={0} />
                  </linearGradient>
                </defs>

                {/* Grid nhẹ */}
                <CartesianGrid stroke="#f1f5f9" vertical={false} />

                {/* Axis */}
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={v => `${(v / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  axisLine={false}
                  tickLine={false}
                />

                {/* Tooltip đẹp */}
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ stroke: '#e5e7eb', strokeWidth: 1 }}
                />

                {/* CURRENT */}
                <Line
                  type="monotone"
                  dataKey="current"
                  name="Hiện tại"
                  stroke="#ff9900"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="current"
                  stroke="transparent"
                  fill="url(#colorCurrent)"
                />

                {/* PREVIOUS */}
                <Line
                  type="monotone"
                  dataKey="previous"
                  name="Kỳ trước"
                  stroke="#111827"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  dot={false}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="previous"
                  stroke="transparent"
                  fill="url(#colorPrevious)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tỷ lệ hoàn tiền theo ngày */}
        {/* Tỷ lệ hoàn tiền nâng cấp */}
        <div className="card col-span-4 refund-analytics">
          <div className="card__header">Tỷ lệ hoàn tiền (%)</div>

          {/* KPI */}
          <div className="refund-kpi">
            <div className="refund-kpi-value">
              {(
                refundData.reduce(
                  (sum: any, d: { rate: any }) => sum + d.rate,
                  0,
                ) / (refundData.length || 1)
              ).toFixed(1)}
              %
            </div>
            <div className="refund-kpi-label">Trung bình</div>
          </div>

          {/* MINI STATS */}
          <div className="refund-stats">
            <div className="stat-item">
              <span>Max</span>
              <b>
                {Math.max(
                  ...refundData.map((d: { rate: any }) => d.rate),
                  0,
                ).toFixed(1)}
                %
              </b>
            </div>
            <div className="stat-item">
              <span>Min</span>
              <b>
                {Math.min(
                  ...refundData.map((d: { rate: any }) => d.rate),
                  0,
                ).toFixed(1)}
                %
              </b>
            </div>
            <div className="stat-item">
              <span>Hôm nay</span>
              <b>
                {(refundData[refundData.length - 1]?.rate ?? 0).toFixed(1)}%
              </b>
            </div>
          </div>

          {/* CHART */}
          <div className="card__body">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={refundData}>
                <defs>
                  <linearGradient
                    id="refundGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />

                <Tooltip content={<CustomTooltip />} />

                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="#ef4444"
                  strokeWidth={3}
                  dot={{ r: 3 }}
                  activeDot={{ r: 6 }}
                />

                {/* Area effect */}
                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="transparent"
                  fill="url(#refundGradient)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Món bán chạy */}
        <div className="card col-span-12">
          <div className="card__header">🔥 Món bán chạy</div>

          {(topSellingFoods ?? []).length === 0 ? (
            <div className="no-data text-center py-10">
              Chưa có dữ liệu bán hàng
            </div>
          ) : (
            <div className="best-modern">
              {/* LEFT: TOP 3 */}
              <div className="best-highlight">
                {(topSellingFoods ?? []).slice(0, 3).map((item, index) => (
                  <div
                    key={index}
                    className={`highlight-card rank-${index + 1}`}
                  >
                    <div className="rank-badge">#{index + 1}</div>

                    <img src={item.image} className="highlight-img" />

                    <div className="highlight-info">
                      <div className="highlight-name">{item.name}</div>
                      <div className="highlight-sold">
                        {item.totalSold} đã bán
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* RIGHT: LIST */}
              <div className="best-list-modern">
                {(topSellingFoods ?? []).slice(0, 10).map((item, index) => {
                  const max = topSellingFoods?.[0]?.totalSold || 1;
                  const percent = (item.totalSold / max) * 100;

                  return (
                    <div key={index} className="best-row">
                      <div className="best-left">
                        <span className="best-rank">#{index + 1}</span>
                        <img src={item.image} />
                        <div>
                          <div className="best-name">{item.name}</div>
                          <div className="best-sub">
                            {item.totalSold} đã bán
                          </div>
                        </div>
                      </div>

                      <div className="best-right">
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {loading && <div className="loading-overlay">Đang tải...</div>}
    </div>
  );
};

export default DashBordPage;
