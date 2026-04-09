import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type JSX,
} from 'react';
import { Modal, Button, Spinner } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../redux/store';
import { fetchFoodsThunk, updateFoodThunk } from '../redux/actions/foodAction';
import {
  fetchFoodSizesByFoodIdThunk,
  updateFoodSizeThunk,
} from '../redux/actions/foodSizeAction';
import {
  foodSizeSelector,
  foodSizeLoadingSelector,
} from '../redux/reducer/foodSizeReducer';
import { uploadImageAction } from '../redux/actions/imageAction';
import { imageSelector, clearImageState } from '../redux/reducer/imageReducer';
import type { FoodModel } from '../models/FoodModel';
import type { FoodSizeModel } from '../models/FoodSizeModel';
import '../style/EditFoodModal.css';

interface Props {
  show: boolean;
  onClose: () => void;
  selectedFood: FoodModel | null;
}

interface FormData {
  name: string;
  quantity: number | string;
  categoryId: string;
  image: string;
  description: string;
}

export default function EditFoodModal({
  show,
  onClose,
  selectedFood,
}: Props): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();

  const foodSizes = useSelector<RootState, FoodSizeModel[]>(foodSizeSelector);
  const sizeLoading = useSelector(foodSizeLoadingSelector);

  const { imageUrl } = useSelector(imageSelector);
  const { categories } = useSelector((s: RootState) => s.category);

  const [form, setForm] = useState<FormData>({
    name: '',
    quantity: '',
    categoryId: '',
    image: '',
    description: '',
  });

  const [sizes, setSizes] = useState<FoodSizeModel[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (selectedFood?._id) {
      dispatch(fetchFoodSizesByFoodIdThunk(selectedFood._id));
    }
  }, [dispatch, selectedFood]);

  useEffect(() => {
    if (!selectedFood) return;

    setForm({
      name: selectedFood.name || '',
      quantity: selectedFood.quantity || '',
      categoryId:
        typeof selectedFood.categoryId === 'string'
          ? selectedFood.categoryId
          : selectedFood.categoryId?._id || '',
      image: selectedFood.image || '',
      description: selectedFood.description || '',
    });
  }, [selectedFood]);

  useEffect(() => {
    setSizes(foodSizes);
  }, [foodSizes]);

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

  const isValid = useMemo(() => {
    const e: Record<string, string> = {};

    if (!form.name) e.name = 'Required';
    if (!form.quantity || Number(form.quantity) < 1) e.quantity = 'Invalid';
    if (!form.categoryId) e.categoryId = 'Required';
    if (!form.description) e.description = 'Required';
    if (!form.image) e.image = 'Required';

    setErrors(e);

    return Object.keys(e).length === 0;
  }, [form]);

  const handleSubmit = async () => {
    if (!selectedFood || !isValid) return;

    try {
      setSaving(true);

      await dispatch(
        updateFoodThunk({
          id: selectedFood._id,
          data: {
            ...form,
            quantity: Number(form.quantity),
            status: 'available',
          },
        }),
      ).unwrap();

      await Promise.all(
        sizes.map(size =>
          dispatch(
            updateFoodSizeThunk({
              id: size._id,
              data: {
                foodId: size.foodId._id,
                sizeId: size.sizeId._id,
                price: size.price,
              },
            }),
          ),
        ),
      );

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
      className="efm-modal"
    >
      {/* HEADER */}
      <div className="efm-header">
        <div className="efm-header-left">
          <div className="efm-icon">🍔</div>
          <div>
            <div className="efm-title">Chỉnh sửa món ăn</div>
            <div className="efm-sub">Cập nhật thông tin món</div>
          </div>
        </div>

        <button className="efm-close" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="efm-body">
        <div className="efm-grid">
          {/* LEFT */}
          <div className="efm-col">
            <div className="efm-card">
              <label>Tên món</label>
              <input
                value={form.name}
                onChange={handleChange('name')}
                className="efm-input"
              />
              {errors.name && <div className="efm-error">{errors.name}</div>}
            </div>

            <div className="efm-card">
              <label>Số lượng</label>
              <input
                type="number"
                value={form.quantity}
                onChange={handleChange('quantity')}
                className="efm-input"
              />
              {errors.quantity && (
                <div className="efm-error">{errors.quantity}</div>
              )}
            </div>

            {/* CATEGORY DROPDOWN */}
            <div className="efm-card">
              <label>Danh mục</label>
              <select
                value={form.categoryId}
                onChange={handleChange('categoryId')}
                className="efm-input"
              >
                <option value="">Chọn danh mục</option>
                {categories.map((c: any) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <div className="efm-error">{errors.categoryId}</div>
              )}
            </div>

            <div className="efm-card">
              <label>Mô tả</label>
              <textarea
                value={form.description}
                onChange={handleChange('description')}
                className="efm-textarea"
              />
              {errors.description && (
                <div className="efm-error">{errors.description}</div>
              )}
            </div>
          </div>

          {/* RIGHT */}
          <div className="efm-col">
            {/* IMAGE */}
            <div className="efm-card">
              <label>Hình ảnh</label>

              <div className="efm-image-box">
                {form.image ? (
                  <img src={form.image} />
                ) : (
                  <div className="efm-empty">
                    <div className="efm-empty-icon">📷</div>
                    <span>Chưa có ảnh</span>
                  </div>
                )}
              </div>

              <input type="file" onChange={handleImage} />

              {errors.image && <div className="efm-error">{errors.image}</div>}
            </div>

            {/* SIZE */}
            <div className="efm-card">
              <label>Kích thước & giá</label>

              {sizeLoading ? (
                <Spinner size="sm" />
              ) : (
                sizes.map((s, i) => (
                  <div key={s._id} className="efm-size-row">
                    <span className="efm-size">{s.sizeId.name}</span>

                    <input
                      type="number"
                      value={s.price}
                      onChange={handleSizeChange(i)}
                      className="efm-price"
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="efm-footer">
        <Button className="efm-cancel" onClick={onClose}>
          Huỷ
        </Button>

        <Button className="efm-submit" onClick={handleSubmit} disabled={saving}>
          {saving ? <Spinner size="sm" /> : 'Lưu thay đổi'}
        </Button>
      </div>
    </Modal>
  );
}
