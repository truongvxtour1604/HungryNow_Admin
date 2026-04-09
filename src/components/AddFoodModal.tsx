import { useState, useEffect, type ChangeEvent, type JSX } from 'react';
import { Modal, Button, Spinner } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { createFoodThunk, fetchFoodsThunk } from '../redux/actions/foodAction';
import { createFoodSizeThunk } from '../redux/actions/foodSizeAction';
import { uploadImageAction } from '../redux/actions/imageAction';
import { imageSelector, clearImageState } from '../redux/reducer/imageReducer';
import '../style/AddFoodModal.css';

interface Props {
  show: boolean;
  onClose: () => void;
}

interface FormData {
  name: string;
  quantity: number | string;
  categoryId: string;
  image: string;
  description: string;
}

interface SizeForm {
  sizeId: string;
  name: string;
  price: number;
}

export default function AddFoodModal({ show, onClose }: Props): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();

  const { imageUrl } = useSelector(imageSelector);
  const { categories } = useSelector((s: RootState) => s.category);

  const [form, setForm] = useState<FormData>({
    name: '',
    quantity: '',
    categoryId: '',
    image: '',
    description: '',
  });

  const [sizes, setSizes] = useState<SizeForm[]>([
    { sizeId: '', name: 'S', price: 0 },
    { sizeId: '', name: 'M', price: 0 },
    { sizeId: '', name: 'L', price: 0 },
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (imageUrl) {
      setForm(prev => ({
        ...prev,
        image: imageUrl,
      }));

      dispatch(clearImageState());
    }
  }, [imageUrl, dispatch]);

  const handleChange =
    (key: keyof FormData) =>
    (
      e: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      const value = e.target.value;

      setForm(prev => ({ ...prev, [key]: value }));
      setErrors(prev => ({ ...prev, [key]: '' }));
    };

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);

    setForm(prev => ({
      ...prev,
      image: preview,
    }));

    dispatch(uploadImageAction(file));
  };

  const handleSizeChange =
    (index: number) => (e: ChangeEvent<HTMLInputElement>) => {
      const value = Number(e.target.value);

      setSizes(prev =>
        prev.map((s, i) => (i === index ? { ...s, price: value } : s)),
      );
    };

  const validate = () => {
    const e: Record<string, string> = {};

    if (!form.name) e.name = 'Required';
    if (!form.quantity || Number(form.quantity) < 1) e.quantity = 'Invalid';
    if (!form.categoryId) e.categoryId = 'Required';
    if (!form.description) e.description = 'Required';
    if (!form.image) e.image = 'Required';

    setErrors(e);

    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setSaving(true);

      const food = await dispatch(
        createFoodThunk({
          name: form.name,
          quantity: Number(form.quantity),
          categoryId: form.categoryId,
          image: form.image,
          description: form.description,
        }),
      ).unwrap();

      await Promise.all(
        sizes.map(size =>
          dispatch(
            createFoodSizeThunk({
              foodId: food._id,
              sizeId: size.sizeId,
              price: size.price,
            }),
          ),
        ),
      );

      setForm({
        name: '',
        quantity: '',
        categoryId: '',
        image: '',
        description: '',
      });

      setErrors({}); // 👈 reset lỗi

      await dispatch(fetchFoodsThunk());
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      size="lg"
      className="afm-modal"
    >
      {/* HEADER */}
      <div className="afm-header">
        <div className="afm-header-left">
          <div className="afm-icon">🍔</div>
          <div>
            <div className="afm-title">Thêm món ăn</div>
            <div className="afm-sub">Tạo món mới cho cửa hàng</div>
          </div>
        </div>

        <button className="afm-close" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="afm-body">
        <div className="afm-grid">
          {/* LEFT */}
          <div className="afm-col">
            <div className="afm-card">
              <label>Tên món</label>
              <input
                value={form.name}
                onChange={handleChange('name')}
                className="afm-input"
              />
              {errors.name && <div className="afm-error">{errors.name}</div>}
            </div>

            <div className="afm-card">
              <label>Số lượng</label>
              <input
                type="number"
                value={form.quantity}
                onChange={handleChange('quantity')}
                className="afm-input"
              />
              {errors.quantity && (
                <div className="afm-error">{errors.quantity}</div>
              )}
            </div>

            {/* CATEGORY DROPDOWN */}
            <div className="afm-card">
              <label>Danh mục</label>
              <select
                value={form.categoryId}
                onChange={handleChange('categoryId')}
                className="afm-input"
              >
                <option value="">Chọn danh mục</option>
                {categories.map((c: any) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <div className="afm-error">{errors.categoryId}</div>
              )}
            </div>

            <div className="afm-card">
              <label>Mô tả</label>
              <textarea
                value={form.description}
                onChange={handleChange('description')}
                className="afm-textarea"
              />
              {errors.description && (
                <div className="afm-error">{errors.description}</div>
              )}
            </div>
          </div>

          {/* RIGHT */}
          <div className="afm-col">
            {/* IMAGE */}
            <div className="afm-card">
              <label>Hình ảnh</label>

              <div className="afm-image-box">
                {form.image ? (
                  <img src={form.image} />
                ) : (
                  <div className="afm-empty">
                    <div className="afm-empty-icon">📷</div>
                    <span>Chưa có ảnh</span>
                  </div>
                )}
              </div>

              <input type="file" onChange={handleImage} />

              {errors.image && <div className="afm-error">{errors.image}</div>}
            </div>

            {/* SIZE */}
            <div className="afm-card">
              <label>Kích thước & giá</label>

              {sizes.map((s, i) => (
                <div key={i} className="afm-size-row">
                  <span className="afm-size">{s.name}</span>

                  <input
                    type="number"
                    value={s.price}
                    onChange={handleSizeChange(i)}
                    className="afm-price"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="afm-footer">
        <Button className="afm-cancel" onClick={onClose}>
          Huỷ
        </Button>

        <Button className="afm-submit" disabled={saving} onClick={handleSubmit}>
          {saving ? <Spinner size="sm" /> : 'Tạo món'}
        </Button>
      </div>
    </Modal>
  );
}
