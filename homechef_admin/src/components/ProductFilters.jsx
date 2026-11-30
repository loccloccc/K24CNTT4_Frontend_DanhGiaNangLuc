import { categoryNames } from '../data/sample';
export default function ProductFilters({ search, category, status, onSearch, onCategory, onStatus, onClear }) {
  return <div className="filters">
    <label className="search-box"><span aria-hidden="true">⌕</span><input value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Tìm theo tên sản phẩm hoặc SKU..." /></label>
    <select aria-label="Lọc danh mục" value={category} onChange={(e) => onCategory(e.target.value)}><option value="">Tất cả danh mục</option>{Object.entries(categoryNames).map(([id, name]) => <option value={id} key={id}>{name}</option>)}</select>
    <select aria-label="Lọc trạng thái" value={status} onChange={(e) => onStatus(e.target.value)}><option value="">Tất cả trạng thái</option><option value="active">Đang hoạt động</option><option value="inactive">Ngừng hoạt động</option></select>
    {(search || category || status) && <button className="btn btn-secondary clear-btn" onClick={onClear}>Xóa lọc</button>}
  </div>;
}
