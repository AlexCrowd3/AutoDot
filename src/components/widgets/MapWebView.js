import React from "react";
import { WebView } from "react-native-webview";

export default function MapWebView({ places, onSelectPlace }) {
  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <link
      rel="stylesheet"
      href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    />

    <style>
      html, body {
        margin: 0;
        padding: 0;
        height: 100%;
        background: white;
      }

      #map {
        width: 100%;
        height: 100%;
      }

      /* Убираем лишние контролы Leaflet */
      .leaflet-control-attribution {
        display: none !important;
      }

      /* Красивый маркер как в твоём UI */
      .marker {
        background: #ff3b30;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 4px solid white;
        box-shadow: 0 6px 18px rgba(0,0,0,0.25);
      }

      /* Плавный стиль */
      .leaflet-container {
        font-family: -apple-system, BlinkMacSystemFont;
      }
    </style>
  </head>

  <body>
    <div id="map"></div>

    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

    <script>
      const map = L.map("map", {
        zoomControl: false,
        attributionControl: false
      }).setView([59.9311, 30.3609], 13);

      /* ✅ Самая красивая светлая карта */
      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
        {
          maxZoom: 19
        }
      ).addTo(map);

      const places = ${JSON.stringify(places)};

      places.forEach(place => {
        if (!place.latitude || !place.longitude) return;

        const icon = L.divIcon({
          className: "",
          html: "<div class='marker'></div>",
          iconSize: [26, 26],
          iconAnchor: [13, 13]
        });

        const marker = L.marker(
          [place.latitude, place.longitude],
          { icon }
        ).addTo(map);

        marker.on("click", () => {
          window.ReactNativeWebView.postMessage(
            JSON.stringify(place)
          );
        });
      });
    </script>
  </body>
  </html>
  `;

  return (
    <WebView
      originWhitelist={["*"]}
      source={{ html }}
      javaScriptEnabled
      onMessage={(event) => {
        const place = JSON.parse(event.nativeEvent.data);
        onSelectPlace(place);
      }}
    />
  );
}
