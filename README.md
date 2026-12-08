# ☀️ Daylight

A responsive, iOS Weather-inspired dashboard built with React, TypeScript, and Vite. It searches U.S. locations, shows current conditions and hourly and 7-day forecasts, and offers Fahrenheit/Celsius switching and optional browser geolocation.

Weather and geocoding are fetched directly from Open-Meteo in the browser. The app has no backend and does not persist locations or weather data.

## 💡 Run locally

```sh
npm install
npm run dev
```

Use `npm run build` to create a production build and `npm run lint` to check the source.

## 📂 Data sources

- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs)

Browser geolocation requires the user's permission and a secure context (HTTPS or localhost).

## 👨‍💻 Author

Created by Yessenia Martin
