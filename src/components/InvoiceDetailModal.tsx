import { useCallback, useEffect, useMemo, useState, type JSX } from 'react';
import { Modal, Button, Spinner } from 'react-bootstrap';
import type {
  HydratedInvoiceModel,
  TrackingStatus,
  RefundStatus,
} from '../models/InvoiceModel';
import { invoiceApi } from '../apis/invoiceApi';
import '../style/InvoiceDetailModal.css';

interface Props {
  show: boolean;
  onHide: () => void;
  invoiceId: string | null;
}

const STATUS_OPTS: TrackingStatus[] = [
  'pending',
  'processing',
  'shipping',
  'delivered',
  'canceled',
];

const REFUND_OPTS: RefundStatus[] = [
  'none',
  'processing',
  'succeeded',
  'failed',
];

export default function InvoiceDetailModal({
  show,
  onHide,
  invoiceId,
}: Props): JSX.Element {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [inv, setInv] = useState<HydratedInvoiceModel | null>(null);
  const [pendingStatus, setPendingStatus] = useState<TrackingStatus>('pending');

  const fetchInvoice = useCallback(async () => {
    if (!show || !invoiceId) return;

    setLoading(true);
    try {
      const res = await invoiceApi.getInvoiceById(invoiceId);
      setInv(res.data);
      setPendingStatus(res.data.status);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to load invoice detail');
    } finally {
      setLoading(false);
    }
  }, [show, invoiceId]);

  useEffect(() => {
    fetchInvoice();
  }, [fetchInvoice]);

  const onSaveStatus = async () => {
    if (!inv?._id) return;
    if (pendingStatus === inv.status) return;
    if (inv.status === 'delivered') return;

    setSaving(true);
    try {
      alert('You need backend API to update tracking status');
    } catch (err: any) {
      alert(err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const refund = useMemo(() => {
    const safe: RefundStatus = REFUND_OPTS.includes(
      inv?.refundStatus as RefundStatus,
    )
      ? (inv?.refundStatus as RefundStatus)
      : 'none';

    return {
      label: safe,
      klass: safe,
    };
  }, [inv]);

  const subtotal = useMemo(() => {
    return (
      inv?.items.reduce((acc, it) => {
        return acc + it.totalPrice;
      }, 0) || 0
    );
  }, [inv]);

  const discount = inv?.discountAmount || 0;
  const shipping = inv?.shippingFee || 0;
  const grandTotal = inv?.total ?? Math.max(0, subtotal - discount) + shipping;

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      scrollable
      className="invd-modal"
    >
      <Modal.Header closeButton>
        <div className="invd-modal-title">
          <div className="title">Invoice Detail</div>

          <div className="id-line">
            <span className="mono id">{inv?._id}</span>

            {inv && (
              <div className="badges">
                <span className={`badge ${inv.status}`}>{inv.status}</span>

                <span
                  className={`badge ${
                    inv.payment.status === 'paid' ? 'success' : 'warning'
                  }`}
                >
                  {inv.payment.status}
                </span>

                <span className={`badge ${refund.klass}`}>
                  refund: {refund.label}
                </span>
              </div>
            )}
          </div>
        </div>
      </Modal.Header>

      <Modal.Body>
        {loading ? (
          <div className="loading-wrap">
            <Spinner />
          </div>
        ) : inv ? (
          <div className="invd-grid">
            {/* LEFT SIDE */}
            <div className="invd-col">
              {/* Customer Card */}
              <div className="inv-card">
                <div className="card-hd">
                  <div className="icon-circle">👤</div>
                  <strong>Customer Info</strong>
                </div>

                <div className="card-bd">
                  <div className="kv">
                    <div className="k">Name</div>
                    <div className="v">
                      {inv.userId.fullName || inv.userId.email}
                    </div>
                  </div>

                  <div className="kv">
                    <div className="k">Payment Method</div>
                    <div className="v">{inv.payment.method}</div>
                  </div>

                  <div className="kv">
                    <div className="k">Payment Status</div>
                    <div className="v">
                      <span
                        className={`badge ${
                          inv.payment.status === 'paid' ? 'success' : 'warning'
                        }`}
                      >
                        {inv.payment.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items Card */}
              <div className="inv-card">
                <div className="card-hd">
                  <div className="icon-circle">📦</div>
                  <strong>Order Items</strong>
                </div>

                <div className="card-bd items-table-wrap">
                  <table className="items-table">
                    <thead>
                      <tr>
                        <th className="cell-left">Item</th>
                        <th>Qty</th>
                        <th>Unit</th>
                        <th className="text-end">Total</th>
                      </tr>
                    </thead>

                    <tbody>
                      {inv.items.map((it, i) => (
                        <tr key={i}>
                          <td className="cell-left">
                            <div className="item-name">{it.itemId.name}</div>
                            {it.size?.name && (
                              <div className="muted">{it.size.name}</div>
                            )}
                          </td>

                          <td>{it.quantity}</td>
                          <td>{it.unitPrice.toLocaleString()} VND</td>
                          <td className="text-end">
                            {it.totalPrice.toLocaleString()} VND
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="invd-col">
              {/* Totals */}
              <div className="inv-card totals">
                <div className="card-hd">
                  <div className="icon-circle">💰</div>
                  <strong>Payment Summary</strong>
                </div>

                <div className="card-bd">
                  <div className="kv">
                    <div className="k">Subtotal</div>
                    <div className="v">{subtotal.toLocaleString()} VND</div>
                  </div>

                  <div className="kv">
                    <div className="k">Discount</div>
                    <div className="v">-{discount.toLocaleString()} VND</div>
                  </div>

                  <div className="kv">
                    <div className="k">Shipping</div>
                    <div className="v">{shipping.toLocaleString()} VND</div>
                  </div>

                  <div className="divider" />

                  <div className="kv grand">
                    <div className="k">Grand Total</div>
                    <div className="v">{grandTotal.toLocaleString()} VND</div>
                  </div>
                </div>
              </div>

              {/* Tracking */}
              <div className="inv-card">
                <div className="card-hd">
                  <div className="icon-circle">🚚</div>
                  <strong>Tracking Status</strong>
                </div>

                <div className="card-bd">
                  <div>
                    <select
                      className="inv-select"
                      value={pendingStatus}
                      onChange={e =>
                        setPendingStatus(e.target.value as TrackingStatus)
                      }
                      disabled={inv.status === 'delivered'}
                    >
                      {STATUS_OPTS.map(s => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>No data</div>
        )}
      </Modal.Body>

      <Modal.Footer className="invd-modal-footer">
        <div />

        <div className="footer-right">
          <Button
            variant="primary"
            onClick={onSaveStatus}
            disabled={saving || loading}
          >
            {saving ? 'Saving...' : 'Save'}
          </Button>

          <Button variant="secondary" onClick={onHide}>
            Close
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
}
