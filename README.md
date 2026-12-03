# DENTORA | دنتورا

وب‌سایت مفهومی فارسی و راست‌چین دندان‌پزشکی، با React، TypeScript، Vite و GSAP. تصاویر اختصاصی‌اند و تصویر یک مرکز درمانی واقعی محسوب نمی‌شوند. فرم صرفاً اعتبارسنجی محلی دارد و داده‌ای ارسال یا ذخیره نمی‌کند.

## اجرا در ویندوز

Node.js 22.12 یا بالاتر لازم است. در پوشهٔ پروژه اجرا کنید:

```powershell
npm ci
npm run dev
npm run build
npm run preview
```

آدرس پیش‌فرض توسعه `http://127.0.0.1:5173` و آدرس پیش‌نمایش خروجی `http://127.0.0.1:4173` است. اجرای build ابتدا تایپ‌ها را بررسی می‌کند و سپس محتوای اولیهٔ صفحه را در فایل HTML خروجی قرار می‌دهد.

## انتشار

خروجی ایستا در `dist` است. مسیر دارایی‌ها نسبی است و سایت در ریشهٔ دامنه یا مسیر یک مخزن کار می‌کند.

- **GitHub Pages** — در تنظیمات Pages گزینهٔ GitHub Actions را انتخاب کنید. در گردش کار، روی Node.js 22 یا بالاتر `npm ci` و `npm run build` را اجرا کنید. سپس پوشهٔ `dist` را با اکشن رسمی Pages بارگذاری و منتشر کنید. [راهنمای انتشار Vite](https://vite.dev/guide/static-deploy.html#github-pages)
- **Cloudflare Pages** — پوشهٔ `dist` را با Direct Upload منتشر کنید یا در ساخت متصل به مخزن، فرمان `npm run build` و پوشهٔ خروجی `dist` را تنظیم کنید. [راهنمای Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

در build انتشار، متغیر محیطی `SITE_URL` را روی نشانی اصلی سایت بگذارید. نشانی باید مسیر مخزن را هم دربر بگیرد، اگر سایت در زیرمسیر منتشر می‌شود. در این صورت build پیوند canonical، نشانی کامل Open Graph، دادهٔ ساخت‌یافته و sitemap را از همان نشانی تولید می‌کند. نمونه در PowerShell:

```powershell
$env:SITE_URL = 'https://your-account.github.io/dentora/'
npm run build
```

## تصاویر

دارایی‌ها در `public/media` ذخیره شده‌اند. تصویر اصلی `hero.webp` با ابعاد ۱۴۴۰ × ۹۶۰ و نسخهٔ موبایل آن `hero-small.webp` با ابعاد ۷۲۰ × ۴۸۰ است. فایل‌های `implant.webp` و `veneer.webp` هرکدام ۱۱۰۰ × ۱۱۰۰، `equipment.webp` برابر ۱۱۰۰ × ۷۳۳ و `clinic.webp` برابر ۱۴۴۰ × ۹۶۰ هستند. مدل سه‌بعدی هنگام باز کردن بارگذاری می‌شود و در صورت محدودیت WebGL، رندر ایمپلنت نمایش داده می‌شود.
