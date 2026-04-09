import { useEffect, useMemo, useState, type JSX } from 'react';
import { Table, Button, Spinner, Modal } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../redux/store';
import type { FoodModel } from '../models/FoodModel';
import { fetchFoodsThunk, updateFoodThunk } from '../redux/actions/foodAction';
import { fetchFoodSizesByFoodIdThunk } from '../redux/actions/foodSizeAction';
import {
  foodSelector,
  foodLoadingSelector,
} from '../redux/reducer/foodReducer';
import EditFoodModal from '../components/EditFoodModal';
import '../style/FoodTab.css';

export default function FoodTab(): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();

  const foods = useSelector(foodSelector);
  const loading = useSelector(foodLoadingSelector);

  const [showModal, setShowModal] = useState(false);
  const [selectedFood, setSelectedFood] = useState<FoodModel | null>(null);

  const [dialog, setDialog] = useState({
    show: false,
    message: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        await dispatch(fetchFoodsThunk()).unwrap();
      } catch (err: any) {
        setDialog({
          show: true,
          message: err?.message || 'Lỗi tải danh sách món ăn',
        });
      }
    };

    fetchData();
  }, [dispatch]);

  const totalFoods = useMemo(() => foods.length, [foods]);

  const handleEditClick = async (food: FoodModel) => {
    try {
      setSelectedFood(food);
      await dispatch(fetchFoodSizesByFoodIdThunk(food._id)).unwrap();
      setShowModal(true);
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Lỗi tải size của món ăn',
      });
    }
  };

  const handleToggleStatus = async (food: FoodModel) => {
    const status = food.status === 'available' ? 'unavailable' : 'available';

    try {
      await dispatch(
        updateFoodThunk({
          id: food._id,
          data: {
            name: food.name,
            quantity: food.quantity,
            categoryId: food.categoryId._id,
            image: food.image,
            description: food.description,
            status,
          },
        }),
      ).unwrap();

      await dispatch(fetchFoodsThunk()).unwrap();
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Lỗi cập nhật trạng thái món ăn',
      });
    }
  };

  const badge = (status: string) => {
    const map: any = {
      available: 'success',
      unavailable: 'canceled',
    };

    return <span className={`badge ${map[status] || 'muted'}`}>{status}</span>;
  };

  return (
    <div className="food-page">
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

      <div className="food-card">
        {/* HEADER */}
        <div className="food-header">
          <div className="food-title-wrap">
            <div className="food-icon">🍔</div>
            <div>
              <h3 className="food-title">Quản lý món ăn</h3>
              <div className="food-sub">Tổng: {totalFoods}</div>
            </div>
          </div>

          {loading && <Spinner size="sm" />}
        </div>

        {/* TABLE */}
        <div className="food-scroll">
          <Table className="food-table" hover>
            <thead className="food-table-head">
              <tr>
                <th>#</th>
                <th>Món ăn</th>
                <th>Danh mục</th>
                <th>Số lượng</th>
                <th>Trạng thái</th>
                <th className="text-end">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {foods.length === 0 ? (
                <tr>
                  <td colSpan={6} className="food-empty">
                    Không có món ăn
                  </td>
                </tr>
              ) : (
                foods.map((food: FoodModel, idx: number) => (
                  <tr key={food._id}>
                    <td>{idx + 1}</td>

                    <td className="food-cell-name">
                      <div className="d-flex align-items-center gap-2">
                        <img src={food.image} className="food-thumb" />
                        <div>
                          <div className="fw-semibold">{food.name}</div>
                          <div className="text-secondary small">
                            {food.description}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>{food.categoryId?.name || '—'}</td>
                    <td>{food.quantity}</td>
                    <td>{badge(food.status)}</td>

                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2">
                        <Button
                          size="sm"
                          className="food-action-btn"
                          onClick={() => handleEditClick(food)}
                        >
                          Sửa
                        </Button>

                        <Button
                          size="sm"
                          className="food-action-toggle"
                          onClick={() => handleToggleStatus(food)}
                        >
                          {food.status === 'available' ? 'Tắt bán' : 'Bật bán'}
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

      {showModal && selectedFood && (
        <EditFoodModal
          show={showModal}
          onClose={() => setShowModal(false)}
          selectedFood={selectedFood}
        />
      )}
    </div>
  );
}
