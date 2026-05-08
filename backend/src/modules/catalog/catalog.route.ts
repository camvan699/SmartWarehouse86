Dựa trên BACKEND_RULES.md (Rule 1.1):

Khởi tạo Express Router.

Import CatalogController để gắn các hàm xử lý.

Định nghĩa các route:

GET /standards: Lấy danh sách mã chuẩn.

POST /standards/import: Import Excel (Cần middleware protect và restrictTo('ADMIN')).

POST /extensions: Tạo mã mở rộng.

Export default router này