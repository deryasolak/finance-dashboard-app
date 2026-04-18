# finance-dashboard-app

Finance Flow, tek portta calisan full-stack bir kisisel finans panelidir.

## Ozellikler

- JWT tabanli giris ve kayit
- Yerel SQLite veritabani
- Kategori ve islem CRUD
- Filtreleme, arama, siralama
- Ozet kartlari ve grafikler
- CSV export
- Tek komutla calisan backend + frontend

## Teknolojiler

- Node.js
- Express
- TypeScript
- better-sqlite3
- Vanilla JS frontend

## Kurulum

```bash
npm install
npm run dev
```

Uygulama:

- Dashboard: `http://localhost:3000`
- Health check: `http://localhost:3000/health`

## Demo Hesap

- E-posta: `test@example.com`
- Sifre: `password123`

## Proje Yapisi

```text
public/   frontend arayuzu
src/      backend kaynak kodu
prisma/   onceki schema ve seed referanslari
```

## Notlar

- `.env` ve `dev.db` git'e dahil edilmez.
- Uygulama ilk acilista gerekli lokal tablo ve ornek verileri olusturur.
