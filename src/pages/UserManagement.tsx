import {
  useEffect,
  useMemo,
  useState,
  type JSX,
  type ChangeEvent,
} from 'react';
import {
  Table,
  Button,
  Form,
  Spinner,
  Modal,
  Row,
  Col,
  InputGroup,
} from 'react-bootstrap';
import { userApi } from '../apis/userApi';
import { invoiceApi } from '../apis/invoiceApi';
import type { UserModel } from '../models/UserModel';
import '../style/UserManagement.css';

type UserWithOrders = UserModel & {
  numberOfOrders: number;
};

export default function UserManagement(): JSX.Element {
  const [users, setUsers] = useState<UserWithOrders[]>([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithOrders | null>(null);

  const [dialog, setDialog] = useState({
    show: false,
    message: '',
  });

  const fetchUsers = async () => {
    setLoading(true);

    try {
      const res = await userApi.getUsersByRole('user');
      const list: UserModel[] = Array.isArray(res?.data) ? res.data : [];

      const invoiceRes = await invoiceApi.getInvoices({
        deliveryStatus: 'delivered',
      });

      const invoices = invoiceRes?.data ?? [];

      const orderMap: Record<string, number> = {};

      invoices.forEach((inv: any) => {
        const id = inv.userId?._id || inv.userId;
        if (!id) return;

        orderMap[id] = (orderMap[id] || 0) + 1;
      });

      const updated: UserWithOrders[] = list.map(u => ({
        ...u,
        numberOfOrders: u._id && orderMap[u._id] ? orderMap[u._id] : 0,
      }));

      setUsers(updated);
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Lấy danh sách người dùng thất bại',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    let arr = [...users];

    if (search) {
      const q = search.toLowerCase();

      arr = arr.filter(
        u =>
          u.fullName?.toLowerCase().includes(q) ||
          u.phoneNumber?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q),
      );
    }

    if (statusFilter !== 'all') {
      if (statusFilter === 'blocked') arr = arr.filter(u => u.isBlocked);
      if (statusFilter === 'loyal') arr = arr.filter(u => u.isLoyalCustomer);
      if (statusFilter === 'normal')
        arr = arr.filter(u => !u.isBlocked && !u.isLoyalCustomer);
    }

    return arr;
  }, [users, search, statusFilter]);

  const handleBlock = async (user: UserWithOrders) => {
    if (!user._id) return;

    try {
      await userApi.toggleBlockUser(user._id, !user.isBlocked);
      await fetchUsers();
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Cập nhật trạng thái người dùng thất bại',
      });
    }
  };

  const initial = (name?: string) => name?.charAt(0).toUpperCase() || '?';

  const statusBadge = (u: UserWithOrders) => {
    if (u.isBlocked) return <span className="badge canceled">Đã khóa</span>;

    if (u.isLoyalCustomer)
      return <span className="badge success">Khách thân thiết</span>;

    return <span className="badge muted">Bình thường</span>;
  };

  return (
    <div className="user-page">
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

      <div className="user-card">
        {/* HEADER */}
        <div className="user-header">
          <div className="user-title-wrap">
            <div className="icon-circle">👥</div>

            <div>
              <h3 className="user-title">Quản lý người dùng</h3>

              <div className="user-sub">
                Tổng người dùng: {filteredUsers.length}
              </div>
            </div>
          </div>

          {loading && <Spinner animation="border" size="sm" />}
        </div>

        {/* FILTER */}
        <div className="user-toolbar">
          <div className="user-filters">
            <InputGroup>
              <Form.Control
                placeholder="Tìm kiếm người dùng..."
                value={search}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setSearch(e.target.value)
                }
              />
            </InputGroup>

            <Form.Select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="normal">Bình thường</option>
              <option value="loyal">Khách thân thiết</option>
              <option value="blocked">Đã khóa</option>
            </Form.Select>

            <Button onClick={fetchUsers}>Làm mới</Button>
          </div>
        </div>

        {/* TABLE */}
        <div className="user-scroll">
          <Table hover className="table-modern">
            <thead className="table-head">
              <tr>
                <th>#</th>
                <th>Người dùng</th>
                <th>SĐT</th>
                <th>Số đơn</th>
                <th>Trạng thái</th>
                <th className="text-end">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    Không tìm thấy người dùng
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u, idx) => (
                  <tr key={u._id}>
                    <td>{idx + 1}</td>

                    <td>
                      <div className="user-cell">
                        <div className="avatar-bubble">
                          {initial(u.fullName)}
                        </div>

                        <div>
                          <div className="fw-semibold">{u.fullName}</div>
                          <div className="mono">{u.email}</div>
                        </div>
                      </div>
                    </td>

                    <td>{u.phoneNumber || '—'}</td>

                    <td>{u.numberOfOrders}</td>

                    <td>{statusBadge(u)}</td>

                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2">
                        <Button
                          size="sm"
                          className="action-btn"
                          onClick={() => {
                            setSelectedUser(u);
                            setShowModal(true);
                          }}
                        >
                          Xem
                        </Button>

                        <Button
                          size="sm"
                          className="action-btn-toggle"
                          onClick={() => handleBlock(u)}
                        >
                          {u.isBlocked ? 'Mở khóa' : 'Khóa'}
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

      {/* MODAL DETAIL */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Chi tiết người dùng</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {selectedUser && (
            <Row>
              <Col md={4}>
                <div className="avatar-bubble large">
                  {initial(selectedUser.fullName)}
                </div>
              </Col>

              <Col md={8}>
                <p>
                  <b>Email:</b> {selectedUser.email}
                </p>
                <p>
                  <b>SĐT:</b> {selectedUser.phoneNumber}
                </p>
                <p>
                  <b>Số đơn:</b> {selectedUser.numberOfOrders}
                </p>
              </Col>
            </Row>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}
