import { useEffect, useMemo, useState, type JSX } from 'react';
import { Table, Button, Spinner, Modal } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import {
  fetchCombosThunk,
  updateComboThunk,
} from '../redux/actions/comboAction';
import type { ComboModel } from '../models/ComboModel';
import EditComboModal from '../components/EditComboModal';
import '../style/ComboTab.css';

interface ComboFormData {
  name: string;
  categoryId: string;
  price: number | string;
  description: string;
  image: string;
  foods: {
    foodId: string;
    quantity: number | string;
  }[];
}

const formatUpdateCombo = (form: ComboFormData) => ({
  name: form.name,
  categoryId: form.categoryId,
  price: Number(form.price),
  description: form.description,
  image: form.image,
  foods: form.foods.map(f => ({
    foodId: f.foodId,
    quantity: Number(f.quantity),
  })),
});

export default function ComboTab(): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();

  const { combos = [], loading = false } = useSelector(
    (state: RootState) => state.combo,
  );

  const [selectedCombo, setSelectedCombo] = useState<ComboModel | null>(null);
  const [showModal, setShowModal] = useState(false);

  const [dialog, setDialog] = useState({
    show: false,
    message: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        await dispatch(fetchCombosThunk()).unwrap();
      } catch (err: any) {
        setDialog({
          show: true,
          message: err?.message || 'Lỗi tải danh sách combo',
        });
      }
    };

    fetchData();
  }, [dispatch]);

  const totalCombos = useMemo(() => combos.length, [combos]);

  const formatVND = (n: number) =>
    new Intl.NumberFormat('vi-VN').format(n) + ' VND';

  const handleToggleStatus = async (combo: ComboModel) => {
    const status = combo.status === 'available' ? 'unavailable' : 'available';

    try {
      await dispatch(
        updateComboThunk({
          id: combo._id,
          data: { status },
        }),
      ).unwrap();
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Lỗi cập nhật trạng thái combo',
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
    <div className="combo-page">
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

      <div className="combo-card">
        {/* HEADER */}
        <div className="combo-header">
          <div className="combo-title-wrap">
            <div className="combo-icon">🍱</div>
            <div>
              <h3 className="combo-title">Quản lý Combo</h3>
              <div className="combo-sub">Tổng: {totalCombos}</div>
            </div>
          </div>

          {loading && <Spinner size="sm" />}
        </div>

        {/* TABLE */}
        <div className="combo-scroll">
          <Table className="combo-table" hover>
            <thead className="combo-table-head">
              <tr>
                <th>#</th>
                <th>Combo</th>
                <th>Danh mục</th>
                <th>Số món</th>
                <th>Giá</th>
                <th>Trạng thái</th>
                <th className="text-end">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {combos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="combo-empty">
                    Không có combo
                  </td>
                </tr>
              ) : (
                combos.map((combo, idx) => (
                  <tr key={combo._id}>
                    <td>{idx + 1}</td>

                    <td className="combo-cell-name">
                      <div className="d-flex align-items-center gap-2">
                        <img src={combo.image} className="combo-thumb" />
                        <div>
                          <div className="fw-semibold">{combo.name}</div>
                          <div className="text-secondary small">
                            {combo.description}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>{combo.categoryId?.name || '—'}</td>

                    <td>{combo.foods?.length || 0}</td>

                    <td>{formatVND(combo.price)}</td>

                    <td>{badge(combo.status)}</td>

                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2">
                        <Button
                          size="sm"
                          className="combo-action-btn"
                          onClick={() => {
                            setSelectedCombo(combo);
                            setShowModal(true);
                          }}
                        >
                          Sửa
                        </Button>

                        <Button
                          size="sm"
                          className="combo-action-toggle"
                          onClick={() => handleToggleStatus(combo)}
                        >
                          {combo.status === 'available' ? 'Tắt bán' : 'Bật bán'}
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

      {showModal && selectedCombo && (
        <EditComboModal
          show={showModal}
          onClose={() => setShowModal(false)}
          combo={selectedCombo}
          onSave={async (id, form) => {
            try {
              await dispatch(
                updateComboThunk({
                  id,
                  data: formatUpdateCombo(form),
                }),
              ).unwrap();

              await dispatch(fetchCombosThunk()).unwrap();
              setShowModal(false);
            } catch (err: any) {
              setDialog({
                show: true,
                message: err?.message || 'Lỗi cập nhật combo',
              });
            }
          }}
        />
      )}
    </div>
  );
}
