import React, { useState, useEffect, useRef } from 'react';
import { Modal, Button } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { fetchFoodsThunk } from '../redux/actions/foodAction';
import { createComboThunk } from '../redux/actions/comboAction';
import { uploadImageAction } from '../redux/actions/imageAction';
import { imageSelector, clearImageState } from '../redux/reducer/imageReducer';
import '../style/AddComboModal.css';

interface Props {
  show: boolean;
  onClose: () => void;
}

interface ComboFood {
  foodId: string;
  quantity: number;
}

interface FormData {
  name: string;
  categoryId: string;
  price: string;
  description: string;
  image: string;
  foods: ComboFood[];
}

const AddComboModal: React.FC<Props> = ({ show, onClose }) => {
  const dispatch = useDispatch<AppDispatch>();

  const { categories } = useSelector((s: RootState) => s.category);
  const { foods } = useSelector((s: RootState) => s.food);

  const { imageUrl } = useSelector(imageSelector);

  const [formData, setFormData] = useState<FormData>({
    name: '',
    categoryId: '',
    price: '',
    description: '',
    image: '',
    foods: [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dispatch(fetchFoodsThunk());
  }, [dispatch]);

  useEffect(() => {
    if (imageUrl) {
      setFormData(prev => ({
        ...prev,
        image: imageUrl,
      }));

      dispatch(clearImageState());
    }
  }, [imageUrl, dispatch]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData(p => ({ ...p, [name]: value }));
  };

  const handleAddFood = (foodId: string) => {
    if (!formData.foods.some(f => f.foodId === foodId)) {
      setFormData(p => ({
        ...p,
        foods: [...p.foods, { foodId, quantity: 1 }],
      }));
    }
  };

  const handleQty = (foodId: string, qty: number) => {
    setFormData(p => ({
      ...p,
      foods: p.foods.map(f =>
        f.foodId === foodId ? { ...f, quantity: Math.max(1, qty) } : f,
      ),
    }));
  };

  const handleRemove = (foodId: string) => {
    setFormData(p => ({
      ...p,
      foods: p.foods.filter(f => f.foodId !== foodId),
    }));
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);

    setFormData(p => ({
      ...p,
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
    if (!formData.foods.length) err.foods = 'Select at least 1 food';

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      await dispatch(
        createComboThunk({
          ...formData,
          price: Number(formData.price),
        }),
      ).unwrap();

      setFormData({
        name: '',
        categoryId: '',
        price: '',
        description: '',
        image: '',
        foods: [],
      });

      onClose();
    } catch (err) {
      console.error(err);
    }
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
          <div className="ccm-icon">🍱</div>
          <div>
            <div className="ccm-title">Tạo combo</div>
            <div className="ccm-sub">Kết hợp nhiều món thành combo</div>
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
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="ccm-input"
              />
              {errors.name && <div className="ccm-error">{errors.name}</div>}
            </div>

            <div className="ccm-card">
              <label>Danh mục</label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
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
                name="price"
                value={formData.price}
                onChange={handleChange}
                className="ccm-input"
              />
              {errors.price && <div className="ccm-error">{errors.price}</div>}
            </div>

            {/* SEARCH FOOD */}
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

              <input
                ref={fileRef}
                type="file"
                onChange={handleImage}
                style={{ marginTop: 10 }}
              />
            </div>

            {/* SELECTED FOODS */}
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
          Tạo combo
        </Button>
      </div>
    </Modal>
  );
};

export default AddComboModal;
