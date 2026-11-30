// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
// Xoá đoạn return bên dưới khi bắt đầu làm bài.

import { useEffect, useState } from "react";
import axiosClient from "./api/axiosClient";
import FormTable from "./components/FormTable";

export default function App() {
  const [dataProduct, setDataProduct] = useState([]);

  const getAllData = async () => {
    try {
      const reponse = await axiosClient.get("/products");
      setDataProduct(reponse.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getAllData();
  }, []);

  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`/products/${id}`);
      getAllData();
    } catch (error) {}
  };

  const [show, setShow] = useState(false);
  const handleAdd = () => {
    setShow(true);
  };
  return (
    <>
      <div className="header">
        <p>HomeChef Admin</p>
      </div>
      <div className="title">
        <h1>Sản phẩm</h1>
        <button onClick={handleAdd}>Thêm sản phẩm</button>
      </div>
      {show && <FormTable close={setShow(false)}></FormTable>}

      <div>
        <table border={1}>
          <thead>
            <tr>
              <th>Tên</th>
              <th>SKU</th>
              <th>Danh mục</th>
              <th>Giá</th>
              <th>Tồn kho</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {dataProduct.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.sku}</td>
                <td>{p.category}</td>
                <td>{p.price}</td>
                <td>{p.stock}</td>
                <td>{p.status}</td>
                <td>
                  <button onClick={() => handleEdit(setShow(true))}>Sửa</button>
                  <button onClick={() => handleDelete(p.id)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
