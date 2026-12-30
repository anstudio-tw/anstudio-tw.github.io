# Justan Chen 陳俊安 作品集

https://anstudio-tw.github.io/

作品與圖像版權所有，未經同意請勿使用。

## 程式架構

| 位置 | 內容 |
|---|---|
| `index.html` | 只放頁面文字與結構 |
| `css/` | `base` 共用、`background` 背景、`cover` 封面、`sections` 各單元、`works` 作品、`dialog` 彈窗、`spine` 軌跡與星芒、`ui` 導航與游標、`depth-and-lang` 立體位移與語言版本 |
| `js/core.js` | 共用工具：滾動、縮放、游標移動、逐幀迴圈、延後載入 |
| `js/data.js` | 影片、作品、公司標誌清單（新增作品改這裡） |
| `js/i18n-dict.js` | 中英日翻譯（新增文字要補這裡） |
| 其他 `js/` | 一個檔案管一項功能，檔名即功能 |

規則：同一個元件的樣式只寫在一個檔案；不要在頁面底部追加覆蓋樣式；改過 `css/`、`js/` 後，把 `index.html` 裡的 `?v=` 數字加一。
