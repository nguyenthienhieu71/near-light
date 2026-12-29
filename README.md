# Gần Ánh Sáng

Bay xuyên qua bầu trời thật với tốc độ sát ánh sáng, và xem thuyết tương đối hẹp làm gì với những vì sao.

**[Mở trên trình duyệt](https://nguyenthienhieu71.github.io/gan-anh-sang/)** · Tiếng Việt và English

![Bầu trời ở 92,5% tốc độ ánh sáng, các chòm sao dồn về phía trước](docs/2.jpg)

## Bạn thấy gì

- **Sao dồn về phía trước.** Đó là quang sai: bay càng nhanh, bầu trời càng co lại quanh hướng bay.
- **Sao đổi màu.** Phía trước xanh dần, phía sau đỏ rồi tắt. Ở tốc độ rất cao, bức xạ nền vũ trụ hiện ra thành một đốm sáng ngay trước mũi tàu.
- **Hai chiếc đồng hồ.** Bay tới Betelgeuse mất vài năm trên tàu, còn ở Trái Đất đã trôi qua mấy trăm năm.
- Bật tắt từng hiệu ứng để biết cái nào gây ra cái gì, hoặc chuyển sang **Tự lái** và kéo tới 99,99…%.

| 35,8% | 99,88% |
|---|---|
| ![](docs/1.jpg) | ![](docs/3.jpg) |

## Tính thế nào

25.791 ngôi sao nằm đúng vị trí trong không gian ba chiều, vẽ bằng WebGL 2. Mỗi khung hình, card đồ họa tính lại hướng, màu và độ sáng của từng ngôi sao. Tàu tăng tốc đều 1 g nửa đường đầu, quay đầu, rồi hãm 1 g nửa đường sau.

| Tệp | Việc |
|---|---|
| `src/relativity.ts` | Công thức: đồng hồ, quãng đường, quang sai, Doppler |
| `src/relativity.test.ts` | Đối chiếu với kết quả đã biết |
| `src/shaders.ts`, `src/sky.ts` | Cùng công thức đó cho từng ngôi sao trên card đồ họa |
| `tools/build-stars.mjs` | Nén danh mục sao thành `public/stars.bin`, 16 byte mỗi sao |

## Chỗ nào chưa thật

- Dải Ngân Hà mờ phía sau là hình tôi dựng bằng công thức, không phải ảnh chụp.
- Độ sáng được nén lại như mắt đang thích nghi, và màu sao đậm hơn mắt thường thấy một chút. Nếu không thì màn hình chỉ có trắng xóa hoặc đen kịt.
- 851 ngôi sao không có số đo khoảng cách đáng tin được đặt ở 1.000 parsec.

## Chạy trên máy

```bash
npm install
npm run dev      # mở http://localhost:5173
npm test
npm run build    # ra thư mục dist, chỉ gồm tệp tĩnh
```

Cần Node 22.18 trở lên. Mỗi lần đẩy lên `main`, GitHub Actions chạy test, build rồi đưa lên GitHub Pages.

## Dữ liệu

- [HYG Database](https://github.com/astronexus/HYG-Database) v4.1, giấy phép CC BY-SA 4.0. `public/stars.bin` được làm từ đây nên cũng theo giấy phép này.
- Đường nối chòm sao từ [d3-celestial](https://github.com/ofrohn/d3-celestial), giấy phép BSD 3-Clause.
- Phông chữ Anybody và Be Vietnam Pro theo giấy phép SIL Open Font License.

Mã nguồn theo giấy phép [MIT](LICENSE).
