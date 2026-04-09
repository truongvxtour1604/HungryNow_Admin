import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Button, Form, Row, Col } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import {
  createEmployeeThunk,
  toggleBlockUserThunk,
} from '../redux/actions/userAction';
import { userSelector } from '../redux/reducer/userReducer';
import { imageSelector, clearImageState } from '../redux/reducer/imageReducer';
import { uploadImageAction } from '../redux/actions/imageAction';
import type { UserModel } from '../models/UserModel';
import type { AppDispatch } from '../redux/store';
import '../style/AddEmployeeModal.css';

const defaultState = {
  fullName: '',
  email: '',
  gender: 'male',
  birthday: '',
  phoneNumber: '',
  status: 'working',
  role: 'employee',
  password: '',
  image: '',
};

interface AddEmployeeModalProps {
  show: boolean;
  onClose: () => void;
  onSubmit?: (payload: UserModel) => Promise<void>;
  submitting?: boolean;
}

export default function AddEmployeeModal({
  show,
  onClose,
  onSubmit,
  submitting = false,
}: AddEmployeeModalProps) {
  const dispatch = useDispatch<AppDispatch>();

  const { actionLoading } = useSelector(userSelector);
  const {
    imageUrl,
    loading: imageUploading,
    error: imageError,
  } = useSelector(imageSelector);

  const [form, setForm] = useState(defaultState);
  const [errors, setErrors] = useState<any>({});
  const [preview, setPreview] = useState('');
  const [fileName, setFileName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const role = useMemo(() => {
    try {
      const auth = JSON.parse(localStorage.getItem('auth') || '{}');
      return auth?.role || '';
    } catch {
      return '';
    }
  }, []);

  const isAdmin = role === 'admin';
  if (!isAdmin) return null;

  useEffect(() => {
    if (show) {
      setForm(defaultState);
      setErrors({});
      setPreview('');
      setFileName('');
      dispatch(clearImageState());
      if (fileRef.current) fileRef.current.value = '';
    }
  }, [show, dispatch]);

  useEffect(() => {
    if (imageUrl) {
      setForm(prev => ({
        ...prev,
        image: imageUrl,
      }));

      dispatch(clearImageState());
    }
  }, [imageUrl, dispatch]);

  const isBlocked = useMemo(() => form.status === 'dismiss', [form.status]);

  const handleChange = <
    T extends HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  >(
    e: React.ChangeEvent<T>,
  ) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);

    setPreview(previewUrl);
    setFileName(file.name);

    setForm(prev => ({
      ...prev,
      image: previewUrl,
    }));

    setErrors((prev: any) => ({ ...prev, image: '' }));

    dispatch(uploadImageAction(file));
  };

  const validate = () => {
    const err: any = {};
    if (!form.fullName.trim()) err.fullName = 'Họ tên không được để trống';
    if (!form.email.trim()) err.email = 'Email không được để trống';
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim()))
      err.email = 'Email không hợp lệ';
    if (!form.password.trim()) err.password = 'Mật khẩu không được để trống';
    if (form.password.length < 6)
      err.password = 'Mật khẩu phải có ít nhất 6 ký tự';
    if (!form.image) err.image = 'Vui lòng chọn ảnh hợp lệ';
    return err;
  };

  const submit = async () => {
    if (!isAdmin) return;

    if (imageUploading) {
      setErrors((prev: any) => ({
        ...prev,
        image: 'Đang tải ảnh, vui lòng đợi...',
      }));
      return;
    }

    const err = validate();
    setErrors(err);
    if (Object.keys(err).length) return;

    const payload: UserModel = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      password: form.password,
      phoneNumber: form.phoneNumber?.trim() || undefined,
      birthday: form.birthday || undefined,
      gender: form.gender as 'male' | 'female',
      image: form.image,
      _id: '',
      role: 'employee',
      isBlocked: isBlocked,
      addresses: [],
    };

    try {
      if (onSubmit) {
        await onSubmit(payload);
      } else {
        const created = await dispatch(createEmployeeThunk(payload)).unwrap();

        if (isBlocked && created?._id) {
          await dispatch(
            toggleBlockUserThunk({
              userId: created._id,
              isBlocked: true,
            }),
          ).unwrap();
        }
      }

      onClose();
    } catch (e: any) {
      setErrors((prev: any) => ({
        ...prev,
        submit: e?.toString() || 'Lỗi khi thêm nhân viên',
      }));
    }
  };

  return (
    <Modal
      show={show}
      onHide={onClose}
      size="lg"
      centered
      className="emp-modal"
    >
      {/* HEADER */}
      <div className="emp-header">
        <div className="emp-header-left">
          <div className="emp-icon">👤</div>
          <div>
            <div className="emp-title">Thêm nhân viên</div>
            <div className="emp-sub">Tạo tài khoản nhân viên mới</div>
          </div>
        </div>

        <button className="btn-close btn-close-white" onClick={onClose} />
      </div>

      <Form autoComplete="off">
        <div className="emp-body">
          {!!errors.submit && <div className="emp-alert">{errors.submit}</div>}

          <Row className="g-4">
            {/* LEFT */}
            <Col md={7}>
              <div className="emp-section">
                <Form.Group>
                  <Form.Label>Họ tên *</Form.Label>
                  <Form.Control
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    isInvalid={!!errors.fullName}
                    className="emp-input"
                  />
                </Form.Group>

                <Form.Group>
                  <Form.Label>Email *</Form.Label>
                  <Form.Control
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    isInvalid={!!errors.email}
                    className="emp-input"
                  />
                </Form.Group>

                <Row>
                  <Col>
                    <Form.Group>
                      <Form.Label>Giới tính</Form.Label>
                      <Form.Select
                        name="gender"
                        value={form.gender}
                        onChange={handleChange}
                      >
                        <option value="male">Nam</option>
                        <option value="female">Nữ</option>
                        <option value="other">Khác</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>

                  <Col>
                    <Form.Group>
                      <Form.Label>Ngày sinh</Form.Label>
                      <Form.Control
                        type="date"
                        name="birthday"
                        value={form.birthday}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col>
                    <Form.Group>
                      <Form.Label>SĐT</Form.Label>
                      <Form.Control
                        name="phoneNumber"
                        value={form.phoneNumber}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </Col>

                  <Col>
                    <Form.Group>
                      <Form.Label>Trạng thái</Form.Label>
                      <Form.Select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                      >
                        <option value="working">Đang làm</option>
                        <option value="dismiss">Đã nghỉ</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col>
                    <Form.Group>
                      <Form.Label>Vai trò</Form.Label>
                      <Form.Control value="Nhân viên" disabled />
                    </Form.Group>
                  </Col>

                  <Col>
                    <Form.Group>
                      <Form.Label>Mật khẩu *</Form.Label>
                      <Form.Control
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        isInvalid={!!errors.password}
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

                <div className="emp-avatar-box">
                  {preview || form.image ? (
                    <img src={preview || form.image} />
                  ) : (
                    <div className="emp-empty">
                      <div className="emp-empty-icon">📷</div>
                      <span>Chưa có ảnh</span>
                    </div>
                  )}
                </div>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImage}
                  hidden
                />

                <Button
                  onClick={() => fileRef.current?.click()}
                  disabled={imageUploading}
                >
                  {imageUploading ? 'Đang tải...' : 'Chọn ảnh'}
                </Button>

                {fileName && <div className="emp-file">{fileName}</div>}

                {(errors.image || imageError) && (
                  <div className="emp-error">{errors.image || imageError}</div>
                )}
              </div>
            </Col>
          </Row>
        </div>

        {/* FOOTER */}
        <div className="emp-footer">
          <Button onClick={onClose}>Huỷ</Button>

          <Button
            onClick={submit}
            disabled={submitting || actionLoading || imageUploading}
          >
            {submitting || actionLoading ? 'Đang xử lý...' : 'Thêm nhân viên'}
          </Button>
        </div>
      </Form>
    </Modal>
  );
}
