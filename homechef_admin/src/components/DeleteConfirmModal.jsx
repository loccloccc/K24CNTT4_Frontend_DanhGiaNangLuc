export default function DeleteConfirmModal({ product, onCancel, onConfirm, deleting = false, error = '' }) {
  if (!product) return null;

  return (
    <div className="modal-backdrop" role="presentation" onClick={onCancel}>
      <section
        className="modal delete-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="delete-icon" aria-hidden="true">!</div>
        <div className="delete-modal-content">
          <h2 id="delete-modal-title">Xác nhận xóa sản phẩm</h2>
          <p>Bạn có chắc muốn xóa sản phẩm <strong>{product.name}</strong> không? Hành động này không thể hoàn tác.</p>
          {error && <div className="delete-error" role="alert">{error}</div>}
        </div>
        <div className="delete-actions">
          <button className="btn btn-secondary" type="button" onClick={onCancel} disabled={deleting}>Hủy</button>
          <button className="btn btn-danger delete-confirm-btn" type="button" onClick={onConfirm} disabled={deleting}>
            {deleting ? <><span className="spinner spinner-small" /> Đang xóa...</> : 'Xóa sản phẩm'}
          </button>
        </div>
      </section>
    </div>
  );
}
