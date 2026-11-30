import { useEffect, useState } from 'react';
import { categoryNames } from '../data/sample';

const emptyForm = { name: '', sku: '', category: 'cookware', price: '', stock: '', status: 'active' };
export default function ProductForm({ product = null, onSubmit, onClose, saving = false, serverError = '' }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  useEffect(() => { setForm(product ? { name: product.name ?? '', sku: product.sku ?? '', category: product.category ?? 'cookware', price: String(product.price ?? ''), stock: String(product.stock ?? ''), status: product.status ?? 'active' } : emptyForm); setErrors({}); }, [product]);
  const change = (e) => { const { name, value } = e.target; setForm((prev) => ({ ...prev, [name]: value })); setErrors((prev) => ({ ...prev, [name]: '' })); };
  const validate = () => {
    const next = {};
    if (form.name.trim().length < 3 || form.name.trim().length > 100) next.name = 'Tên sản phẩm từ 3 đến 100 ký tự.';
    if (!/^[A-Z]{3}\d{5}$/.test(form.sku.trim())) next.sku = 'SKU phải theo dạng ABC12345 (3 chữ in hoa + 5 số).';
    if (!form.category) next.category = 'Vui lòng chọn danh mục.';
    if (form.price === '' || Number(form.price) <= 0 || !Number.isFinite(Number(form.price))) next.price = 'Giá phải lớn hơn 0.';
    if (form.stock === '' || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) next.stock = 'Tồn kho phải là số nguyên không âm.';
    setErrors(next); return Object.keys(next).length === 0;
  };
  const submit = (e) => { e.preventDefault(); if (validate()) onSubmit({ ...form, name: form.name.trim(), sku: form.sku.trim(), price: Number(form.price), stock: Number(form.stock) }); };
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="product-form-title">
      <div className="modal-head"><div><p className="eyebrow">QUẢN LÝ KHO</p><h2 id="product-form-title">{product ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}</h2></div><button className="close-btn" type="button" onClick={onClose} aria-label="Đóng">×</button></div>
      {serverError && <div className="alert error">{serverError}</div>}
      <form onSubmit={submit} className="product-form">
        <label className="field full">Tên sản phẩm<input name="name" value={form.name} onChange={change} placeholder="VD: Nồi inox 3 đáy 24cm" maxLength={100} />{errors.name && <small className="field-error">{errors.name}</small>}</label>
        <label className="field">SKU<input name="sku" value={form.sku} onChange={change} placeholder="ABC12345" maxLength={8} />{errors.sku && <small className="field-error">{errors.sku}</small>}</label>
        <label className="field">Danh mục<select name="category" value={form.category} onChange={change}>{Object.entries(categoryNames).map(([id, label]) => <option value={id} key={id}>{label}</option>)}</select>{errors.category && <small className="field-error">{errors.category}</small>}</label>
        <label className="field">Giá (VNĐ)<input name="price" type="number" min="1" step="1000" value={form.price} onChange={change} placeholder="Giá bán" />{errors.price && <small className="field-error">{errors.price}</small>}</label>
        <label className="field">Tồn kho<input name="stock" type="number" min="0" step="1" value={form.stock} onChange={change} placeholder="Số lượng" />{errors.stock && <small className="field-error">{errors.stock}</small>}</label>
        <label className="field full">Trạng thái<select name="status" value={form.status} onChange={change}><option value="active">Đang hoạt động</option><option value="inactive">Ngừng hoạt động</option></select></label>
        <div className="form-actions full"><button type="button" className="btn btn-secondary" onClick={onClose}>Hủy</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Đang lưu...' : product ? 'Lưu thay đổi' : 'Thêm sản phẩm'}</button></div>
      </form>
    </section>
  </div>;
}
