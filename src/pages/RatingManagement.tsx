import { useEffect, useMemo, useState } from 'react';
import { Table, Button, Form, Spinner, Modal } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  fetchAllRatingsThunk,
  replyRatingThunk,
} from '../redux/actions/ratingAction';
import {
  ratingSelector,
  ratingLoadingSelector,
} from '../redux/reducer/ratingReducer';
import '../style/RatingManagement.css';
import type { RatingModel } from '../models/RatingModel';

export default function RatingManagement({
  itemId,
  itemType,
}: {
  itemId: string;
  itemType: 'Food' | 'Combo';
}) {
  const dispatch = useAppDispatch();
  const ratings = useAppSelector(ratingSelector);
  const loading = useAppSelector(ratingLoadingSelector);

  const [ratingFilter, setRatingFilter] = useState<'' | 1 | 2 | 3 | 4 | 5>('');

  const [showModal, setShowModal] = useState(false);
  const [selectedRating, setSelectedRating] = useState<RatingModel | null>(
    null,
  );
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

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
        await dispatch(
          fetchAllRatingsThunk({
            itemId: itemId === 'all' ? undefined : itemId,
            itemType: itemId === 'all' ? undefined : itemType,
          }),
        ).unwrap();
      } catch (err: any) {
        setDialog({
          show: true,
          message: err?.message || 'Lỗi tải danh sách đánh giá',
        });
      }
    };

    fetchData();
  }, [dispatch, itemId, itemType]);

  const visibleRatings = useMemo(() => {
    let arr = ratings || [];
    if (ratingFilter) {
      arr = arr.filter(r => r.stars === Number(ratingFilter));
    }
    return arr;
  }, [ratings, ratingFilter]);

  const totalRatings = visibleRatings.length;

  const openModal = (rating: RatingModel) => {
    setSelectedRating(rating);
    setReplyText(rating.replyMessage || '');
    setShowModal(true);
  };

  const handleReply = async () => {
    if (!selectedRating) return;

    setReplyLoading(true);

    try {
      await dispatch(
        replyRatingThunk({
          id: selectedRating._id,
          data: { replyMessage: replyText },
        }),
      ).unwrap();

      setSuccessDialog({
        show: true,
        message: 'Phản hồi đánh giá thành công',
      });

      setShowModal(false);

      await dispatch(
        fetchAllRatingsThunk({
          itemId: itemId === 'all' ? undefined : itemId,
          itemType: itemId === 'all' ? undefined : itemType,
        }),
      ).unwrap();
    } catch (err: any) {
      setDialog({
        show: true,
        message: err?.message || 'Gửi phản hồi thất bại',
      });
    } finally {
      setReplyLoading(false);
    }
  };

  const renderStars = (n: number) => (
    <span className="stars">{'★'.repeat(n)}</span>
  );

  return (
    <div className="invoice-page">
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

      <div className="inv-card">
        {/* HEADER */}
        <div className="inv-header">
          <div className="inv-title-wrap">
            <div className="icon-circle">⭐</div>
            <div>
              <h3 className="inv-title">Quản lý đánh giá</h3>
              <div className="inv-sub">Tổng đánh giá: {totalRatings}</div>
            </div>
          </div>

          {loading && <Spinner animation="border" size="sm" />}
        </div>

        {/* FILTER */}
        <div className="inv-toolbar">
          <div className="inv-filters">
            <Form.Select
              value={ratingFilter}
              onChange={e => setRatingFilter(e.target.value as any)}
            >
              <option value="">Tất cả</option>
              {[5, 4, 3, 2, 1].map(n => (
                <option key={n} value={n}>
                  {n} sao
                </option>
              ))}
            </Form.Select>

            <Button onClick={() => setRatingFilter('')}>Xoá bộ lọc</Button>
          </div>
        </div>

        {/* TABLE */}
        <div className="inv-scroll">
          <Table className="table-modern" hover>
            <thead className="table-head">
              <tr>
                <th>#</th>
                <th>Người dùng</th>
                <th>Đánh giá</th>
                <th>Tiêu đề</th>
                <th>Nội dung</th>
                <th>Phản hồi</th>
                <th className="text-end">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="empty-state">
                    <Spinner size="sm" /> Đang tải...
                  </td>
                </tr>
              ) : visibleRatings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-state">
                    Không có đánh giá nào
                  </td>
                </tr>
              ) : (
                visibleRatings.map((r, i) => (
                  <tr key={r._id}>
                    <td>{i + 1}</td>
                    <td>{r.userId?.fullName || '-'}</td>
                    <td>{renderStars(r.stars)}</td>
                    <td>{r.ratingTitle || '-'}</td>
                    <td>{r.ratingMessage || '-'}</td>
                    <td>{r.replyMessage || '-'}</td>

                    <td className="text-end">
                      <Button
                        size="sm"
                        className="action-btn"
                        onClick={() => openModal(r)}
                      >
                        Phản hồi
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      </div>

      {/* MODAL */}
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        centered
        className="rm-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title className="rm-title">
            <span className="rm-icon">💬</span>
            Phản hồi đánh giá
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {selectedRating && (
            <div className="rm-content">
              {/* USER INFO */}
              <div className="rm-user">
                <div className="rm-avatar">
                  {selectedRating.userId?.fullName?.charAt(0) || 'U'}
                </div>

                <div>
                  <div className="rm-name">
                    {selectedRating.userId?.fullName || 'Người dùng'}
                  </div>

                  <div className="rm-stars">
                    {'★'.repeat(selectedRating.stars)}
                  </div>
                </div>
              </div>

              {/* ORIGINAL REVIEW */}
              <div className="rm-review">
                <div className="rm-label">Đánh giá của khách</div>

                <div className="rm-review-box">
                  <div className="rm-review-title">
                    {selectedRating.ratingTitle || 'Không có tiêu đề'}
                  </div>

                  <div className="rm-review-message">
                    {selectedRating.ratingMessage || 'Không có nội dung'}
                  </div>
                </div>
              </div>

              {/* REPLY */}
              <div className="rm-reply">
                <div className="rm-label">Phản hồi của bạn</div>

                <Form.Control
                  as="textarea"
                  rows={4}
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  placeholder="Viết phản hồi chuyên nghiệp, thân thiện..."
                  className="rm-textarea"
                />
              </div>
            </div>
          )}
        </Modal.Body>

        <Modal.Footer className="rm-footer">
          <Button
            variant="light"
            onClick={() => setShowModal(false)}
            className="rm-cancel"
          >
            Huỷ
          </Button>

          <Button
            onClick={handleReply}
            disabled={replyLoading}
            className="rm-submit"
          >
            {replyLoading ? <Spinner size="sm" /> : 'Gửi phản hồi'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
