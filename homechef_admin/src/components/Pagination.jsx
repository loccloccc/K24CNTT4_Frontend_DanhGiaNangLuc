export default function Pagination({ page, total, limit, onPage }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  const start = total ? (page - 1) * limit + 1 : 0;
  const end = Math.min(page * limit, total);
  return <div className="pagination"><span>Hiển thị <b>{start}-{end}</b> trên <b>{total}</b> sản phẩm</span><div className="page-controls"><button className="btn btn-secondary btn-small" disabled={page <= 1} onClick={() => onPage(page - 1)}>Trước</button><span className="page-number">Trang {page}/{pages}</span><button className="btn btn-secondary btn-small" disabled={page >= pages} onClick={() => onPage(page + 1)}>Sau</button></div></div>;
}
