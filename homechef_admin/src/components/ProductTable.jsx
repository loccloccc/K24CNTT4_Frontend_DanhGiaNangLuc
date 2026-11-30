import { categoryNames } from '../data/sample';

const formatCurrency = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value) || 0);

export default function ProductTable({ products = [], onEdit, onDelete }) {
  if (!products.length) return <div className="empty-state">Không có sản phẩm phù hợp.</div>;
  return (
    <div className="table-wrap">
      <table className="product-table">
        <thead><tr><th>Tên sản phẩm</th><th>SKU</th><th>Danh mục</th><th>Giá</th><th>Tồn kho</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} data-testid="product-row">
              <td className="product-name">{p.name}</td>
              <td><span className="sku">{p.sku}</span></td>
              <td>{categoryNames[p.category] || p.category}</td>
              <td className="price">{formatCurrency(p.price)}</td>
              <td><span className={Number(p.stock) === 0 ? 'stock out' : 'stock'}>{p.stock}</span></td>
              <td><span data-testid="product-status" className={`status ${p.status === 'active' ? 'active' : 'inactive'}`}>{p.status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động'}</span></td>
              <td className="actions"><button className="btn btn-small btn-secondary" onClick={() => onEdit?.(p)}>Sửa</button><button className="btn btn-small btn-danger" onClick={() => onDelete?.(p)}>Xóa</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
