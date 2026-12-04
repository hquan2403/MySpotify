# MySpotify (Youtify) – Hướng dẫn chạy app

Tài liệu gồm 2 chương, làm lần lượt theo thứ tự:

- **Chương 1:** Cài đặt thư viện (làm một lần duy nhất)
- **Chương 2:** Cách chạy app (làm mỗi lần muốn chạy)

> Các lệnh Windows dùng **PowerShell**. Nếu đầu dòng terminal có `(venv)` thì gõ `deactivate` trước.

---

## Chương 1: Cài đặt thư viện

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

Chờ chạy xong là hoàn tất Chương 1. File `.env` đã có sẵn trong project, không cần tạo hay sửa.

---

## Chương 2: Cách chạy

### Bước 1: Cài môi trường (để terminal nhận Android SDK)

**Windows (PowerShell):**
```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path += ";$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator"
```

> Hai lệnh này chỉ có tác dụng trong cửa sổ terminal đang mở. Mở terminal mới thì phải chạy lại.

<details>
<summary>macOS / Linux</summary>

**macOS:**
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools
```

**Linux:**
```bash
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools
```
</details>

### Bước 2: Mở máy ảo (terminal 1)

Xem tên máy ảo đã tạo:
```bash
emulator -list-avds
```

Mở máy ảo (thay `<TÊN_AVD>` bằng tên vừa xem, ví dụ `Pixel_4`):
```bash
emulator -avd <TÊN_AVD> -no-boot-anim
```

Chờ tới khi điện thoại ảo hiện màn hình chính.

> Có thể mở nhanh hơn bằng cách: Android Studio → Device Manager → bấm nút ▶ cạnh máy ảo.

### Bước 3: Chạy app (terminal 2)

Mở một terminal mới, `cd` vào thư mục project, **chạy lại 2 lệnh ở Bước 1** (vì là terminal mới), rồi chạy:

```bash
npx expo start
```

### Bước 4: Mở app trên máy ảo

Nhấn phím **`a`** trong terminal 2. App sẽ tự mở trên máy ảo.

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
| `emulator` / `adb` không được nhận lệnh | Chưa chạy 2 lệnh ở Chương 2 – Bước 1 trong terminal này. |
| `emulator -list-avds` không in ra gì | Chưa tạo máy ảo. Làm lại Chương 1 – Bước 2. |
| `Unexpected token '-avd'` (Windows) | Đang gõ lệnh dạng Bash trong PowerShell. Chạy Bước 1 để dùng thẳng lệnh `emulator`, hoặc dùng đường dẫn đầy đủ: `& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd <TÊN_AVD>` |
| Nhấn `a` báo không tìm thấy thiết bị | Máy ảo chưa khởi động xong. Chờ thêm rồi nhấn `a` lại. Kiểm tra bằng `adb devices`. |
| Màn hình máy ảo đen mãi | Mở lại máy ảo với `emulator -avd <TÊN_AVD> -gpu swiftshader_indirect` |
| Cửa sổ máy ảo to quá, tràn khỏi màn hình | Tắt máy ảo, mở file `emulator-user.ini` trong thư mục `.android\avd\<TÊN_AVD>.avd\` (Windows: `%USERPROFILE%`, macOS/Linux: `~`), sửa `window.y = 0` và `window.scale = 0.4`, rồi mở lại máy ảo. |
| Máy ảo chạy rất chậm | Bật ảo hóa (Virtualization) trong BIOS. Windows: bật Hyper-V hoặc Windows Hypervisor Platform. Linux: bật KVM. |
| App báo "Không kết nối được tới server" | Server backend chưa chạy hoặc không truy cập được từ máy ảo. Mở địa chỉ API trong `.env` bằng trình duyệt để kiểm tra. Nếu có sửa `.env` thì chạy `npx expo start -c`. |
| App lỗi lạ hoặc không cập nhật code mới | Xóa bộ nhớ đệm: `npx expo start -c` |
| Báo thiếu module hoặc package | Chạy `npm install` rồi chạy lại. |
| Cổng 8081 đang bị chiếm | Tắt Expo cũ, hoặc nhấn `Y` khi Expo hỏi đổi sang cổng khác. |
| `(venv)` tự bật trong terminal VS Code | Gõ `deactivate`, hoặc vào Settings (`Ctrl + ,`), tìm `python.terminal.activateEnvironment` và bỏ dấu tick. |

---

## Cách nhẹ hơn (không cần máy ảo)

- **Điện thoại thật:** cài app **Expo Go**, chạy `npx expo start`, rồi quét mã QR. Điện thoại và máy tính phải dùng chung Wi-Fi. Nếu không kết nối được, thử `npx expo start --tunnel`.
- **Trình duyệt:** chạy `npx expo start --web`, rồi mở `http://localhost:8081`.