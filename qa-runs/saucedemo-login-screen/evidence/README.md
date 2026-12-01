# Evidence: saucedemo-login-screen

Mục lục bằng chứng test của `saucedemo-login-screen` theo bug và theo test case; chi tiết nằm trong README của từng thư mục.

- **Tạo bởi**: `npm run test:evidence -- saucedemo-login-screen --index-only` · 2026-12-01T06:24:08.261Z (dựng lại mục lục, không chạy test)
- **Số liệu**: 33 test case · 2 thư mục bug
- **Nội dung**: ảnh khung đỏ và dòng "Cần xem"; test case có bug có thêm video
- **Tái hiện độc lập**: thư mục `manual/` của từng bug (`npm run repro`)

## Bug (theo ticket)
| Ticket_BUG | Nội dung | Thư mục |
|---|---|---|
| [id_bug_1]_BUG-01 | TC-028 | [bugs/[id_bug_1]_BUG-01/TC-028](<bugs/[id_bug_1]_BUG-01/TC-028/README.md>) |
| [id_bug_1]_BUG-01 | Tái hiện độc lập | [bugs/[id_bug_1]_BUG-01/manual](<bugs/[id_bug_1]_BUG-01/manual/README.md>) |
| [id_bug_2]_BUG-02 | TC-033 | [bugs/[id_bug_2]_BUG-02/TC-033](<bugs/[id_bug_2]_BUG-02/TC-033/README.md>) |
| [id_bug_2]_BUG-02 | Tái hiện độc lập | [bugs/[id_bug_2]_BUG-02/manual](<bugs/[id_bug_2]_BUG-02/manual/README.md>) |

## Tất cả test case

### (chưa có nhóm: chạy lại evidence)
| Test case | Kết quả | Thư mục |
|---|---|---|
| TC-001 hiển thị đủ ô Username, Password và nút Login | ✅ Passed | [all-cases/TC-001](all-cases/TC-001/README.md) |
| TC-002 ô Password ẩn ký tự khi nhập | ✅ Passed | [all-cases/TC-002](all-cases/TC-002/README.md) |
| TC-003 standard_user đăng nhập thành công | ✅ Passed | [all-cases/TC-003](all-cases/TC-003/README.md) |
| TC-004 đăng nhập bằng phím Enter | ✅ Passed | [all-cases/TC-004](all-cases/TC-004/README.md) |
| TC-005 user hợp lệ problem_user đăng nhập được | ✅ Passed | [all-cases/TC-005](all-cases/TC-005/README.md) |
| TC-006 user hợp lệ performance_glitch_user đăng nhập được | ✅ Passed | [all-cases/TC-006](all-cases/TC-006/README.md) |
| TC-007 user hợp lệ error_user đăng nhập được | ✅ Passed | [all-cases/TC-007](all-cases/TC-007/README.md) |
| TC-008 user hợp lệ visual_user đăng nhập được | ✅ Passed | [all-cases/TC-008](all-cases/TC-008/README.md) |
| TC-009 R1: trống Username + trống Password | ✅ Passed | [all-cases/TC-009](all-cases/TC-009/README.md) |
| TC-010 R2: có Username + trống Password | ✅ Passed | [all-cases/TC-010](all-cases/TC-010/README.md) |
| TC-011 R3: trống Username + có Password | ✅ Passed | [all-cases/TC-011](all-cases/TC-011/README.md) |
| TC-012 sai mật khẩu | ✅ Passed | [all-cases/TC-012](all-cases/TC-012/README.md) |
| TC-013 username không tồn tại | ✅ Passed | [all-cases/TC-013](all-cases/TC-013/README.md) |
| TC-014 sai cả username và mật khẩu | ✅ Passed | [all-cases/TC-014](all-cases/TC-014/README.md) |
| TC-015 username viết hoa bị từ chối | ✅ Passed | [all-cases/TC-015](all-cases/TC-015/README.md) |
| TC-016 username có khoảng trắng đầu bị từ chối | ✅ Passed | [all-cases/TC-016](all-cases/TC-016/README.md) |
| TC-017 mật khẩu thừa khoảng trắng cuối bị từ chối | ✅ Passed | [all-cases/TC-017](all-cases/TC-017/README.md) |
| TC-018 mật khẩu viết hoa bị từ chối | ✅ Passed | [all-cases/TC-018](all-cases/TC-018/README.md) |
| TC-019 username 1000 ký tự không làm lỗi trang | ✅ Passed | [all-cases/TC-019](all-cases/TC-019/README.md) |
| TC-020 tài khoản bị khóa không đăng nhập được | ✅ Passed | [all-cases/TC-020](all-cases/TC-020/README.md) |
| TC-021 tài khoản bị khóa + sai mật khẩu không lộ trạng thái khóa | ✅ Passed | [all-cases/TC-021](all-cases/TC-021/README.md) |
| TC-022 đóng thông báo lỗi bằng nút X | ✅ Passed | [all-cases/TC-022](all-cases/TC-022/README.md) |
| TC-023 mở thẳng /inventory.html khi chưa đăng nhập bị chặn | ✅ Passed | [all-cases/TC-023](all-cases/TC-023/README.md) |
| TC-024 mở thẳng /cart.html khi chưa đăng nhập bị chặn | ✅ Passed | [all-cases/TC-024](all-cases/TC-024/README.md) |
| TC-025 mở thẳng /checkout-step-one.html khi chưa đăng nhập bị chặn | ✅ Passed | [all-cases/TC-025](all-cases/TC-025/README.md) |
| TC-026 đăng xuất về trang đăng nhập và xóa phiên | ✅ Passed | [all-cases/TC-026](all-cases/TC-026/README.md) |
| TC-027 đăng xuất rồi bấm Back không xem lại được trang sản phẩm | ✅ Passed | [all-cases/TC-027](all-cases/TC-027/README.md) |
| TC-029 đăng xuất rồi đăng nhập lại thành công | ✅ Passed | [all-cases/TC-029](all-cases/TC-029/README.md) |
| TC-030 thử lại sau lỗi: thông báo cập nhật, nhập đúng thì vào được | ✅ Passed | [all-cases/TC-030](all-cases/TC-030/README.md) |
| TC-031 tải lại trang vẫn giữ phiên đăng nhập | ✅ Passed | [all-cases/TC-031](all-cases/TC-031/README.md) |
| TC-032 mở thẳng /inventory-item.html khi chưa đăng nhập bị chặn | ✅ Passed | [all-cases/TC-032](all-cases/TC-032/README.md) |
| TC-033 cookie phiên tự tạo không được vào trang bên trong | ❌ Failed · Bug: BUG-02 | [all-cases/TC-033](all-cases/TC-033/README.md) |

### AC-3: Empty fields (decision table)
| Test case | Kết quả | Thư mục |
|---|---|---|
| TC-028 chỉ ô bị thiếu mới bị đánh dấu lỗi (cả 2 chiều) | ❌ Failed · Bug: BUG-01 | [all-cases/TC-028](all-cases/TC-028/README.md) |
