import {
  useEffect,
  useMemo,
  useState,
  type JSX,
  type ChangeEvent,
} from 'react';
import { Table, Button, Form, Spinner, Modal } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import type {
  HydratedInvoiceModel,
  RefundStatus,
  TrackingStatus,
  PaymentStatus,
  PaymentMethod,
} from '../models/InvoiceModel';
import {
  fetchInvoicesThunk,
  updateDeliveryStatusThunk,
  type UpdatableDeliveryStatus,
} from '../redux/actions/invoiceAction';
import {
  invoiceItemsSelector,
  invoiceLoadingSelector,
} from '../redux/reducer/invoiceReducer';
import InvoiceDetailModal from '../components/InvoiceDetailModal';
import '../style/InvoicesManagement.css';

interface Filters {
  paymentStatus: '' | PaymentStatus;
  deliveryStatus: '' | TrackingStatus;
  paymentMethod: '' | PaymentMethod;
  refund: '' | RefundStatus;
}

export default function InvoicesManagement(): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();

  const invoices = useSelector<RootState, HydratedInvoiceModel[]>(
    invoiceItemsSelector,
  );
  const loading = useSelector(invoiceLoadingSelector);

  const [filters, setFilters] = useState<Filters>({
    paymentStatus: '',
    deliveryStatus: '',
    paymentMethod: '',
    refund: '',
  });

  const [detailId, setDetailId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [dialog, setDialog] = useState({
    show: false,
    message: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        await dispatch(fetchInvoicesThunk()).unwrap();
      } catch (err: any) {
        setDialog({
          show: true,
          message: err?.message || 'Lỗi tải danh sách đơn hàng',
        });
      }
    };

    fetchData();
  }, [dispatch]);

  const visibleInvoices = useMemo(() => {
    return invoices.filter(inv => {
      if (
        filters.paymentStatus &&
        inv.payment?.status !== filters.paymentStatus
      )
        return false;
      if (filters.deliveryStatus && inv.status !== filters.deliveryStatus)
        return false;
      if (
        filters.paymentMethod &&
        inv.payment?.method !== filters.paymentMethod
      )
        return false;
      if (filters.refund && inv.refundStatus !== filters.refund) return false;
      return true;
    });
  }, [invoices, filters]);

  const totalInvoices = visibleInvoices.length;

  const handleFilterChange =
    (key: keyof Filters) => (e: ChangeEvent<HTMLSelectElement>) =>
      setFilters(prev => ({ ...prev, [key]: e.target.value as any }));

  const clearFilters = () =>
    setFilters({
      paymentStatus: '',
      deliveryStatus: '',
      paymentMethod: '',
      refund: '',
    });

  const handleUpdateDelivery = async (
    invoiceId: string,
    status: UpdatableDeliveryStatus,
  ) => {
    if (!status) return;

    try {
      setUpdatingId(invoiceId);

      await dispatch(
        updateDeliveryStatusThunk({
          id: invoiceId,
          status,
        }),
      ).unwrap();

      await dispatch(fetchInvoicesThunk()).unwrap();
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Lỗi cập nhật trạng thái đơn hàng',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const statusColorMap: Record<string, string> = {
    paid: 'success',
    pending: 'pending',
    processing: 'processing',
    shipping: 'shipping',
    delivered: 'delivered',
    canceled: 'canceled',
    succeeded: 'success',
    failed: 'canceled',
    none: 'muted',
  };

  const badge = (text?: string) => {
    const type = statusColorMap[text || ''] || 'muted';
    return <span className={`badge ${type}`}>{text || '—'}</span>;
  };

  return (
    <div className="invoice-page">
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

      <div className="inv-card">
        {/* HEADER */}
        <div className="inv-header">
          <div className="inv-title-wrap">
            <div className="icon-circle">🧾</div>
            <div>
              <h3 className="inv-title">Quản lý đơn hàng</h3>
              <div className="inv-sub">Tổng số đơn: {totalInvoices}</div>
            </div>
          </div>

          {loading && <Spinner animation="border" size="sm" />}
        </div>

        {/* FILTERS */}
        <div className="inv-toolbar">
          <div className="inv-filters">
            <Form.Select
              value={filters.paymentStatus}
              onChange={handleFilterChange('paymentStatus')}
            >
              <option value="">Tất cả thanh toán</option>
              <option value="pending">Chưa thanh toán</option>
              <option value="paid">Đã thanh toán</option>
            </Form.Select>

            <Form.Select
              value={filters.deliveryStatus}
              onChange={handleFilterChange('deliveryStatus')}
            >
              <option value="">Tất cả giao hàng</option>
              <option value="pending">Chờ xử lý</option>
              <option value="processing">Đang xử lý</option>
              <option value="shipping">Đang giao</option>
              <option value="delivered">Đã giao</option>
              <option value="canceled">Đã huỷ</option>
            </Form.Select>

            <Form.Select
              value={filters.paymentMethod}
              onChange={handleFilterChange('paymentMethod')}
            >
              <option value="">Tất cả phương thức</option>
              <option value="COD">COD</option>
              <option value="QRPay">QRPay</option>
              <option value="ZaloPay">ZaloPay</option>
            </Form.Select>

            <Form.Select
              value={filters.refund}
              onChange={handleFilterChange('refund')}
            >
              <option value="">Tất cả hoàn tiền</option>
              <option value="none">Không hoàn</option>
              <option value="processing">Đang xử lý</option>
              <option value="succeeded">Thành công</option>
              <option value="failed">Thất bại</option>
            </Form.Select>

            <Button onClick={clearFilters}>Xoá bộ lọc</Button>
          </div>
        </div>

        {/* TABLE */}
        <div className="inv-scroll">
          <Table className="table-modern" hover>
            <thead className="table-head">
              <tr>
                <th>#</th>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Tổng tiền</th>
                <th>Thanh toán</th>
                <th>Phương thức</th>
                <th>Hoàn tiền</th>
                <th>Trạng thái</th>
                <th className="text-end">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {visibleInvoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="empty-state">
                    Không có đơn hàng nào
                  </td>
                </tr>
              ) : (
                visibleInvoices.map((inv, idx) => (
                  <tr key={inv._id}>
                    <td>{idx + 1}</td>
                    <td className="mono">{inv._id}</td>
                    <td>{inv.userId?.fullName || inv.userId?.email}</td>
                    <td>{inv.total.toLocaleString()} VND</td>
                    <td>{badge(inv.payment?.status)}</td>
                    <td>{inv.payment?.method || '—'}</td>
                    <td>{badge(inv.refundStatus)}</td>
                    <td>{badge(inv.status)}</td>

                    <td className="text-end">
                      <div className="d-flex justify-content-end align-items-stretch gap-2">
                        <Form.Select
                          size="sm"
                          style={{ width: 100 }}
                          disabled={updatingId === inv._id}
                          defaultValue=""
                          onChange={e =>
                            handleUpdateDelivery(
                              inv._id,
                              e.target.value as UpdatableDeliveryStatus,
                            )
                          }
                        >
                          <option value="">Cập nhật</option>
                          <option value="processing">Đang xử lý</option>
                          <option value="shipping">Đang giao</option>
                          <option value="delivered">Đã giao</option>
                          <option value="canceled">Huỷ</option>
                        </Form.Select>

                        <Button
                          size="sm"
                          className="action-btn"
                          onClick={() => setDetailId(inv._id)}
                        >
                          Xem
                        </Button>

                        {updatingId === inv._id && (
                          <Spinner size="sm" animation="border" />
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      </div>

      <InvoiceDetailModal
        show={!!detailId}
        onHide={() => setDetailId(null)}
        invoiceId={detailId}
      />
    </div>
  );
}
