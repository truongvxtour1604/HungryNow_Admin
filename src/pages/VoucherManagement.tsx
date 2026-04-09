import {
  useEffect,
  useMemo,
  useState,
  type JSX,
  type ChangeEvent,
} from 'react';
import { Table, Button, Form, Spinner, Modal } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../redux/store';
import {
  fetchVouchersThunk,
  createVoucherThunk,
  updateVoucherThunk,
  deleteVoucherThunk,
} from '../redux/actions/voucherAction';
import {
  voucherSelector,
  voucherLoadingSelector,
} from '../redux/reducer/voucherReducer';
import type { VoucherModel } from '../models/VoucherModel';
import '../style/VoucherManagement.css';

export default function VoucherManagement(): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();

  const { items: vouchers } = useSelector(voucherSelector) as {
    items: VoucherModel[];
  };

  const loading = useSelector(voucherLoadingSelector);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loyalFilter, setLoyalFilter] = useState('');

  const [editing, setEditing] = useState<VoucherModel | null>(null);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState<any>({});

  const [dialog, setDialog] = useState({
    show: false,
    message: '',
  });

  const [confirm, setConfirm] = useState({
    show: false,
    id: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        await dispatch(fetchVouchersThunk()).unwrap();
      } catch (err: any) {
        setDialog({
          show: true,
          message: err?.message || 'Lỗi tải danh sách voucher',
        });
      }
    };

    fetchData();
  }, [dispatch]);

  const now = new Date();

  const getVoucherStatus = (v: VoucherModel) => {
    const expired = new Date(v.expirationDate) < now;

    if (expired) return 'expired';

    if (v.totalUsageLimit && v.usedCount && v.usedCount >= v.totalUsageLimit) {
      return 'limit';
    }

    return 'active';
  };

  const visibleVouchers = useMemo(() => {
    return vouchers.filter(v => {
      if (search && !v.title.toLowerCase().includes(search.toLowerCase()))
        return false;

      if (typeFilter && v.type !== typeFilter) return false;

      if (loyalFilter === 'true' && !v.isForLoyalCustomer) return false;
      if (loyalFilter === 'false' && v.isForLoyalCustomer) return false;

      return true;
    });
  }, [vouchers, search, typeFilter, loyalFilter]);

  const totalVouchers = visibleVouchers.length;

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('');
    setLoyalFilter('');
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: '',
      description: '',
      type: 'percentage',
      discountValue: 0,
      expirationDate: '',
      isForLoyalCustomer: false,
    });
    setShowModal(true);
  };

  const openEdit = (v: VoucherModel) => {
    setEditing(v);
    setForm({
      ...v,
      expirationDate: v.expirationDate?.slice(0, 10),
    });
    setShowModal(true);
  };

  const handleSubmit = async () => {
    const payload = {
      ...form,
      title: form.title.trim().toLowerCase(),
      expirationDate: new Date(form.expirationDate),
    };

    try {
      if (editing) {
        await dispatch(
          updateVoucherThunk({ id: editing._id, data: payload }),
        ).unwrap();
      } else {
        await dispatch(createVoucherThunk(payload)).unwrap();
      }

      await dispatch(fetchVouchersThunk()).unwrap();
      setShowModal(false);
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Lỗi lưu voucher',
      });
    }
  };

  const onDelete = (id: string) => {
    setConfirm({ show: true, id });
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteVoucherThunk(confirm.id)).unwrap();
      await dispatch(fetchVouchersThunk()).unwrap();
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Xoá voucher thất bại',
      });
    } finally {
      setConfirm({ show: false, id: '' });
    }
  };

  const badge = (text?: string, variant?: string) => {
    return <span className={`badge ${variant || 'muted'}`}>{text || '—'}</span>;
  };

  return (
    <div className="voucher-page">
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

      {/* CONFIRM DELETE */}
      <Modal
        show={confirm.show}
        onHide={() => setConfirm({ show: false, id: '' })}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Xác nhận</Modal.Title>
        </Modal.Header>
        <Modal.Body>Bạn có chắc muốn xoá voucher này?</Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setConfirm({ show: false, id: '' })}
          >
            Huỷ
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Xoá
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="vou-card">
        <div className="vou-header">
          <div className="vou-title-wrap">
            <div className="icon-circle">🎟</div>
            <div>
              <h3 className="vou-title">Quản lý Voucher</h3>
              <div className="vou-sub">Tổng số voucher: {totalVouchers}</div>
            </div>
          </div>

          <Button className="action-btn" onClick={openCreate}>
            + Thêm voucher
          </Button>
        </div>

        {/* FILTER */}
        <div className="vou-toolbar">
          <div className="vou-filters">
            <Form.Control
              placeholder="Tìm theo tiêu đề..."
              value={search}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setSearch(e.target.value)
              }
            />

            <Form.Select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
            >
              <option value="">Tất cả loại</option>
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed</option>
              <option value="freeShipping">Free Ship</option>
              <option value="firstOrder">First Order</option>
              <option value="special">Special</option>
            </Form.Select>

            <Form.Select
              value={loyalFilter}
              onChange={e => setLoyalFilter(e.target.value)}
            >
              <option value="">Tất cả khách</option>
              <option value="true">Loyal</option>
              <option value="false">Thường</option>
            </Form.Select>

            <Button onClick={clearFilters}>Xoá bộ lọc</Button>
          </div>
        </div>

        {/* TABLE */}
        <div className="vou-scroll">
          <Table className="table-modern" hover>
            <thead className="table-head">
              <tr>
                <th>#</th>
                <th>Tiêu đề</th>
                <th>Loại</th>
                <th>Giảm giá</th>
                <th>Điều kiện</th>
                <th>Usage</th>
                <th>Đối tượng</th>
                <th>Trạng thái</th>
                <th>Hết hạn</th>
                <th className="text-end">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {visibleVouchers.length === 0 ? (
                <tr>
                  <td colSpan={10} className="empty-state">
                    Không có voucher nào
                  </td>
                </tr>
              ) : (
                visibleVouchers.map((v, idx) => {
                  const status = getVoucherStatus(v);

                  const usagePercent =
                    v.totalUsageLimit && v.usedCount
                      ? Math.min(
                          100,
                          Math.round((v.usedCount / v.totalUsageLimit) * 100),
                        )
                      : 0;

                  return (
                    <tr key={v._id}>
                      <td>{idx + 1}</td>

                      <td>
                        <div className="fw-semibold">{v.title}</div>
                        {v.description && (
                          <div className="text-muted small">
                            {v.description}
                          </div>
                        )}
                      </td>

                      <td>{badge(v.type, v.type)}</td>

                      <td>
                        {v.type === 'percentage'
                          ? `${v.discountValue}%`
                          : `${v.discountValue.toLocaleString()} VND`}
                      </td>

                      <td>
                        {v.minimumOrderValue
                          ? `Từ ${v.minimumOrderValue.toLocaleString()}`
                          : '—'}
                      </td>

                      <td>
                        {v.totalUsageLimit ? (
                          <>
                            <div className="small">
                              {v.usedCount || 0}/{v.totalUsageLimit}
                            </div>
                            <div className="vou-progress">
                              <div
                                className="vou-progress-bar"
                                style={{
                                  width: `${usagePercent}%`,
                                  background:
                                    usagePercent > 80 ? '#dc2626' : '#2563eb',
                                }}
                              />
                            </div>
                          </>
                        ) : (
                          'Không giới hạn'
                        )}
                      </td>

                      <td>
                        {v.isForLoyalCustomer
                          ? badge('Loyal', 'success')
                          : badge('Tất cả', 'muted')}
                      </td>

                      <td>{badge(status, status)}</td>

                      <td>{new Date(v.expirationDate).toLocaleDateString()}</td>

                      <td className="text-end">
                        <div className="d-flex justify-content-end gap-2">
                          <Button
                            size="sm"
                            className="action-btn"
                            onClick={() => openEdit(v)}
                          >
                            Sửa
                          </Button>
                          <Button
                            size="sm"
                            className="action-btn-toggle"
                            onClick={() => onDelete(v._id)}
                          >
                            Xoá
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </Table>
        </div>

        {loading && (
          <div className="px-3 pb-3">
            <Spinner animation="border" size="sm" />
          </div>
        )}
      </div>

      {/* MODAL */}
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        centered
        size="xl"
        className="voucher-modal-modern"
      >
        <Modal.Header closeButton className="modern-header">
          <div>
            <h4 className="modern-title">
              {editing ? 'Chỉnh sửa Voucher' : 'Tạo Voucher mới'}
            </h4>
            <div className="modern-sub">
              Thiết lập thông tin và điều kiện áp dụng
            </div>
          </div>
        </Modal.Header>

        <Modal.Body>
          <div className="modern-layout">
            {/* LEFT SIDE - FORM */}
            <div className="modern-form">
              <Form.Group className="mb-4">
                <Form.Label>Tiêu đề</Form.Label>
                <Form.Control
                  className="modern-input"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="VD: Giảm 20% cho đơn từ 200k - 1 triệu"
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Mô tả</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  className="modern-input"
                  value={form.description}
                  onChange={e =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Mô tả ngắn về voucher..."
                />
              </Form.Group>

              <div className="modern-grid">
                <Form.Group>
                  <Form.Label>Loại</Form.Label>
                  <Form.Select
                    className="modern-input"
                    value={form.type}
                    onChange={e => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="percentage">Giảm %</option>
                    <option value="fixed">Giảm tiền</option>
                    <option value="freeShipping">Free Ship</option>
                    <option value="firstOrder">Đơn đầu</option>
                    <option value="special">Đặc biệt</option>
                  </Form.Select>
                </Form.Group>

                <Form.Group>
                  <Form.Label>Giá trị giảm</Form.Label>
                  <Form.Control
                    type="number"
                    className="modern-input"
                    value={form.discountValue}
                    onChange={e =>
                      setForm({
                        ...form,
                        discountValue: Number(e.target.value),
                      })
                    }
                  />
                </Form.Group>
              </div>

              {/* RANGE */}
              <div className="modern-range">
                <div className="range-label">Khoảng giá trị đơn áp dụng</div>

                <div className="range-inputs">
                  <Form.Control
                    type="number"
                    placeholder="Tối thiểu"
                    className="modern-input"
                    value={form.minimumOrderValue ?? ''}
                    onChange={e =>
                      setForm({
                        ...form,
                        minimumOrderValue: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />

                  <div className="range-divider">→</div>

                  <Form.Control
                    type="number"
                    placeholder="Tối đa"
                    className="modern-input"
                    value={form.maxOrderValue ?? ''}
                    onChange={e =>
                      setForm({
                        ...form,
                        maxOrderValue: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </div>

                <div className="range-hint-modern">
                  Chỉ áp dụng khi đơn hàng nằm trong khoảng này
                </div>
              </div>

              <div className="modern-grid mt-4">
                <Form.Group>
                  <Form.Label>Hết hạn</Form.Label>
                  <Form.Control
                    type="date"
                    className="modern-input"
                    value={form.expirationDate}
                    onChange={e =>
                      setForm({
                        ...form,
                        expirationDate: e.target.value,
                      })
                    }
                  />
                </Form.Group>

                <Form.Group>
                  <Form.Label>Giới hạn tổng lượt</Form.Label>
                  <Form.Control
                    type="number"
                    className="modern-input"
                    value={form.totalUsageLimit ?? ''}
                    onChange={e =>
                      setForm({
                        ...form,
                        totalUsageLimit: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </Form.Group>
              </div>

              <Form.Check
                type="switch"
                label="Chỉ dành cho khách hàng Loyal"
                className="mt-4"
                checked={form.isForLoyalCustomer || false}
                onChange={e =>
                  setForm({
                    ...form,
                    isForLoyalCustomer: e.target.checked,
                  })
                }
              />
            </div>

            {/* RIGHT SIDE - PREVIEW */}
            <div className="modern-preview">
              <div className="preview-card-modern">
                <div className="preview-badge">VOUCHER</div>

                <div className="preview-title-modern">
                  {form.title || 'Tên voucher'}
                </div>

                <div className="preview-desc-modern">
                  {form.description || 'Mô tả voucher'}
                </div>

                <div className="preview-discount-modern">
                  {form.type === 'percentage'
                    ? `${form.discountValue || 0}%`
                    : `${(form.discountValue || 0).toLocaleString()}đ`}
                </div>

                <div className="preview-range-modern">
                  {form.minimumOrderValue || form.maxOrderValue
                    ? `${form.minimumOrderValue?.toLocaleString() || 0}đ 
                 - 
                 ${form.maxOrderValue?.toLocaleString() || '∞'}đ`
                    : 'Không giới hạn đơn'}
                </div>
              </div>
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer className="modern-footer">
          <Button
            className="btn-cancel-modern"
            onClick={() => setShowModal(false)}
          >
            Huỷ
          </Button>

          <Button className="btn-primary-modern" onClick={handleSubmit}>
            {editing ? 'Cập nhật' : 'Tạo Voucher'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
