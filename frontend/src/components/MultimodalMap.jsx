import { useEffect, useRef } from 'react';

export function MultimodalMap({ viagem }) {
  const mapContainerRef = useRef(null);

  useEffect(() => {
    const container = mapContainerRef.current;
    const L = window.L;
    const mapa = viagem?.mapa;
    if (!container || !L || !mapa) return;

    let ativo = true;

    const map = L.map(container, {
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(map);

    function createCustomMarker(bg, iconText) {
      return L.divIcon({
        className: 'custom-osm-pin',
        html: `
          <div style="
            background-color:${bg};
            color:#ffffff;
            width:34px;
            height:34px;
            border-radius:50%;
            display:flex;
            align-items:center;
            justify-content:center;
            box-shadow:0 3px 8px rgba(0,0,0,0.4);
            border:2.5px solid #ffffff;
            cursor:pointer;
          ">
            <span class="material-icons" style="font-size:18px;line-height:1;">${iconText}</span>
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -18],
      });
    }

    const origemCoords = mapa.origem.coords;
    const destinoCoords = mapa.destino.coords;
    const conexaoCoords = mapa.conexao?.coords || null;

    const linhas = [];

    if (mapa.multimodal && conexaoCoords) {
      const poly1 = L.polyline([origemCoords, conexaoCoords], {
        color: mapa.corLinha1 || '#0284C7',
        weight: 6,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
      poly1.bindPopup(`<div style="font-family:sans-serif;font-size:12px;"><b>${mapa.labelLinha1}</b></div>`);

      const poly2 = L.polyline([conexaoCoords, destinoCoords], {
        color: mapa.corLinha2 || '#EA580C',
        weight: 6,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
      poly2.bindPopup(`<div style="font-family:sans-serif;font-size:12px;"><b>${mapa.labelLinha2}</b></div>`);

      linhas.push(poly1, poly2);

      L.marker(conexaoCoords, { icon: createCustomMarker('#EAB308', 'sync_alt') })
        .addTo(map)
        .bindPopup(`
          <div style="font-family:sans-serif;font-size:12px;">
            <b style="color:#B45309;">Ponto de Conexão</b><br/>
            <b>${mapa.conexao.nome}</b><br/>
            ${mapa.conexao.detalhe}
          </div>
        `);
    } else {
      const poly = L.polyline([origemCoords, destinoCoords], {
        color: mapa.corLinha1 || '#0284C7',
        weight: mapa.aereo ? 4 : 6,
        opacity: 0.95,
        dashArray: mapa.aereo ? '10, 10' : null,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
      poly.bindPopup(`<div style="font-family:sans-serif;font-size:12px;"><b>${mapa.labelLinha1}</b></div>`);
      linhas.push(poly);
    }

    L.marker(origemCoords, {
      icon: createCustomMarker(mapa.origem.cor || '#0284C7', mapa.origem.icone || 'location_on'),
    })
      .addTo(map)
      .bindPopup(`
        <div style="font-family:sans-serif;font-size:12px;">
          <b>Origem</b><br/>
          ${mapa.origem.nome}<br/>
          Partida: ${mapa.origem.hora}
        </div>
      `);

    L.marker(destinoCoords, {
      icon: createCustomMarker(mapa.destino.cor || '#EA580C', mapa.destino.icone || 'flag'),
    })
      .addTo(map)
      .bindPopup(`
        <div style="font-family:sans-serif;font-size:12px;">
          <b>Destino</b><br/>
          ${mapa.destino.nome}<br/>
          Chegada: ${mapa.destino.hora}
        </div>
      `);

    const pontos = conexaoCoords
      ? [origemCoords, conexaoCoords, destinoCoords]
      : [origemCoords, destinoCoords];
    map.fitBounds(L.latLngBounds(pontos), { padding: [40, 40] });

    async function buscarRotaOSRM() {
      if (mapa.aereo) return;
      try {
        const osrmBase = 'https://router.project-osrm.org/route/v1/driving/';
        const segmentos = conexaoCoords
          ? [
              [origemCoords, conexaoCoords],
              [conexaoCoords, destinoCoords],
            ]
          : [[origemCoords, destinoCoords]];

        const requisicoes = segmentos.map(([a, b]) =>
          fetch(`${osrmBase}${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`).then(
            (res) => res.json()
          )
        );

        const resultados = await Promise.all(requisicoes);
        if (!ativo) return;

        let atualizado = false;
        resultados.forEach((data, idx) => {
          if (data?.routes?.length > 0 && linhas[idx]) {
            const coords = data.routes[0].geometry.coordinates.map((pt) => [pt[1], pt[0]]);
            linhas[idx].setLatLngs(coords);
            atualizado = true;
          }
        });

        if (atualizado) {
          map.fitBounds(L.featureGroup(linhas).getBounds(), { padding: [35, 35] });
        }
      } catch (err) {
        console.info('OSRM: mantendo traçado direto de contingência.', err);
      }
    }

    buscarRotaOSRM();

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    function handleResize() {
      map.invalidateSize();
    }
    window.addEventListener('resize', handleResize);

    return () => {
      ativo = false;
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      map.remove();
    };
  }, [viagem]);

  return <div ref={mapContainerRef} className="w-full h-full z-10" />;
}
