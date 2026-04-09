import React, { useEffect, useState } from 'react';
import { Form, Button, Card, Spinner, Modal } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { handleLoginThunk } from '../redux/actions/authAction';
import { authSelector } from '../redux/reducer/authReducer';
import { useNavigate } from 'react-router-dom';

const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { accesstoken, loading } = useAppSelector(authSelector);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [dialog, setDialog] = useState({
    show: false,
    message: '',
  });

  const [successDialog, setSuccessDialog] = useState({
    show: false,
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await dispatch(handleLoginThunk(formData)).unwrap();

      setSuccessDialog({
        show: true,
        message: 'Đăng nhập thành công',
      });
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Đăng nhập thất bại',
      });
    }
  };

  useEffect(() => {
    if (accesstoken) {
      navigate('/settings');
    }
  }, [accesstoken, navigate]);

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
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
          <Button onClick={() => setDialog({ ...dialog, show: false })}>
            Đóng
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={successDialog.show}
        onHide={() => setSuccessDialog({ ...successDialog, show: false })}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Thành công</Modal.Title>
        </Modal.Header>
        <Modal.Body>{successDialog.message}</Modal.Body>
        <Modal.Footer>
          <Button
            onClick={() => setSuccessDialog({ ...successDialog, show: false })}
          >
            OK
          </Button>
        </Modal.Footer>
      </Modal>

      <Card style={{ width: '400px' }}>
        <Card.Body>
          <h3 className="text-center mb-4">Login</h3>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={formData.email}
                onChange={e =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                value={formData.password}
                onChange={e =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
              />
            </Form.Group>

            <Button type="submit" className="w-100" disabled={loading}>
              {loading ? <Spinner size="sm" /> : 'Login'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default LoginPage;
