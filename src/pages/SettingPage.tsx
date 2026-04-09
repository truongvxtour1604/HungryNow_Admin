import React, { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  fetchUserProfileThunk,
  updateUserProfileThunk,
} from '../redux/actions/userAction';
import { userSelector } from '../redux/reducer/userReducer';
import { imageSelector, clearImageState } from '../redux/reducer/imageReducer';
import { uploadImageAction } from '../redux/actions/imageAction';
import defaultAvatar from '../assets/default-avatar.jpg';
import { Spinner, Modal, Button } from 'react-bootstrap';
import type { UserModel } from '../models/UserModel';
import { useNavigate } from 'react-router-dom';
import '../style/SettingPage.css';

const isBlobUrl = (u: string) => typeof u === 'string' && u.startsWith('blob:');

const SettingPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { profile, loading } = useAppSelector(userSelector);

  const { imageUrl, loading: imageUploading } = useAppSelector(imageSelector);

  const [form, setForm] = useState<Partial<UserModel>>({});
  const [imagePreview, setImagePreview] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [dialog, setDialog] = useState({
    show: false,
    message: '',
  });

  const [successDialog, setSuccessDialog] = useState({
    show: false,
    message: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        await dispatch(fetchUserProfileThunk()).unwrap();
      } catch (err: any) {
        setDialog({
          show: true,
          message: err?.message || 'Lỗi tải thông tin người dùng',
        });
      }
    };

    fetchData();
  }, [dispatch]);

  useEffect(() => {
    if (!profile) return;

    setForm({
      fullName: profile.fullName ?? '',
      email: profile.email ?? '',
      phoneNumber: profile.phoneNumber ?? '',
      gender: profile.gender ?? 'male',
      birthday: profile.birthday ? String(profile.birthday).slice(0, 10) : '',
      image: profile.image ?? '',
    });

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview('');

    dispatch(clearImageState());

    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [profile]);

  useEffect(() => {
    if (imageUrl) {
      setForm(prev => ({ ...prev, image: imageUrl }));
    }
  }, [imageUrl]);

  const handleLogout = () => {
    localStorage.removeItem('auth');
    navigate('/login');
  };

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload: Partial<UserModel> = {
        fullName: form.fullName,
        phoneNumber: form.phoneNumber,
        birthday: form.birthday,
        gender: form.gender,
        image: form.image,
      };

      await dispatch(updateUserProfileThunk(payload)).unwrap();

      setSuccessDialog({
        show: true,
        message: 'Cập nhật thông tin thành công',
      });
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Cập nhật thất bại',
      });
    }
  };

  const onPickAvatarClick = () => fileInputRef.current?.click();

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(url);

    try {
      await dispatch(uploadImageAction(file)).unwrap();
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Tải ảnh thất bại',
      });
    }
  };

  const onRemoveAvatar = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);

    setImagePreview('');
    setForm(prev => ({
      ...prev,
      image: profile?.image || '',
    }));

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="setting-page">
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

      <div className="setting-card">
        <div className="setting-layout">
          {/* LEFT */}
          <div className="setting-sidebar">
            <div className="avatar-wrap">
              <img
                src={imagePreview || form.image || defaultAvatar}
                className="avatar-img"
              />

              <div className="avatar-edit" onClick={onPickAvatarClick}>
                <i className="fas fa-pen"></i>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                className="d-none"
                onChange={onFileChange}
              />
            </div>

            {(imagePreview ||
              (form.image && form.image !== (profile?.image || ''))) && (
              <button
                className="btn btn-outline-secondary btn-sm mt-3 w-100"
                onClick={onRemoveAvatar}
                disabled={loading || imageUploading}
              >
                Hủy chọn ảnh
              </button>
            )}

            {imageUploading && <Spinner size="sm" className="mt-2" />}

            <div className="text-center mt-3">
              <h5 className="fw-bold mb-1">{profile?.fullName}</h5>
              <span className="text-muted small">{profile?.role}</span>
            </div>

            <div className="setting-actions">
              <button className="action-btn w-100">
                <i className="fas fa-lock me-2"></i> Đổi mật khẩu
              </button>

              <button
                className="action-btn-toggle w-100"
                onClick={handleLogout}
              >
                <i className="fas fa-sign-out-alt me-2"></i> Đăng xuất
              </button>
            </div>
          </div>

          {/* RIGHT */}
          <div className="setting-content">
            <div className="setting-header">
              <div className="icon-circle">👤</div>
              <div>
                <h4 className="setting-title">Thông tin cá nhân</h4>
                <div className="setting-sub">
                  Cập nhật thông tin tài khoản của bạn
                </div>
              </div>
            </div>

            {(loading || imageUploading) && <Spinner animation="border" />}

            <form className="setting-form" onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Họ tên</label>
                  <input
                    name="fullName"
                    type="text"
                    className="form-control input-modern"
                    value={form.fullName || ''}
                    onChange={onChange}
                    disabled={loading}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Ngày sinh</label>
                  <input
                    name="birthday"
                    type="date"
                    className="form-control input-modern"
                    value={
                      form.birthday
                        ? new Date(form.birthday).toISOString().split('T')[0]
                        : ''
                    }
                    onChange={onChange}
                    disabled={loading}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Email</label>
                  <input
                    name="email"
                    type="email"
                    className="form-control input-modern"
                    value={form.email || ''}
                    readOnly
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Số điện thoại</label>
                  <input
                    name="phoneNumber"
                    type="text"
                    className="form-control input-modern"
                    value={form.phoneNumber || ''}
                    onChange={onChange}
                    disabled={loading}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Giới tính</label>
                  <select
                    name="gender"
                    className="form-select input-modern"
                    value={form.gender || 'male'}
                    onChange={onChange}
                    disabled={loading}
                  >
                    <option value="female">Nữ</option>
                    <option value="male">Nam</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="btn-save mt-4"
                disabled={
                  loading || imageUploading || isBlobUrl(form.image || '')
                }
              >
                Cập nhật
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingPage;
