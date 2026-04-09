import { useState, useEffect, useRef, type ChangeEvent, type JSX } from 'react';
import { Modal, Button } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { fetchFoodsThunk } from '../redux/actions/foodAction';
import { fetchCategoriesThunk } from '../redux/actions/categoryActions';
import { uploadImageAction } from '../redux/actions/imageAction';
import { imageSelector, clearImageState } from '../redux/reducer/imageReducer';
import type { ComboModel } from '../models/ComboModel';
import '../style/EditComboModal.css';

interface ComboFormData {
  name: string;
  categoryId: string;
  price: number | string;
  description: string;
  image: string;
  foods: {
    foodId: string;
    quantity: number;
  }[];
  status: 'available' | 'unavailable';
}

interface Props {
  show: boolean;
  onClose: () => void;
  combo: ComboModel;
  onSave: (id: string, data: ComboFormData) => void;
}

export default function EditComboModal({
  show,
  onClose,
  combo,
  onSave,
}: Props): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();

  const { categories = [] } = useSelector((s: RootState) => s.category);
  const { foods = [] } = useSelector((s: RootState) => s.food);

  const { imageUrl } = useSelector(imageSelector);

  const [formData, setFormData] = useState<ComboFormData>({
    name: '',
    categoryId: '',
    price: '',
    description: '',
    image: '',
    foods: [],
    status: 'available',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dispatch(fetchFoodsThunk());
    dispatch(fetchCategoriesThunk());
  }, [dispatch]);

  useEffect(() => {
    if (!combo) return;

    setFormData({
      name: combo.name || '',
      categoryId: combo.categoryId?._id || '',
      price: combo.price || '',
      description: combo.description || '',
      image: combo.image || '',
      foods: (combo.foods || []).map(f => ({
        foodId: f.foodId._id,
        quantity: f.quantity,
      })),
      status: combo.status,
    });
  }, [combo]);

  useEffect(() => {
    if (imageUrl) {
      setFormData(prev => ({
        ...prev,
        image: imageUrl,
      }));

      dispatch(clearImageState());
    }
  }, [imageUrl, dispatch]);

  const handleChange =
    (key: keyof ComboFormData) =>
    (
      e: ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) => {
      const value = e.target.value;

      setFormData(prev => ({
        ...prev,
        [key]: value,
      }));

      setErrors(prev => ({
        ...prev,
        [key]: '',
      }));
    };

  const handleAddFood = (foodId: string) => {
    if (!formData.foods.some(f => f.foodId === foodId)) {
      setFormData(prev => ({
        ...prev,
        foods: [...prev.foods, { foodId, quantity: 1 }],
      }));
    }
  };

  const handleQty = (foodId: string, qty: number) => {
    setFormData(prev => ({
      ...prev,
      foods: prev.foods.map(f =>
        f.foodId === foodId ? { ...f, quantity: Math.max(1, qty) } : f,
      ),
    }));
  };

  const handleRemove = (foodId: string) => {
    setFormData(prev => ({
      ...prev,
      foods: prev.foods.filter(f => f.foodId !== foodId),
    }));
  };

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);

    setFormData(prev => ({
      ...prev,
      image: preview,
    }));

    dispatch(uploadImageAction(file));
  };

  const validate = () => {
    const err: Record<string, string> = {};

    if (!formData.name) err.name = 'Required';
    if (!formData.categoryId) err.categoryId = 'Required';
    if (!formData.price || Number(formData.price) <= 0)
      err.price = 'Invalid price';
    if (!formData.description) err.description = 'Required';
    if (!formData.image) err.image = 'Required';
    if (!formData.foods.length) err.foods = 'Select at least 1 food';

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    if (formData.image.startsWith('blob:')) {
      alert('Ảnh đang upload, vui lòng đợi...');
      return;
    }

    onSave(combo._id, {
      ...formData,
      price: Number(formData.price),
    });
  };

  const filteredFoods = foods.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      size="xl"
      className="ccm-modal"
    >
      {/* HEADER */}
      <div className="ccm-header">
        <div className="ccm-header-left">
          <div className="ccm-icon">✏️</div>
          <div>
            <div className="ccm-title">Chỉnh sửa combo</div>
            <div className="ccm-sub">Cập nhật thông tin combo</div>
          </div>
        </div>

        <button className="ccm-close" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="ccm-body">
        <div className="ccm-grid">
          {/* LEFT */}
          <div className="ccm-left">
            <div className="ccm-card">
              <label>Tên combo</label>
              <input
                value={formData.name}
                onChange={handleChange('name')}
                className="ccm-input"
              />
              {errors.name && <div className="ccm-error">{errors.name}</div>}
            </div>

            <div className="ccm-card">
              <label>Danh mục</label>
              <select
                value={formData.categoryId}
                onChange={handleChange('categoryId')}
                className="ccm-select"
              >
                <option value="">Chọn danh mục</option>
                {categories.map(c => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="ccm-card">
              <label>Giá combo</label>
              <input
                type="number"
                value={formData.price}
                onChange={handleChange('price')}
                className="ccm-input"
              />
              {errors.price && <div className="ccm-error">{errors.price}</div>}
            </div>

            {/* SEARCH */}
            <div className="ccm-card">
              <label>Thêm món vào combo</label>

              <input
                placeholder="Tìm món..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="ccm-input"
              />

              <div className="ccm-food-list">
                {filteredFoods.map(f => (
                  <div key={f._id} className="ccm-food-item">
                    <span>{f.name}</span>
                    <button onClick={() => handleAddFood(f._id)}>+</button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="ccm-col">
            {/* IMAGE */}
            <div className="ccm-card">
              <label>Ảnh combo</label>

              <div className="ccm-image-box">
                {formData.image ? (
                  <img src={formData.image} />
                ) : (
                  <div className="ccm-empty">
                    <div className="ccm-empty-icon">📷</div>
                    <span>Upload ảnh</span>
                  </div>
                )}
              </div>

              <input ref={fileRef} type="file" onChange={handleImage} />

              {errors.image && <div className="ccm-error">{errors.image}</div>}
            </div>

            {/* SELECTED */}
            <div className="ccm-card">
              <label>Món đã chọn</label>

              <div className="ccm-selected-list">
                {formData.foods.map(f => {
                  const food = foods.find(x => x._id === f.foodId);

                  return (
                    <div key={f.foodId} className="ccm-selected-item">
                      <span className="name">{food?.name}</span>

                      <input
                        type="number"
                        value={f.quantity}
                        onChange={e =>
                          handleQty(f.foodId, Number(e.target.value))
                        }
                      />

                      <button onClick={() => handleRemove(f.foodId)}>✕</button>
                    </div>
                  );
                })}
              </div>

              {errors.foods && <div className="ccm-error">{errors.foods}</div>}
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="ccm-footer">
        <Button className="ccm-cancel" onClick={onClose}>
          Huỷ
        </Button>

        <Button className="ccm-submit" onClick={handleSubmit}>
          Lưu thay đổi
        </Button>
      </div>
    </Modal>
  );
}
