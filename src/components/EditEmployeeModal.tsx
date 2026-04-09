import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Button, Form, Row, Col } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import {
  updateEmployeeThunk,
  toggleBlockUserThunk,
  getUsersByRoleThunk,
} from '../redux/actions/userAction';
import { uploadImageAction } from '../redux/actions/imageAction';
import { imageSelector, clearImageState } from '../redux/reducer/imageReducer';
import '../style/EditEmployeeModal.css';

interface EditEmployeeModalProps {
  show: boolean;
  onClose: () => void;
  employee: any;
  onSubmit?: (payload: any) => Promise<void>;
  submitting?: boolean;
}

export default function EditEmployeeModal({
  show,
  onClose,
  employee,
  onSubmit,
  submitting = false,
}: EditEmployeeModalProps) {
  const dispatch = useDispatch<any>();

  const { actionLoading } = useSelector((s: any) => s.user);
  const {
    imageUrl,
    loading: imageUploading,
    error: imageError,
  } = useSelector(imageSelector);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    gender: 'male',
    birthday: '',
    phoneNumber: '',
    status: 'working',
    role: 'employee',
    image: '',
    password: '',
  });

  const [errors, setErrors] = useState<any>({});
  const [preview, setPreview] = useState('');
  const [fileName, setFileName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  // LOAD DATA
  useEffect(() => {
    if (show && employee) {
      setForm({
        fullName: employee.fullName || '',
        email: employee.email || '',
        gender: employee.gender || 'male',
        birthday: employee.birthday ? employee.birthday.slice(0, 10) : '',
        phoneNumber: employee.phoneNumber || '',
        status: employee.isBlocked ? 'dismiss' : 'working',
        role: 'employee',
        image: employee.image || '',
        password: '',
      });

      if (preview) URL.revokeObjectURL(preview);

      setPreview('');
      setErrors({});
      setFileName('');
      dispatch(clearImageState());

      if (fileRef.current) fileRef.current.value = '';
    }
  }, [show, employee]);

  // SET IMAGE FROM SERVER (QUAN TRỌNG)
  useEffect(() => {
    if (imageUrl) {
      setForm(prev => ({
        ...prev,
        image: imageUrl, // ✅ chỉ dùng URL thật
      }));

      dispatch(clearImageState());
    }
  }, [imageUrl]);

  const isBlocked = useMemo(() => form.status === 'dismiss', [form.status]);

  const handleChange = <
    T extends HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  >(
    e: React.ChangeEvent<T>,
  ) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  // HANDLE IMAGE
  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);

    if (preview) URL.revokeObjectURL(preview);

    setPreview(previewUrl);
    setFileName(file.name);

    // ❌ KHÔNG set blob vào form.image nữa
    setErrors((prev: any) => ({ ...prev, image: '' }));

    dispatch(uploadImageAction(file));
  };

  const validate = () => {
    const err: any = {};

    if (!form.fullName.trim()) err.fullName = 'Họ tên không được để trống';
    if (!form.email.trim()) err.email = 'Email không được để trống';
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim()))
      err.email = 'Email không hợp lệ';

    if (form.password && form.password.trim().length < 6)
      err.password = 'Mật khẩu phải có ít nhất 6 ký tự';

    if (!form.image) err.image = 'Vui lòng chọn ảnh hợp lệ';

    return err;
  };

  const submit = async () => {
    if (imageUploading) {
      setErrors((prev: any) => ({
        ...prev,
        image: 'Ảnh đang tải, vui lòng đợi...',
      }));
      return;
    }

    const err = validate();
    setErrors(err);
    if (Object.keys(err).length) return;

    const payload: any = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phoneNumber: form.phoneNumber?.trim() || undefined,
      birthday: form.birthday || undefined,
      gender: form.gender,
      image: form.image, // ✅ luôn là URL thật
    };

    if (form.password && form.password.trim()) {
      payload.password = form.password.trim();
    }

    try {
      if (onSubmit) {
        await onSubmit({ id: employee._id, payload, isBlocked });
      } else {
        await dispatch(
          updateEmployeeThunk({ id: employee._id, payload }),
        ).unwrap();

        if ((employee.isBlocked || false) !== isBlocked) {
          await dispatch(
            toggleBlockUserThunk({
              userId: employee._id,
              isBlocked,
            }),
          ).unwrap();
        }

        await dispatch(getUsersByRoleThunk({ role: 'employee' }));
      }

      onClose?.();
    } catch (e: any) {
      setErrors((prev: any) => ({
        ...prev,
        submit: e?.toString() || 'Cập nhật thất bại',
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
          <div className="emp-icon">✏️</div>
          <div>
            <div className="emp-title">Chỉnh sửa nhân viên</div>
            <div className="emp-sub">Cập nhật thông tin nhân viên</div>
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
                  />
                </Form.Group>

                <Form.Group>
                  <Form.Label>Email *</Form.Label>
                  <Form.Control
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    isInvalid={!!errors.email}
                  />
                </Form.Group>

                <Row>
                  <Col>
                    <Form.Select
                      name="gender"
                      value={form.gender}
                      onChange={handleChange}
                    >
                      <option value="male">Nam</option>
                      <option value="female">Nữ</option>
                      <option value="other">Khác</option>
                    </Form.Select>
                  </Col>

                  <Col>
                    <Form.Control
                      type="date"
                      name="birthday"
                      value={form.birthday}
                      onChange={handleChange}
                    />
                  </Col>
                </Row>

                <Row>
                  <Col>
                    <Form.Control
                      name="phoneNumber"
                      value={form.phoneNumber}
                      onChange={handleChange}
                    />
                  </Col>

                  <Col>
                    <Form.Select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="working">Đang làm</option>
                      <option value="dismiss">Đã nghỉ</option>
                    </Form.Select>
                  </Col>
                </Row>

                <Form.Group>
                  <Form.Label>Mật khẩu mới</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Bỏ trống nếu không đổi"
                    isInvalid={!!errors.password}
                  />
                </Form.Group>
              </div>
            </Col>

            {/* RIGHT */}
            <Col md={5}>
              <div className="emp-upload">
                <div className="emp-avatar-box circle">
                  {preview || form.image ? (
                    <img src={preview || form.image} />
                  ) : (
                    <div>Chưa có ảnh</div>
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
                  {imageUploading ? 'Đang tải...' : 'Đổi ảnh'}
                </Button>

                {fileName && <div>{fileName}</div>}

                {(errors.image || imageError) && (
                  <div className="emp-error">{errors.image || imageError}</div>
                )}

                <div className={`emp-status ${isBlocked ? 'off' : 'on'}`}>
                  {isBlocked ? 'Đã nghỉ việc' : 'Đang làm việc'}
                </div>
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
            {submitting || actionLoading ? 'Đang lưu...' : 'Lưu thay đổi'}
          </Button>
        </div>
      </Form>
    </Modal>
  );
}
