import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import axiosClient from './api/axiosClient';

import ProductTable from './components/ProductTable';
import ProductForm from './components/ProductForm';
import ProductFilters from './components/ProductFilters';
import Pagination from './components/Pagination';
import DeleteConfirmModal from './components/DeleteConfirmModal';

const LIMIT = 10;

// Đọc page từ URL.
// Nếu page không hợp lệ thì mặc định là 1.
const readPage = (value) => {
  const number = Number(value || 1);

  return Number.isInteger(number) && number > 0
    ? number
    : 1;
};

export default function App() {
  // ==================================================
  // 1. QUẢN LÝ URL VÀ CÁC BỘ LỌC
  // ==================================================

  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const page = readPage(searchParams.get('page'));

  // Input tìm kiếm riêng để debounce.
  const [searchInput, setSearchInput] = useState(search);

  // Cập nhật input khi URL thay đổi.
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Hàm cập nhật query params.
  // Dùng functional update để tránh phụ thuộc vào searchParams cũ.
  const updateParams = useCallback(
    (changes, resetPage = false) => {
      setSearchParams((currentParams) => {
        const next = new URLSearchParams(currentParams);

        Object.entries(changes).forEach(([key, value]) => {
          if (
            value === '' ||
            value === null ||
            value === undefined
          ) {
            next.delete(key);
          } else {
            next.set(key, String(value));
          }
        });

        // Khi đổi search/filter thì quay về trang 1.
        if (resetPage) {
          next.delete('page');
        }

        return next;
      });
    },
    [setSearchParams]
  );

  // ==================================================
  // 2. DEBOUNCE TÌM KIẾM
  // ==================================================

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmedSearch = searchInput.trim();

      if (trimmedSearch !== search) {
        updateParams(
          { q: trimmedSearch },
          true
        );
      }
    }, 350);

    // Hủy timer cũ nếu người dùng tiếp tục nhập.
    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  // ==================================================
  // 3. QUẢN LÝ DANH SÁCH SẢN PHẨM
  // ==================================================

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Mỗi lần refreshKey thay đổi, effect sẽ tải lại dữ liệu.
  const [refreshKey, setRefreshKey] = useState(0);

  // Dùng để nhận diện request mới nhất.
  // Tránh response cũ ghi đè response mới.
  const requestId = useRef(0);

  // Hàm yêu cầu tải lại danh sách.
  const refreshProducts = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  // ==================================================
  // 4. FETCH DANH SÁCH SẢN PHẨM
  // ==================================================

  useEffect(() => {
    const currentRequestId = ++requestId.current;

    setLoading(true);
    setLoadError('');

    const fetchProducts = async () => {
      try {
        const response = await axiosClient.get('/products', {
          params: {
            q: search,
            category,
            status,
            page,
            limit: LIMIT,
          },
        });

        // Nếu request này không phải request mới nhất,
        // bỏ qua response.
        if (currentRequestId !== requestId.current) {
          return;
        }

        const responseData = response.data?.data;
        const responseTotal = Number(response.data?.total) || 0;

        // Đảm bảo data là array.
        setProducts(
          Array.isArray(responseData)
            ? responseData
            : []
        );

        setTotal(responseTotal);

        // Tính số trang dựa trên tổng sản phẩm.
        const totalPages = Math.max(
          1,
          Math.ceil(responseTotal / LIMIT)
        );

        // Nếu trang hiện tại vượt quá số trang hợp lệ,
        // đưa người dùng về trang hợp lệ.
        if (page > totalPages) {
          updateParams(
            {
              page: totalPages === 1
                ? ''
                : totalPages,
            }
          );
        }
      } catch (error) {
        // Bỏ qua lỗi từ request cũ.
        if (currentRequestId !== requestId.current) {
          return;
        }

        setProducts([]);
        setTotal(0);

        setLoadError(
          error.response?.data?.message ||
          'Không thể tải danh sách sản phẩm. Vui lòng thử lại.'
        );
      } finally {
        // Chỉ request mới nhất được tắt loading.
        if (currentRequestId === requestId.current) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    // Khi filter/page/refresh thay đổi,
    // vô hiệu hóa request trước đó.
    return () => {
      requestId.current += 1;
    };
  }, [
    search,
    category,
    status,
    page,
    refreshKey,
    updateParams,
  ]);

  // ==================================================
  // 5. QUẢN LÝ FORM THÊM / SỬA
  // ==================================================

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Mở form thêm sản phẩm.
  const openAdd = () => {
    setEditing(null);
    setFormError('');
    setFormOpen(true);
  };

  // Mở form sửa sản phẩm.
  const openEdit = (product) => {
    setEditing(product);
    setFormError('');
    setFormOpen(true);
  };

  // Đóng form.
  // Không cho đóng khi đang gửi API.
  const closeForm = () => {
    if (saving) return;

    setFormOpen(false);
    setEditing(null);
    setFormError('');
  };

  // ==================================================
  // 6. SUBMIT FORM THÊM / SỬA
  // ==================================================

  const submitForm = async (payload) => {
    if (saving) return;

    setSaving(true);
    setFormError('');

    try {
      if (editing) {
        // Nếu có editing thì cập nhật sản phẩm.
        await axiosClient.put(
          `/products/${editing.id}`,
          payload
        );
      } else {
        // Nếu editing null thì thêm sản phẩm mới.
        await axiosClient.post(
          '/products',
          payload
        );
      }

      // Đóng form sau khi API thành công.
      setFormOpen(false);
      setEditing(null);
      setFormError('');

      // Đưa về trang 1 sau khi thêm/sửa.
      updateParams({}, true);

      // Yêu cầu effect tải lại danh sách.
      // Không gọi API GET thủ công nữa.
      refreshProducts();
    } catch (error) {
      // Nếu API lỗi thì giữ form mở
      // để người dùng có thể sửa và gửi lại.
      setFormError(
        error.response?.data?.message ||
        'Lưu sản phẩm thất bại. Vui lòng thử lại.'
      );
    } finally {
      setSaving(false);
    }
  };

  // ==================================================
  // 7. QUẢN LÝ XÓA SẢN PHẨM
  // ==================================================

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Mở modal xác nhận xóa.
  const openDelete = (product) => {
    setDeleteTarget(product);
    setDeleteError('');
  };

  // Đóng modal xác nhận xóa.
  const closeDelete = () => {
    if (deleting) return;

    setDeleteTarget(null);
    setDeleteError('');
  };

  // Xác nhận xóa sản phẩm.
  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;

    setDeleting(true);
    setDeleteError('');

    try {
      await axiosClient.delete(
        `/products/${deleteTarget.id}`
      );

      // Xóa thành công thì đóng modal.
      setDeleteTarget(null);
      setDeleteError('');

      // Tải lại danh sách.
      // Effect tự xử lý nếu trang hiện tại không còn hợp lệ.
      refreshProducts();
    } catch (error) {
      // Nếu API lỗi, giữ modal mở để người dùng thử lại.
      setDeleteError(
        error.response?.data?.message ||
        'Xóa sản phẩm thất bại. Vui lòng thử lại.'
      );
    } finally {
      setDeleting(false);
    }
  };

  // ==================================================
  // 8. XÓA BỘ LỌC
  // ==================================================

  const clearFilters = () => {
    setSearchInput('');

    updateParams(
      {
        q: '',
        category: '',
        status: '',
      },
      true
    );
  };

  // ==================================================
  // 9. THỬ TẢI LẠI KHI API LỖI
  // ==================================================

  const retryFetch = () => {
    refreshProducts();
  };

  // ==================================================
  // 10. RENDER GIAO DIỆN
  // ==================================================

  return (
    <div className="app-shell">

      {/* HEADER */}
      <header className="header">
        <div className="brand">
          <span className="brand-mark">H</span>

          <span>
            HomeChef <b>Admin</b>
          </span>
        </div>

        <span className="header-caption">
          QUẢN TRỊ SẢN PHẨM
        </span>
      </header>

      {/* MAIN */}
      <main className="main-content">

        {/* TITLE + BUTTON ADD */}
        <div className="title-row">
          <div>
            <p className="eyebrow">
              QUẢN LÝ CỬA HÀNG
            </p>

            <h1>Sản phẩm</h1>

            <p className="subtitle">
              Theo dõi và quản lý danh mục sản phẩm của bạn.
            </p>
          </div>

          <button
            className="btn btn-primary add-btn"
            onClick={openAdd}
          >
            <span>＋</span>
            Thêm sản phẩm
          </button>
        </div>

        {/* CONTENT CARD */}
        <section className="content-card">

          {/* SEARCH + FILTER */}
          <ProductFilters
            search={searchInput}
            category={category}
            status={status}
            onSearch={setSearchInput}
            onCategory={(value) => {
              updateParams(
                { category: value },
                true
              );
            }}
            onStatus={(value) => {
              updateParams(
                { status: value },
                true
              );
            }}
            onClear={clearFilters}
          />

          {/* API ERROR */}
          {loadError && (
            <div className="alert error">
              <span>{loadError}</span>

              <button
                className="btn btn-small btn-secondary"
                onClick={retryFetch}
              >
                Thử lại
              </button>
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="loading">
              <span className="spinner" />
              Đang tải sản phẩm...
            </div>
          )}

          {/* PRODUCT TABLE */}
          {!loading && !loadError && (
            <ProductTable
              products={products}
              onEdit={openEdit}
              onDelete={openDelete}
            />
          )}

          {/* PAGINATION */}
          {!loadError && (
            <Pagination
              page={page}
              total={total}
              limit={LIMIT}
              onPage={(newPage) => {
                updateParams({
                  page: newPage === 1
                    ? ''
                    : newPage,
                });
              }}
            />
          )}
        </section>
      </main>

      {/* ADD / EDIT MODAL */}
      {formOpen && (
        <ProductForm
          product={editing}
          onSubmit={submitForm}
          onClose={closeForm}
          saving={saving}
          serverError={formError}
        />
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <DeleteConfirmModal
          product={deleteTarget}
          onCancel={closeDelete}
          onConfirm={confirmDelete}
          deleting={deleting}
          error={deleteError}
        />
      )}
    </div>
  );
}