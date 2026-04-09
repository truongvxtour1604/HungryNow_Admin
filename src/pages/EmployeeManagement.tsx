import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { Table, Button, Form, Spinner, Modal, Row, Col } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import {
  getUsersByRoleThunk,
  toggleBlockUserThunk,
  createEmployeeThunk,
  updateEmployeeThunk,
} from '../redux/actions/userAction';
import { userSelector } from '../redux/reducer/userReducer';
import AddEmployeeModal from '../components/AddEmployeeModal';
import EditEmployeeModal from '../components/EditEmployeeModal';
import type { UserModel } from '../models/UserModel';
import '../style/EmployeeManagement.css';
import '../style/EditEmployeeModal.css';

export default function EmployeeManagement() {
  const dispatch = useDispatch<any>();
  const { usersByRole: users, loading } = useSelector(userSelector);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [showDetail, setShowDetail] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserModel | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editingUser, setEditingUser] = useState<UserModel | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [dialog, setDialog] = useState({
    show: false,
    message: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        await dispatch(getUsersByRoleThunk({ role: 'employee' })).unwrap();
      } catch (err: any) {
        setDialog({
          show: true,
          message: err?.message || 'Lỗi tải danh sách nhân viên',
        });
      }
    };

    fetchData();
  }, [dispatch]);

  const filtered = useMemo(() => {
    return (users || []).filter(u => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        u.fullName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q);

      const matchStatus =
        !statusFilter ||
        (statusFilter === 'working' ? !u.isBlocked : u.isBlocked);

      return matchSearch && matchStatus;
    });
  }, [users, search, statusFilter]);

  const handleBlock = async (user: UserModel) => {
    if (!user._id) return;

    try {
      await dispatch(
        toggleBlockUserThunk({
          userId: user._id,
          isBlocked: !user.isBlocked,
        }),
      ).unwrap();

      await dispatch(getUsersByRoleThunk({ role: 'employee' })).unwrap();
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Lỗi cập nhật trạng thái nhân viên',
      });
    }
  };

  const badge = (isBlocked?: boolean) => (
    <span className={`badge ${isBlocked ? 'canceled' : 'success'}`}>
      {isBlocked ? 'Đã nghỉ' : 'Đang làm'}
    </span>
  );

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
            <div className="icon-circle">👤</div>
            <div>
              <h3 className="inv-title">Quản lý nhân viên</h3>
              <div className="inv-sub">Tổng: {filtered.length} nhân viên</div>
            </div>
          </div>

          {loading && <Spinner size="sm" animation="border" />}
        </div>

        {/* FILTER */}
        <div className="inv-toolbar">
          <div className="inv-filters">
            <Form.Control
              placeholder="Tìm kiếm..."
              value={search}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setSearch(e.target.value)
              }
            />

            <Form.Select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="working">Đang làm</option>
              <option value="dismiss">Đã nghỉ</option>
            </Form.Select>

            <Button
              onClick={() => {
                setSearch('');
                setStatusFilter('');
              }}
            >
              Xoá lọc
            </Button>

            <Button className="action-btn" onClick={() => setShowAdd(true)}>
              + Thêm
            </Button>
          </div>
        </div>

        {/* TABLE */}
        <div className="inv-scroll">
          <Table className="table-modern" hover>
            <thead className="table-head">
              <tr>
                <th>#</th>
                <th>Tên</th>
                <th>Email</th>
                <th>Trạng thái</th>
                <th className="text-end">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-state">
                    Không có nhân viên
                  </td>
                </tr>
              ) : (
                filtered.map((u, idx) => (
                  <tr key={u._id}>
                    <td>{idx + 1}</td>
                    <td>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td>{badge(u.isBlocked)}</td>

                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2">
                        <Button
                          size="sm"
                          className="action-btn"
                          onClick={() => {
                            setSelectedUser(u);
                            setShowDetail(true);
                          }}
                        >
                          Xem
                        </Button>

                        <Button
                          size="sm"
                          className="action-btn"
                          onClick={() => {
                            setEditingUser(u);
                            setShowEdit(true);
                          }}
                        >
                          Sửa
                        </Button>

                        <Button
                          size="sm"
                          className="action-btn-toggle"
                          onClick={() => handleBlock(u)}
                        >
                          {u.isBlocked ? 'Khôi phục' : 'Đuổi'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      </div>

      {/* ADD */}
      <AddEmployeeModal
        show={showAdd}
        onClose={() => setShowAdd(false)}
        onSubmit={async data => {
          try {
            setSubmitting(true);
            await dispatch(createEmployeeThunk(data)).unwrap();
            await dispatch(getUsersByRoleThunk({ role: 'employee' })).unwrap();
            setShowAdd(false);
          } catch (err: any) {
            setDialog({
              show: true,
              message: err?.message || 'Lỗi tạo nhân viên',
            });
          } finally {
            setSubmitting(false);
          }
        }}
        submitting={submitting}
      />

      {/* EDIT */}
      {editingUser && (
        <EditEmployeeModal
          show={showEdit}
          onClose={() => setShowEdit(false)}
          employee={editingUser}
          submitting={submitting}
          onSubmit={async payload => {
            try {
              setSubmitting(true);
              await dispatch(
                updateEmployeeThunk({
                  id: editingUser._id!,
                  payload,
                }),
              ).unwrap();

              await dispatch(
                getUsersByRoleThunk({ role: 'employee' }),
              ).unwrap();
              setShowEdit(false);
            } catch (err: any) {
              setDialog({
                show: true,
                message: err?.message || 'Lỗi cập nhật nhân viên',
              });
            } finally {
              setSubmitting(false);
            }
          }}
        />
      )}

      <Modal
        show={showDetail}
        onHide={() => setShowDetail(false)}
        size="lg"
        centered
        className="emp-modal"
      >
        {/* HEADER */}
        <div className="emp-header">
          <div className="emp-header-left">
            <div className="emp-icon">👁️</div>
            <div>
              <div className="emp-title">Chi tiết nhân viên</div>
              <div className="emp-sub">Thông tin nhân viên trong hệ thống</div>
            </div>
          </div>

          <button
            className="btn-close btn-close-white"
            onClick={() => setShowDetail(false)}
          />
        </div>

        <div className="emp-body">
          <Row className="g-4">
            {/* LEFT */}
            <Col md={7}>
              <div className="emp-section">
                <Form.Group>
                  <Form.Label>Họ tên</Form.Label>
                  <Form.Control
                    value={selectedUser?.fullName || ''}
                    disabled
                    className="emp-input"
                  />
                </Form.Group>

                <Form.Group>
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    value={selectedUser?.email || ''}
                    disabled
                    className="emp-input"
                  />
                </Form.Group>

                <Row>
                  <Col>
                    <Form.Group>
                      <Form.Label>Giới tính</Form.Label>
                      <Form.Control
                        value={
                          selectedUser?.gender === 'female'
                            ? 'Nữ'
                            : selectedUser?.gender === 'other'
                              ? 'Khác'
                              : 'Nam'
                        }
                        disabled
                        className="emp-input"
                      />
                    </Form.Group>
                  </Col>

                  <Col>
                    <Form.Group>
                      <Form.Label>Ngày sinh</Form.Label>
                      <Form.Control
                        value={
                          selectedUser?.birthday
                            ? typeof selectedUser.birthday === 'string'
                              ? selectedUser.birthday.slice(0, 10)
                              : selectedUser.birthday.toISOString().slice(0, 10)
                            : ''
                        }
                        disabled
                        className="emp-input"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col>
                    <Form.Group>
                      <Form.Label>SĐT</Form.Label>
                      <Form.Control
                        value={selectedUser?.phoneNumber || ''}
                        disabled
                        className="emp-input"
                      />
                    </Form.Group>
                  </Col>

                  <Col>
                    <Form.Group>
                      <Form.Label>Trạng thái</Form.Label>
                      <Form.Control
                        value={selectedUser?.isBlocked ? 'Đã nghỉ' : 'Đang làm'}
                        disabled
                        className="emp-input"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col>
                    <Form.Group>
                      <Form.Label>Vai trò</Form.Label>
                      <Form.Control
                        value="Nhân viên"
                        disabled
                        className="emp-input"
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </div>
            </Col>

            {/* RIGHT */}
            <Col md={5}>
              <div className="emp-upload">
                <div className="emp-upload-title">Ảnh đại diện</div>

                <div className="emp-avatar-box circle">
                  {selectedUser?.image ? (
                    <img src={selectedUser.image} />
                  ) : (
                    <div className="emp-empty">
                      <div className="emp-empty-icon">📷</div>
                      <span>Chưa có ảnh</span>
                    </div>
                  )}
                </div>

                {/* STATUS BADGE */}
                <div
                  className={`emp-status ${selectedUser?.isBlocked ? 'off' : 'on'}`}
                >
                  {selectedUser?.isBlocked ? 'Đã nghỉ việc' : 'Đang làm việc'}
                </div>
              </div>
            </Col>
          </Row>
        </div>

        {/* FOOTER */}
        <div className="emp-footer">
          <Button className="emp-cancel" onClick={() => setShowDetail(false)}>
            Đóng
          </Button>
        </div>
      </Modal>
    </div>
  );
}
