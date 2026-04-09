import React, { useEffect, useState } from 'react';
import FoodTab from './FoodTab';
import ComboTab from './ComboTab';
import AddComboModal from '../components/AddComboModal';
import AddFoodModal from '../components/AddFoodModal';
import { useDispatch } from 'react-redux';
import { fetchFoodsThunk } from '../redux/actions/foodAction';
import { fetchCombosThunk } from '../redux/actions/comboAction';
import { fetchCategoriesThunk } from '../redux/actions/categoryActions';
import { Modal, Button } from 'react-bootstrap';
import '../style/ManagementPage.css';

type TabType = 'foods' | 'combos';

const ManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('foods');
  const [showAddComboModal, setShowAddComboModal] = useState(false);
  const [showAddFoodModal, setShowAddFoodModal] = useState(false);

  const [dialog, setDialog] = useState({
    show: false,
    message: '',
  });

  const dispatch = useDispatch<any>();

  useEffect(() => {
    const fetchData = async () => {
      try {
        await dispatch(fetchCategoriesThunk()).unwrap();

        if (activeTab === 'foods') {
          await dispatch(fetchFoodsThunk()).unwrap();
        }

        if (activeTab === 'combos') {
          await dispatch(fetchCombosThunk()).unwrap();
        }
      } catch (err: any) {
        setDialog({
          show: true,
          message: err?.message || 'Lỗi tải dữ liệu',
        });
      }
    };

    fetchData();
  }, [activeTab, dispatch]);

  const renderTabContent = () => {
    if (activeTab === 'foods') return <FoodTab />;
    if (activeTab === 'combos') return <ComboTab />;
    return null;
  };

  return (
    <div className="management-page">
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

      <div className="management-header">
        <div className="management-tabs">
          {(['foods', 'combos'] as TabType[]).map(tab => {
            const active = activeTab === tab;

            return (
              <button
                key={tab}
                className={`tab-chip ${active ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'foods' ? '🍔 Foods' : '🍱 Combos'}
              </button>
            );
          })}
        </div>

        <div className="management-actions">
          <button
            className="btn-add"
            onClick={() => {
              if (activeTab === 'foods') setShowAddFoodModal(true);
              if (activeTab === 'combos') setShowAddComboModal(true);
            }}
          >
            {activeTab === 'foods' ? '+ Thêm món ăn' : '+ Thêm Combo'}
          </button>
        </div>
      </div>

      {renderTabContent()}

      {activeTab === 'foods' && showAddFoodModal && (
        <AddFoodModal
          show={showAddFoodModal}
          onClose={() => setShowAddFoodModal(false)}
        />
      )}

      {activeTab === 'combos' && showAddComboModal && (
        <AddComboModal
          show={showAddComboModal}
          onClose={() => setShowAddComboModal(false)}
        />
      )}
    </div>
  );
};

export default ManagementPage;
