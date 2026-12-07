# MySpotify – Hướng dẫn chạy app

Tài liệu gồm 2 chương, làm lần lượt theo thứ tự:

- **Chương 1:** Cài đặt (làm một lần duy nhất)
- **Chương 2:** Cách chạy app (làm mỗi lần muốn chạy)

> Các lệnh Windows dùng **PowerShell** (terminal mặc định của VS Code). Nếu đầu dòng terminal có `(venv)` thì gõ `deactivate` trước.

---

## Chương 1: Cài đặt

### Bước 1: Cài Node.js và Git

- Tải [Node.js](https://nodejs.org) bản **LTS** và [Git](https://git-scm.com).
- Kiểm tra đã cài thành công:
  ```bash
  node -v
  git --version
  ```

### Bước 2: Cài Android Studio và tạo máy ảo

1. Cài [Android Studio](https://developer.android.com/studio).
2. Mở Android Studio → **More Actions → Virtual Device Manager** → **Create Device**.
3. Chọn một máy (ví dụ **Pixel 4**) và một System Image (Android 13 trở lên), rồi bấm **Finish**.
   - Windows/Intel: chọn image **x86_64**.
   - Mac chip Apple (M1/M2/M3…): chọn image **arm64**.

### Bước 3: Tải project

```bash
git clone <link-repo-của-project>
cd MySpotify
```

### Bước 4: Cài thư viện của project

Chạy trong thư mục gốc của project (thư mục có file `package.json`):

```bash
npm install
```

> Mỗi lần `git pull` mà `package.json` thay đổi, chạy lại `npm install` trước khi chạy app.

### Bước 5: Tạo file `.env`

File `.env` không được đưa lên Git, nên phải tự tạo. Tạo file tên `.env` trong thư mục gốc của project, nội dung:

```env
EXPO_PUBLIC_API_URL=http://157.66.100.87:8080/api
```

Backend chạy trên chính máy tính của bạn thì dùng `http://10.0.2.2:8080/api` (trong máy ảo, `localhost` là chính máy ảo; `10.0.2.2` mới là máy tính).

---

## Chương 2: Cách chạy

Cần **2 terminal riêng**: 1 terminal chỉ để chạy máy ảo, 1 terminal để chạy app.

Trong VS Code, mở terminal mới bằng **Terminal → New Terminal** (`` Ctrl + Shift + ` ``) hoặc nút **+** ở góc panel terminal. Chuyển qua lại giữa các terminal ở danh sách bên phải panel.

### Bước 1: Terminal 1 – Mở máy ảo

Mở một terminal mới, **chỉ dùng cho máy ảo**.

**Windows (PowerShell):**

Xem tên máy ảo đã tạo:
```powershell
& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -list-avds
```

Mở máy ảo (thay `Pixel_4` bằng tên vừa xem):
```powershell
& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd Pixel_4 -memory 2048 -gpu host -no-boot-anim
```

Chờ tới khi điện thoại ảo hiện màn hình chính. **Để nguyên terminal này**, không gõ thêm gì, không tắt: tắt terminal là tắt máy ảo.

> Muốn máy ảo chạy hẳn ở cửa sổ riêng, không chiếm terminal nào, dùng lệnh này thay cho lệnh trên (chạy xong terminal dùng tiếp được):
> ```powershell
> Start-Process "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -ArgumentList "-avd Pixel_4 -memory 2048 -gpu host -no-boot-anim"
> ```
>
> Hoặc: Android Studio → Device Manager → bấm nút ▶ cạnh máy ảo.

<details>
<summary>macOS / Linux</summary>

```bash
# macOS
~/Library/Android/sdk/emulator/emulator -list-avds
~/Library/Android/sdk/emulator/emulator -avd Pixel_4 -no-boot-anim

# Linux
~/Android/Sdk/emulator/emulator -list-avds
~/Android/Sdk/emulator/emulator -avd Pixel_4 -no-boot-anim
```
</details>

### Bước 2: Terminal 2 – Chạy app

Mở **thêm** một terminal mới (giữ Terminal 1 đang chạy máy ảo), vào thư mục project rồi chạy:

```powershell
cd MySpotify
npx expo start
```

### Bước 3: Mở app trên máy ảo

Nhấn phím **`a`** trong Terminal 2. Expo tự cài **Expo Go** vào máy ảo và mở app.

Các phím hay dùng trong terminal Expo:

| Phím | Tác dụng |
|---|---|
| `a` | Mở app trên máy ảo Android |
| `r` | Tải lại app |
| `w` | Mở app trên trình duyệt |
| `Ctrl + C` | Dừng Expo |

---

## Lỗi thường gặp

| Lỗi | Cách sửa |
|---|---|
| `emulator` không được nhận lệnh | Gõ thiếu đường dẫn. Dùng đúng lệnh ở Chương 2 – Bước 1 (có `&` và `$env:LOCALAPPDATA`). |
| `-list-avds` không in ra gì | Chưa tạo máy ảo. Làm lại Chương 1 – Bước 2. |
| `Unexpected token '-avd'` | Đang gõ lệnh dạng Bash trong PowerShell. Dùng đúng lệnh ở Chương 2 – Bước 1 (có `&` ở đầu). |
| Nhấn `a` báo không tìm thấy thiết bị | Máy ảo chưa khởi động xong. Chờ thêm rồi nhấn `a` lại. |
| Expo hỏi `Log in` / `Proceed anonymously`, máy ảo báo `Failed to download remote update` | Chọn **Proceed anonymously** (mũi tên xuống, Enter), rồi nhấn `a` lại. Hoặc chạy `npx expo start --offline` để không bị hỏi. |
| `PluginError: Failed to resolve plugin for module ...` | Thiếu thư viện sau khi pull code. Chạy `npm install` rồi chạy lại. |
| Màn hình máy ảo đen mãi | Mở lại máy ảo, đổi `-gpu host` thành `-gpu swiftshader_indirect`. |
| Cửa sổ máy ảo to quá, tràn khỏi màn hình | Tắt máy ảo, mở file `emulator-user.ini` trong thư mục `.android\avd\<TÊN_AVD>.avd\` (Windows: trong `%USERPROFILE%`, macOS/Linux: trong `~`), sửa `window.y = 0` và `window.scale = 0.4`, rồi mở lại máy ảo. |
| Máy ảo chạy rất chậm | Bật ảo hóa (Virtualization) trong BIOS. Windows: bật Hyper-V hoặc Windows Hypervisor Platform. Linux: bật KVM. |
| App báo "Không kết nối được tới server" | Server backend chưa chạy, hoặc `.env` sai/thiếu (Chương 1 – Bước 5). Mở địa chỉ API bằng trình duyệt để kiểm tra. Sửa `.env` xong chạy `npx expo start -c`. |
| App lỗi lạ hoặc không cập nhật code mới | Xóa bộ nhớ đệm: `npx expo start -c` |
| Báo thiếu module hoặc package | Chạy `npm install` rồi chạy lại. |
| Cổng 8081 đang bị chiếm | Tắt Expo cũ, hoặc nhấn `Y` khi Expo hỏi đổi sang cổng khác. |
| `(venv)` tự bật trong terminal VS Code | Gõ `deactivate`, hoặc vào Settings (`Ctrl + ,`), tìm `python.terminal.activateEnvironment` và bỏ dấu tick. |

---

## Cách nhẹ hơn (không cần máy ảo)

- **Điện thoại thật:** cài app **Expo Go**, chạy `npx expo start`, rồi quét mã QR. Điện thoại và máy tính phải dùng chung Wi-Fi. Nếu không kết nối được, thử `npx expo start --tunnel`.
- **Trình duyệt:** chạy `npx expo start --web`, rồi mở `http://localhost:8081`.
