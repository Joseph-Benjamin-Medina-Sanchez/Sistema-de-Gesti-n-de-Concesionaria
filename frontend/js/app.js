(() => {

  const API_HOST = window.location.hostname || 'localhost';
  const API_ORIGIN = `http://${API_HOST}:3000`;
  const API_URL = `${API_ORIGIN}/api/vehiculos`;
  const HEALTH_URL = `${API_ORIGIN}/api/health`;

  const ESTADOS_VALIDOS = ['Disponible', 'Vendido', 'En mantenimiento'];
  const PLACA_REGEX = /^[A-Z]{3}-\d{3,4}$/;
  const ANIO_MIN = 1950;
  const ANIO_MAX = new Date().getFullYear() + 1;

  let svgUidCounter = 0;

  const alertBox = document.getElementById('alertBox');
  const alertText = document.getElementById('alertText');
  const apiStatus = document.getElementById('apiStatus');
  const apiStatusText = document.getElementById('apiStatusText');
  const btnIrRegistrar = document.getElementById('btnIrRegistrar');

  const heroAmbient = document.getElementById('heroAmbient');
  const heroWatermark = document.getElementById('heroWatermark');
  const heroIdLabel = document.getElementById('heroIdLabel');
  const heroMarca = document.getElementById('heroMarca');
  const heroModelo = document.getElementById('heroModelo');
  const heroEstadoBadge = document.getElementById('heroEstadoBadge');
  const heroPlacaTag = document.getElementById('heroPlacaTag');
  const heroIconStage = document.getElementById('heroIconStage');
  const heroTimeline = document.getElementById('heroTimeline');
  const btnHeroPrev = document.getElementById('btnHeroPrev');
  const btnHeroNext = document.getElementById('btnHeroNext');
  const btnHeroDetalles = document.getElementById('btnHeroDetalles');
  const btnHeroEditar = document.getElementById('btnHeroEditar');

  const specPlaca = document.getElementById('specPlaca');
  const specAnio = document.getElementById('specAnio');
  const specColor = document.getElementById('specColor');
  const specPrecio = document.getElementById('specPrecio');
  const specEstado = document.getElementById('specEstado');

  const statTotal = document.getElementById('statTotal');
  const statDisponibles = document.getElementById('statDisponibles');
  const statVendidos = document.getElementById('statVendidos');
  const statMantenimiento = document.getElementById('statMantenimiento');
  const statValorTotal = document.getElementById('statValorTotal');

  const statusPills = document.getElementById('statusPills');
  const brandChips = document.getElementById('brandChips');
  const filtroBuscar = document.getElementById('filtroBuscar');
  const filtroEstado = document.getElementById('filtroEstado');
  const ordenSelect = document.getElementById('ordenSelect');
  const btnVistaCards = document.getElementById('btnVistaCards');
  const btnVistaTabla = document.getElementById('btnVistaTabla');
  const btnRefrescar = document.getElementById('btnRefrescar');
  const showroomGrid = document.getElementById('showroomGrid');
  const tableViewWrapper = document.getElementById('tableViewWrapper');
  const vehiculosBody = document.getElementById('vehiculosBody');

  const form = document.getElementById('vehiculoForm');
  const formTitle = document.getElementById('formTitle');
  const editBadge = document.getElementById('editBadge');
  const btnSubmit = document.getElementById('btnSubmit');
  const btnCancelar = document.getElementById('btnCancelar');

  const inputId = document.getElementById('vehiculoId');
  const inputPlaca = document.getElementById('placa');
  const inputMarca = document.getElementById('marca');
  const inputModelo = document.getElementById('modelo');
  const inputAnio = document.getElementById('anio');
  const inputColor = document.getElementById('color');
  const inputPrecio = document.getElementById('precio');
  const inputEstado = document.getElementById('estado');

  const previewEstado = document.getElementById('previewEstado');
  const previewPlaca = document.getElementById('previewPlaca');
  const previewIconStage = document.getElementById('previewIconStage');
  const previewTitulo = document.getElementById('previewTitulo');
  const previewSegmento = document.getElementById('previewSegmento');
  const previewPrecio = document.getElementById('previewPrecio');
  const previewAnio = document.getElementById('previewAnio');
  const previewColor = document.getElementById('previewColor');
  const previewMetodo = document.getElementById('previewMetodo');

  const detailModal = document.getElementById('detailModal');
  const btnCloseDetail = document.getElementById('btnCloseDetail');
  const detailIconStage = document.getElementById('detailIconStage');
  const detailEstadoBadge = document.getElementById('detailEstadoBadge');
  const detailPlacaTag = document.getElementById('detailPlacaTag');
  const detailTitle = document.getElementById('detailTitle');
  const detailPrecio = document.getElementById('detailPrecio');
  const detailId = document.getElementById('detailId');
  const detailPlaca = document.getElementById('detailPlaca');
  const detailMarca = document.getElementById('detailMarca');
  const detailModelo = document.getElementById('detailModelo');
  const detailAnio = document.getElementById('detailAnio');
  const detailColor = document.getElementById('detailColor');
  const detailFecha = document.getElementById('detailFecha');
  const btnDetailEdit = document.getElementById('btnDetailEdit');
  const btnDetailDelete = document.getElementById('btnDetailDelete');

  const deleteModal = document.getElementById('deleteModal');
  const modalMessage = document.getElementById('modalMessage');
  const btnCancelDelete = document.getElementById('btnCancelDelete');
  const btnConfirmDelete = document.getElementById('btnConfirmDelete');

  let inventarioCompleto = [];
  let vehiculosVisibles = [];
  let heroVehicles = [];
  let heroIndex = 0;
  let marcaActiva = '';
  let vistaActual = 'cards';
  let vehiculoEnDetalle = null;
  let vehiculoAEliminar = null;
  let alertTimer = null;

  inputAnio.max = String(ANIO_MAX);

  function formatearPrecio(valor) {
    return new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(Number(valor) || 0);
  }

  function formatearFecha(isoString) {
    if (!isoString) return 'Recién registrado';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return String(isoString);
    return new Intl.DateTimeFormat('es-EC', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(d);
  }

  function escaparHtml(texto) {
    return String(texto ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function obtenerClaseEstado(estado) {
    if (estado === 'Disponible') return 'estado-disponible';
    if (estado === 'Vendido') return 'estado-vendido';
    return 'estado-mantenimiento';
  }

  function resolverSegmentoVehiculo(vehiculo) {
    const texto = `${vehiculo.marca || ''} ${vehiculo.modelo || ''}`.toLowerCase();
    const precio = Number(vehiculo.precio) || 0;

    if (/hilux|d-max|dmax|f-150|f150|ranger|amarok|frontier|l200|pickup|camioneta|ram|silverado/.test(texto)) {
      return { tipo: 'pickup', etiqueta: 'Pickup & Utility 4x4' };
    }

    if (
      /suv|tracker|tucson|cx-5|cx5|rav4|sportage|cr-v|fortuner|explorer|q5|q7|x5|g63|range|tahoe|vitara|kicks|creta|captiva/.test(
        texto
      )
    ) {
      return { tipo: 'suv', etiqueta: 'SUV & Crossover' };
    }

    if (
      /bugatti|ferrari|lamborghini|mclaren|chiron|911|gt|amg|huracan|aventador|r8|supra|corvette|coupe|mustang|camaro|porsche|sport|rs|m4|m3|brz/.test(
        texto
      ) ||
      precio >= 45000
    ) {
      return { tipo: 'sport', etiqueta: 'Sport & Grand Tourer' };
    }

    return { tipo: 'sedan', etiqueta: 'Executive Sedan' };
  }

  function resolverPaletaColor(nombreColor) {
    const c = String(nombreColor || '').toLowerCase();

    if (c.includes('rojo') || c.includes('vino') || c.includes('carmes') || c.includes('granate')) {
      return {
        dot: '#ef4444',
        top: '#ff5f56',
        mid: '#dc2626',
        dark: '#7f1d1d',
        stroke: '#fca5a5',
        glow: 'rgba(239, 68, 68, 0.28)',
      };
    }
    if (c.includes('azul') || c.includes('celeste') || c.includes('marino')) {
      return {
        dot: '#3b82f6',
        top: '#60a5fa',
        mid: '#2563eb',
        dark: '#1e3a8a',
        stroke: '#93c5fd',
        glow: 'rgba(59, 130, 246, 0.28)',
      };
    }
    if (c.includes('blanco') || c.includes('perla') || c.includes('marfil')) {
      return {
        dot: '#f8fafc',
        top: '#ffffff',
        mid: '#dbe3ee',
        dark: '#94a3b8',
        stroke: '#ffffff',
        glow: 'rgba(226, 232, 240, 0.22)',
      };
    }
    if (c.includes('gris') || c.includes('plata') || c.includes('titanio') || c.includes('plomo')) {
      return {
        dot: '#94a3b8',
        top: '#cbd5e1',
        mid: '#64748b',
        dark: '#334155',
        stroke: '#e2e8f0',
        glow: 'rgba(148, 163, 184, 0.24)',
      };
    }
    if (c.includes('verde') || c.includes('esmeralda') || c.includes('oliva')) {
      return {
        dot: '#10b981',
        top: '#34d399',
        mid: '#059669',
        dark: '#064e3b',
        stroke: '#6ee7b7',
        glow: 'rgba(16, 185, 129, 0.26)',
      };
    }
    if (c.includes('amarillo') || c.includes('dorado') || c.includes('oro')) {
      return {
        dot: '#facc15',
        top: '#fde047',
        mid: '#eab308',
        dark: '#854d0e',
        stroke: '#fef08a',
        glow: 'rgba(234, 179, 8, 0.26)',
      };
    }
    if (c.includes('naranja') || c.includes('cobre') || c.includes('bronce')) {
      return {
        dot: '#f97316',
        top: '#fb923c',
        mid: '#ea580c',
        dark: '#7c2d12',
        stroke: '#fdba74',
        glow: 'rgba(249, 115, 22, 0.28)',
      };
    }
    if (c.includes('morado') || c.includes('violeta') || c.includes('purpura')) {
      return {
        dot: '#a855f7',
        top: '#c084fc',
        mid: '#7e22ce',
        dark: '#4c1d95',
        stroke: '#e9d5ff',
        glow: 'rgba(168, 85, 247, 0.28)',
      };
    }
    if (c.includes('cafe') || c.includes('café') || c.includes('marron') || c.includes('beige')) {
      return {
        dot: '#b45309',
        top: '#d97706',
        mid: '#92400e',
        dark: '#451a03',
        stroke: '#fcd34d',
        glow: 'rgba(217, 119, 6, 0.24)',
      };
    }

    return {
      dot: '#334155',
      top: '#475569',
      mid: '#1e293b',
      dark: '#090d16',
      stroke: '#94a3b8',
      glow: 'rgba(255, 59, 47, 0.22)',
    };
  }

  function svgRueda(cx, cy, r = 24) {
    const inner = r - 7;
    return `
      <g>
        <circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="#05070c" />
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#111827" stroke="#334155" stroke-width="2.5" />
        <circle cx="${cx}" cy="${cy}" r="${inner}" fill="#0b0f19" stroke="#94a3b8" stroke-width="1.6" />
        <path d="M${cx + 4} ${cy - inner + 3} A${inner - 3} ${inner - 3} 0 0 1 ${cx + inner - 3} ${cy + 3}" stroke="#ff3b2f" stroke-width="3.2" stroke-linecap="round" fill="none" />
        <circle cx="${cx}" cy="${cy}" r="4.5" fill="#e2e8f0" />
        <path d="M${cx} ${cy - inner} L${cx} ${cy + inner} M${cx - inner} ${cy} L${cx + inner} ${cy} M${cx - inner * 0.7} ${cy - inner * 0.7} L${cx + inner * 0.7} ${cy + inner * 0.7} M${cx + inner * 0.7} ${cy - inner * 0.7} L${cx - inner * 0.7} ${cy + inner * 0.7}" stroke="#cbd5e1" stroke-width="1.4" opacity="0.75" />
      </g>
    `;
  }

  function generarEscenaIconoHtml(vehiculo) {
    svgUidCounter += 1;
    const uid = `car_${svgUidCounter}`;
    const seg = resolverSegmentoVehiculo(vehiculo);
    const pal = resolverPaletaColor(vehiculo.color);

    let bodyPaths = '';
    let wheels = '';

    if (seg.tipo === 'suv') {
      bodyPaths = `

        <path d="M44 128 L48 96 Q52 84 68 80 L114 52 Q126 45 148 45 L242 46 Q264 47 278 62 L304 84 L344 92 Q358 96 360 112 L360 130 Q360 138 350 138 L54 138 Q44 138 44 128 Z"
              fill="url(#body_${uid})" stroke="${pal.stroke}" stroke-width="1.8" />

        <path d="M122 54 L238 54 Q256 55 268 68 L286 84 L100 84 L122 54 Z"
              fill="url(#glass_${uid})" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" />
        <line x1="184" y1="54" x2="180" y2="84" stroke="#0b0f19" stroke-width="3" />
        <line x1="238" y1="55" x2="242" y2="84" stroke="#0b0f19" stroke-width="2.5" />

        <path d="M132 43 L244 43" stroke="${pal.stroke}" stroke-width="2.2" stroke-linecap="round" opacity="0.7" />
        <path d="M72 108 L334 106" stroke="${pal.stroke}" stroke-width="1.4" opacity="0.55" />

        <path d="M342 98 L358 103 L356 111 L338 106 Z" fill="#f8fafc" filter="url(#glow_${uid})" />
        <path d="M46 98 L58 98 L56 108 L45 108 Z" fill="#ff3b2f" filter="url(#glow_${uid})" />
      `;
      wheels = svgRueda(106, 138, 26) + svgRueda(296, 138, 26);
    } else if (seg.tipo === 'pickup') {
      bodyPaths = `

        <path d="M38 126 L40 90 Q42 84 52 84 L142 84 L162 52 Q170 46 188 46 L252 46 Q268 47 280 62 L302 84 L348 92 Q360 96 362 112 L362 130 Q362 138 350 138 L48 138 Q38 138 38 126 Z"
              fill="url(#body_${uid})" stroke="${pal.stroke}" stroke-width="1.8" />

        <path d="M170 54 L248 54 Q262 55 272 68 L286 84 L154 84 Z"
              fill="url(#glass_${uid})" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" />
        <line x1="214" y1="54" x2="214" y2="84" stroke="#0b0f19" stroke-width="3" />
        <path d="M56 106 L336 106" stroke="${pal.stroke}" stroke-width="1.3" opacity="0.5" />

        <path d="M344 98 L360 102 L358 111 L340 106 Z" fill="#f8fafc" filter="url(#glow_${uid})" />
        <path d="M39 92 L49 92 L49 108 L39 108 Z" fill="#ff3b2f" filter="url(#glow_${uid})" />
      `;
      wheels = svgRueda(102, 138, 26) + svgRueda(300, 138, 26);
    } else if (seg.tipo === 'sport') {
      bodyPaths = `

        <path d="M38 130 L44 104 Q50 94 74 90 L138 62 Q162 52 196 54 L268 74 L344 92 Q364 98 366 116 L364 132 Q362 138 348 138 L52 138 Q38 138 38 130 Z"
              fill="url(#body_${uid})" stroke="${pal.stroke}" stroke-width="1.8" />

        <path d="M142 66 Q166 57 198 59 L258 78 L118 86 Z"
              fill="url(#glass_${uid})" stroke="rgba(255,255,255,0.3)" stroke-width="1.2" />

        <path d="M196 102 L242 96 L230 124 L184 124 Z" fill="#070a11" opacity="0.65" stroke="${pal.stroke}" stroke-width="1" />
        <path d="M68 112 Q190 98 342 112" stroke="${pal.stroke}" stroke-width="1.5" fill="none" opacity="0.65" />

        <path d="M338 101 L362 108 L356 114 L332 107 Z" fill="#f8fafc" filter="url(#glow_${uid})" />
        <path d="M42 103 L60 100 L58 107 L41 110 Z" fill="#ff3b2f" filter="url(#glow_${uid})" />
      `;
      wheels = svgRueda(106, 138, 25) + svgRueda(298, 138, 25);
    } else {
      bodyPaths = `

        <path d="M42 128 L46 100 Q50 90 72 88 L128 58 Q146 50 176 50 L242 52 Q266 54 286 76 L344 90 Q360 95 362 113 L360 130 Q358 138 346 138 L54 138 Q42 138 42 128 Z"
              fill="url(#body_${uid})" stroke="${pal.stroke}" stroke-width="1.8" />

        <path d="M132 60 Q150 54 176 54 L238 56 Q258 58 274 78 L108 84 Z"
              fill="url(#glass_${uid})" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" />
        <line x1="190" y1="55" x2="186" y2="82" stroke="#0b0f19" stroke-width="3" />
        <path d="M68 108 L338 106" stroke="${pal.stroke}" stroke-width="1.4" opacity="0.55" />

        <path d="M340 98 L359 104 L356 111 L336 105 Z" fill="#f8fafc" filter="url(#glow_${uid})" />
        <path d="M45 99 L60 98 L58 107 L44 108 Z" fill="#ff3b2f" filter="url(#glow_${uid})" />
      `;
      wheels = svgRueda(106, 138, 25) + svgRueda(296, 138, 25);
    }

    const svg = `
      <svg class="car-vector-svg" viewBox="0 0 400 185" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="body_${uid}" x1="40" y1="45" x2="360" y2="145" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${pal.top}" />
            <stop offset="48%" stop-color="${pal.mid}" />
            <stop offset="100%" stop-color="${pal.dark}" />
          </linearGradient>
          <linearGradient id="glass_${uid}" x1="110" y1="50" x2="275" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#1e293b" />
            <stop offset="100%" stop-color="#060911" />
          </linearGradient>
          <filter id="glow_${uid}" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ellipse cx="202" cy="164" rx="166" ry="11" fill="#030509" opacity="0.85" />
        <ellipse cx="202" cy="164" rx="142" ry="5" fill="${pal.dot}" opacity="0.28" />

        ${bodyPaths}
        ${wheels}
      </svg>
      <span class="car-stage-caption">${escaparHtml(seg.etiqueta)}</span>
    `;

    return { html: svg, paleta: pal, segmento: seg };
  }

  function pintarEscenarioIcono(contenedor, vehiculo) {
    if (!contenedor) return;
    const { html, paleta } = generarEscenaIconoHtml(vehiculo);
    contenedor.style.setProperty('--car-glow', paleta.glow);
    contenedor.style.setProperty('--car-accent', paleta.dot);
    contenedor.innerHTML = html;
  }

  function mostrarAlerta(mensaje, tipo = 'success') {
    clearTimeout(alertTimer);
    alertText.textContent = mensaje;
    alertBox.className = `toast ${tipo === 'error' ? 'toast-error' : 'toast-success'}`;
    alertTimer = setTimeout(() => {
      alertBox.classList.add('hidden');
    }, 4800);
  }

  function actualizarHero(listaBase) {
    if (!listaBase || listaBase.length === 0) {
      heroVehicles = [];
      heroWatermark.textContent = 'SHOWROOM';
      heroIdLabel.textContent = 'INVENTARIO VACÍO';
      heroMarca.textContent = 'APEX MOTORS';
      heroModelo.textContent = 'REGISTRA TU PRIMER VEHÍCULO';
      heroPlacaTag.textContent = '---';
      pintarEscenarioIcono(heroIconStage, { marca: 'Apex', modelo: 'GT', color: 'Rojo', precio: 90000 });
      heroTimeline.innerHTML = '';
      specPlaca.textContent = '---';
      specAnio.textContent = '----';
      specColor.textContent = '---';
      specPrecio.textContent = '$0.00';
      specEstado.textContent = 'Sin registros';
      return;
    }

    heroVehicles = [...listaBase]
      .sort((a, b) => Number(b.precio) - Number(a.precio))
      .slice(0, 5);

    if (heroIndex >= heroVehicles.length) {
      heroIndex = 0;
    }

    renderizarTimelineHero();
    mostrarVehiculoEnHero(heroIndex, false);
  }

  function renderizarTimelineHero() {
    heroTimeline.innerHTML = heroVehicles
      .map(
        (v, idx) => `
        <button
          type="button"
          class="timeline-node ${idx === heroIndex ? 'active' : ''}"
          data-hero-idx="${idx}"
          role="tab"
          aria-selected="${idx === heroIndex ? 'true' : 'false'}"
        >
          <span>${escaparHtml(v.marca)} ${escaparHtml(v.modelo)}</span>
          <span class="timeline-dot"></span>
        </button>
      `
      )
      .join('');
  }

  function mostrarVehiculoEnHero(idx, animar = true) {
    const v = heroVehicles[idx];
    if (!v) return;
    heroIndex = idx;

    const paleta = resolverPaletaColor(v.color);

    heroWatermark.textContent = String(v.marca || 'SHOWROOM').toUpperCase();
    heroIdLabel.textContent = `EDICIÓN SELECCIONADA · UNIDAD #${v.id}`;
    heroMarca.textContent = v.marca;
    heroModelo.textContent = v.modelo;
    heroEstadoBadge.textContent = v.estado;
    heroEstadoBadge.className = `estado-badge ${obtenerClaseEstado(v.estado)}`;
    heroPlacaTag.textContent = v.placa;

    specPlaca.textContent = v.placa;
    specAnio.textContent = String(v.anio);
    specColor.textContent = v.color;
    specPrecio.textContent = formatearPrecio(v.precio);
    specEstado.textContent = v.estado;

    heroAmbient.style.background = `radial-gradient(circle at 66% 44%, ${paleta.glow}, transparent 54%)`;

    if (animar) {
      heroIconStage.classList.add('switching');
      setTimeout(() => {
        pintarEscenarioIcono(heroIconStage, v);
        heroIconStage.classList.remove('switching');
      }, 130);
    } else {
      pintarEscenarioIcono(heroIconStage, v);
    }

    heroTimeline.querySelectorAll('.timeline-node').forEach((btn, i) => {
      btn.classList.toggle('active', i === heroIndex);
      btn.setAttribute('aria-selected', i === heroIndex ? 'true' : 'false');
    });
  }

  function destacarVehiculoPorId(id) {
    const numId = Number(id);
    const idxEnHero = heroVehicles.findIndex((v) => v.id === numId);
    if (idxEnHero !== -1) {
      mostrarVehiculoEnHero(idxEnHero, true);
    } else {
      const encontrado = inventarioCompleto.find((v) => v.id === numId);
      if (encontrado) {
        heroVehicles = [encontrado, ...heroVehicles.slice(0, 4)];
        heroIndex = 0;
        renderizarTimelineHero();
        mostrarVehiculoEnHero(0, true);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function actualizarInventarioGlobal() {
    try {
      const resp = await fetch(API_URL);
      if (!resp.ok) return;
      const json = await resp.json();
      const lista = json.data || [];
      inventarioCompleto = lista;

      const totalValor = lista.reduce((acc, item) => acc + (Number(item.precio) || 0), 0);

      statTotal.textContent = String(lista.length);
      statDisponibles.textContent = String(lista.filter((v) => v.estado === 'Disponible').length);
      statVendidos.textContent = String(lista.filter((v) => v.estado === 'Vendido').length);
      statMantenimiento.textContent = String(
        lista.filter((v) => v.estado === 'En mantenimiento').length
      );
      statValorTotal.textContent = formatearPrecio(totalValor);

      renderizarChipsMarcas(lista);
      actualizarHero(lista);
    } catch {

    }
  }

  function renderizarChipsMarcas(lista) {
    const marcasUnicas = [
      ...new Set(lista.map((v) => String(v.marca || '').trim()).filter(Boolean)),
    ].slice(0, 6);

    if (marcasUnicas.length === 0) {
      brandChips.innerHTML = '';
      return;
    }

    brandChips.innerHTML = marcasUnicas
      .map(
        (m) => `
        <button
          type="button"
          class="brand-chip ${marcaActiva.toLowerCase() === m.toLowerCase() ? 'active' : ''}"
          data-marca="${escaparHtml(m)}"
        >
          ${escaparHtml(m)}
        </button>
      `
      )
      .join('');
  }

  function ordenarLista(lista) {
    const copia = [...lista];
    const criterio = ordenSelect.value;
    if (criterio === 'precio-desc') return copia.sort((a, b) => Number(b.precio) - Number(a.precio));
    if (criterio === 'precio-asc') return copia.sort((a, b) => Number(a.precio) - Number(b.precio));
    if (criterio === 'anio-desc') return copia.sort((a, b) => Number(b.anio) - Number(a.anio));
    return copia.sort((a, b) => Number(b.id) - Number(a.id));
  }

  function renderizarShowroom(vehiculos) {
    if (!vehiculos || vehiculos.length === 0) {
      showroomGrid.innerHTML =
        '<div class="empty-state">No se encontraron vehículos con los filtros aplicados.</div>';
      return;
    }

    showroomGrid.innerHTML = vehiculos
      .map((v) => {
        const escena = generarEscenaIconoHtml(v);
        const label = `${escaparHtml(v.placa)} (${escaparHtml(v.marca)} ${escaparHtml(v.modelo)})`;

        return `
          <article class="vehicle-card">
            <div class="vehicle-media">
              <span class="estado-badge ${obtenerClaseEstado(v.estado)}">${escaparHtml(v.estado)}</span>
              <span class="placa-tag">${escaparHtml(v.placa)}</span>
              <div class="car-icon-stage car-stage-card" style="--car-glow:${escena.paleta.glow}; --car-accent:${escena.paleta.dot};">
                ${escena.html}
              </div>
              <button type="button" class="media-overlay-btn" data-action="detail" data-id="${v.id}">
                Ver especificaciones &rarr;
              </button>
            </div>

            <div class="vehicle-body">
              <div class="vehicle-title-row">
                <div>
                  <h3 class="vehicle-name">${escaparHtml(v.marca)} ${escaparHtml(v.modelo)}</h3>
                  <span class="vehicle-segment">${escena.segmento.etiqueta}</span>
                </div>
                <strong class="vehicle-price">${formatearPrecio(v.precio)}</strong>
              </div>

              <div class="vehicle-specs-mini">
                <span>Año ${v.anio}</span>
                <span>&bull;</span>
                <span>
                  <i class="color-dot" style="background:${escena.paleta.dot}"></i>${escaparHtml(v.color)}
                </span>
                <span>&bull;</span>
                <span>ID #${v.id}</span>
              </div>

              <div class="vehicle-card-actions">
                <div class="card-action-left">
                  <button type="button" class="btn btn-sm btn-card-subtle" data-action="spotlight" data-id="${v.id}" title="Mostrar en el Hero principal">
                    Destacar
                  </button>
                  <button type="button" class="btn btn-sm btn-card-subtle" data-action="detail" data-id="${v.id}">
                    Ficha
                  </button>
                </div>
                <div class="card-action-right">
                  <button type="button" class="btn btn-sm btn-edit" data-action="edit" data-id="${v.id}">
                    Editar
                  </button>
                  <button type="button" class="btn btn-sm btn-delete" data-action="delete" data-id="${v.id}" data-label="${label}">
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderizarTabla(vehiculos) {
    if (!vehiculos || vehiculos.length === 0) {
      vehiculosBody.innerHTML =
        '<tr><td colspan="8" class="empty-cell">No se encontraron vehículos registrados.</td></tr>';
      return;
    }

    vehiculosBody.innerHTML = vehiculos
      .map((v) => {
        const paleta = resolverPaletaColor(v.color);
        const label = `${escaparHtml(v.placa)} (${escaparHtml(v.marca)} ${escaparHtml(v.modelo)})`;

        return `
          <tr>
            <td>#${v.id}</td>
            <td><span class="placa-tag">${escaparHtml(v.placa)}</span></td>
            <td>
              <span class="vehiculo-marca">${escaparHtml(v.marca)}</span>
              <span class="vehiculo-modelo">${escaparHtml(v.modelo)}</span>
            </td>
            <td>${v.anio}</td>
            <td><i class="color-dot" style="background:${paleta.dot}"></i>${escaparHtml(v.color)}</td>
            <td class="precio-cell">${formatearPrecio(v.precio)}</td>
            <td>
              <span class="estado-badge ${obtenerClaseEstado(v.estado)}">
                ${escaparHtml(v.estado)}
              </span>
            </td>
            <td class="col-actions">
              <div class="actions-group">
                <button type="button" class="btn btn-sm btn-card-subtle" data-action="detail" data-id="${v.id}">
                  Ficha
                </button>
                <button type="button" class="btn btn-sm btn-edit" data-action="edit" data-id="${v.id}">
                  Editar
                </button>
                <button type="button" class="btn btn-sm btn-delete" data-action="delete" data-id="${v.id}" data-label="${label}">
                  Eliminar
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderizarCatalogoActual() {
    const ordenados = ordenarLista(vehiculosVisibles);
    renderizarShowroom(ordenados);
    renderizarTabla(ordenados);
  }

  function actualizarLivePreview() {
    const placa = inputPlaca.value.trim().toUpperCase() || 'AAA-0000';
    const marca = inputMarca.value.trim() || 'Marca';
    const modelo = inputModelo.value.trim() || 'Modelo';
    const anio = inputAnio.value.trim() || '----';
    const color = inputColor.value.trim() || 'Rojo';
    const precio = Number(inputPrecio.value) || 0;
    const estado = inputEstado.value || 'Disponible';
    const idEdicion = inputId.value.trim();

    const seg = resolverSegmentoVehiculo({ marca, modelo, precio });

    previewPlaca.textContent = placa;
    previewTitulo.textContent = `${marca} ${modelo}`;
    previewSegmento.textContent = seg.etiqueta;
    previewPrecio.textContent = formatearPrecio(precio);
    previewAnio.textContent = `Año ${anio}`;
    previewColor.textContent = `Color ${inputColor.value.trim() || '---'}`;
    previewEstado.textContent = estado;
    previewEstado.className = `estado-badge ${obtenerClaseEstado(estado)}`;
    pintarEscenarioIcono(previewIconStage, { marca, modelo, color, precio });
    previewMetodo.textContent = idEdicion
      ? `PUT /api/vehiculos/${idEdicion}`
      : 'POST /api/vehiculos';
  }

  function limpiarErroresFormulario() {
    const campos = [
      inputPlaca,
      inputMarca,
      inputModelo,
      inputAnio,
      inputColor,
      inputPrecio,
      inputEstado,
    ];
    campos.forEach((campo) => {
      campo.classList.remove('invalid');
      const errorSpan = document.getElementById(`error-${campo.id}`);
      if (errorSpan) errorSpan.textContent = '';
    });
  }

  function marcarError(campo, mensaje) {
    campo.classList.add('invalid');
    const errorSpan = document.getElementById(`error-${campo.id}`);
    if (errorSpan) errorSpan.textContent = mensaje;
  }

  function validarFormulario() {
    limpiarErroresFormulario();
    let esValido = true;

    const placa = inputPlaca.value.trim().toUpperCase();
    const marca = inputMarca.value.trim();
    const modelo = inputModelo.value.trim();
    const anioStr = inputAnio.value.trim();
    const anio = Number(anioStr);
    const color = inputColor.value.trim();
    const precioStr = inputPrecio.value.trim();
    const precio = Number(precioStr);
    const estado = inputEstado.value;

    if (!placa) {
      marcarError(inputPlaca, 'La placa es obligatoria.');
      esValido = false;
    } else if (!PLACA_REGEX.test(placa)) {
      marcarError(inputPlaca, 'Formato inválido. Usa AAA-123 o AAA-1234.');
      esValido = false;
    }

    if (!marca) {
      marcarError(inputMarca, 'La marca es obligatoria.');
      esValido = false;
    } else if (marca.length < 2) {
      marcarError(inputMarca, 'Mínimo 2 caracteres.');
      esValido = false;
    }

    if (!modelo) {
      marcarError(inputModelo, 'El modelo es obligatorio.');
      esValido = false;
    }

    if (!anioStr) {
      marcarError(inputAnio, 'El año es obligatorio.');
      esValido = false;
    } else if (!Number.isInteger(anio) || anio < ANIO_MIN || anio > ANIO_MAX) {
      marcarError(inputAnio, `Debe estar entre ${ANIO_MIN} y ${ANIO_MAX}.`);
      esValido = false;
    }

    if (!color) {
      marcarError(inputColor, 'El color es obligatorio.');
      esValido = false;
    } else if (color.length < 2) {
      marcarError(inputColor, 'Mínimo 2 caracteres.');
      esValido = false;
    }

    if (!precioStr) {
      marcarError(inputPrecio, 'El precio es obligatorio.');
      esValido = false;
    } else if (!Number.isFinite(precio) || precio <= 0) {
      marcarError(inputPrecio, 'Ingresa un precio mayor a 0.');
      esValido = false;
    }

    if (!ESTADOS_VALIDOS.includes(estado)) {
      marcarError(inputEstado, 'Selecciona un estado válido.');
      esValido = false;
    }

    return {
      esValido,
      datos: { placa, marca, modelo, anio, color, precio, estado },
    };
  }

  function resetearFormulario() {
    form.reset();
    inputId.value = '';
    limpiarErroresFormulario();
    formTitle.textContent = 'Registrar vehículo';
    editBadge.classList.add('hidden');
    btnSubmit.textContent = 'Guardar vehículo';
    btnCancelar.textContent = 'Limpiar';
    actualizarLivePreview();
  }

  async function verificarSaludApi() {
    try {
      const resp = await fetch(HEALTH_URL);
      if (!resp.ok) throw new Error('Estado no saludable');
      const data = await resp.json();
      apiStatus.className = 'api-status online';
      apiStatusText.textContent = `API · ${data.baseDatos || 'PostgreSQL'}`;
    } catch {
      apiStatus.className = 'api-status offline';
      apiStatusText.textContent = 'API sin conexión';
    }
  }

  async function cargarVehiculos() {
    try {
      const params = new URLSearchParams();
      const terminoBusqueda = filtroBuscar.value.trim() || marcaActiva;
      if (terminoBusqueda) params.set('buscar', terminoBusqueda);
      if (filtroEstado.value && filtroEstado.value !== 'Todos') {
        params.set('estado', filtroEstado.value);
      }

      const url = params.toString() ? `${API_URL}?${params.toString()}` : API_URL;
      const resp = await fetch(url);
      const json = await resp.json();

      if (!resp.ok) {
        throw new Error(json.mensaje || 'No se pudo obtener el inventario.');
      }

      vehiculosVisibles = json.data || [];
      renderizarCatalogoActual();
      await actualizarInventarioGlobal();
    } catch (error) {
      showroomGrid.innerHTML =
        '<div class="empty-state">Error al conectar con la API REST. Verifica que los contenedores Docker estén activos.</div>';
      vehiculosBody.innerHTML =
        '<tr><td colspan="8" class="empty-cell">Error al conectar con la API REST.</td></tr>';
      mostrarAlerta(error.message || 'Error de conexión con el servidor.', 'error');
    }
  }

  async function abrirFichaDetalle(id) {
    try {
      const resp = await fetch(`${API_URL}/${id}`);
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json.mensaje || 'No se pudo cargar la ficha técnica.');
      }

      const v = json.data;
      vehiculoEnDetalle = v;

      pintarEscenarioIcono(detailIconStage, v);
      detailEstadoBadge.textContent = v.estado;
      detailEstadoBadge.className = `estado-badge ${obtenerClaseEstado(v.estado)}`;
      detailPlacaTag.textContent = v.placa;
      detailTitle.textContent = `${v.marca} ${v.modelo}`;
      detailPrecio.textContent = formatearPrecio(v.precio);
      detailId.textContent = `#${v.id}`;
      detailPlaca.textContent = v.placa;
      detailMarca.textContent = v.marca;
      detailModelo.textContent = v.modelo;
      detailAnio.textContent = String(v.anio);
      detailColor.textContent = v.color;
      detailFecha.textContent = formatearFecha(v.fecha_registro);

      detailModal.classList.remove('hidden');
    } catch (error) {
      mostrarAlerta(error.message, 'error');
    }
  }

  function cerrarFichaDetalle() {
    vehiculoEnDetalle = null;
    detailModal.classList.add('hidden');
  }

  async function iniciarEdicion(id) {
    try {
      const resp = await fetch(`${API_URL}/${id}`);
      const json = await resp.json();

      if (!resp.ok) {
        throw new Error(json.mensaje || 'No se pudo cargar el vehículo seleccionado.');
      }

      const v = json.data;
      limpiarErroresFormulario();

      inputId.value = String(v.id);
      inputPlaca.value = v.placa;
      inputMarca.value = v.marca;
      inputModelo.value = v.modelo;
      inputAnio.value = String(v.anio);
      inputColor.value = v.color;
      inputPrecio.value = String(v.precio);
      inputEstado.value = v.estado;

      formTitle.textContent = `Editando vehículo #${v.id}`;
      editBadge.classList.remove('hidden');
      btnSubmit.textContent = 'Actualizar vehículo';
      btnCancelar.textContent = 'Cancelar edición';

      actualizarLivePreview();
      document.getElementById('gestionSection').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputPlaca.focus(), 350);
    } catch (error) {
      mostrarAlerta(error.message, 'error');
    }
  }

  async function guardarVehiculo(event) {
    event.preventDefault();
    const { esValido, datos } = validarFormulario();
    if (!esValido) {
      mostrarAlerta('Revisa los campos marcados en rojo antes de guardar.', 'error');
      return;
    }

    const id = inputId.value.trim();
    const esEdicion = Boolean(id);
    const url = esEdicion ? `${API_URL}/${id}` : API_URL;
    const method = esEdicion ? 'PUT' : 'POST';

    btnSubmit.disabled = true;

    try {
      const resp = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
      });

      const json = await resp.json();

      if (!resp.ok) {
        const detalle = Array.isArray(json.errores) ? ` ${json.errores.join(' ')}` : '';
        throw new Error((json.mensaje || 'Error al guardar el vehículo.') + detalle);
      }

      mostrarAlerta(json.mensaje || 'Vehículo guardado en PostgreSQL.', 'success');
      resetearFormulario();
      await cargarVehiculos();
      document.getElementById('catalogoSection').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
      mostrarAlerta(error.message, 'error');
    } finally {
      btnSubmit.disabled = false;
    }
  }

  function abrirModalEliminar(id, label) {
    vehiculoAEliminar = { id, label };
    modalMessage.textContent = `¿Deseas eliminar permanentemente la unidad ${label} de PostgreSQL? Esta acción no se puede deshacer.`;
    deleteModal.classList.remove('hidden');
  }

  function cerrarModalEliminar() {
    vehiculoAEliminar = null;
    deleteModal.classList.add('hidden');
  }

  async function confirmarEliminacion() {
    if (!vehiculoAEliminar) return;

    btnConfirmDelete.disabled = true;
    try {
      const resp = await fetch(`${API_URL}/${vehiculoAEliminar.id}`, {
        method: 'DELETE',
      });
      const json = await resp.json();

      if (!resp.ok) {
        throw new Error(json.mensaje || 'No se pudo eliminar el vehículo.');
      }

      if (inputId.value === String(vehiculoAEliminar.id)) {
        resetearFormulario();
      }

      mostrarAlerta(json.mensaje || 'Vehículo eliminado correctamente.', 'success');
      cerrarModalEliminar();
      await cargarVehiculos();
    } catch (error) {
      mostrarAlerta(error.message, 'error');
    } finally {
      btnConfirmDelete.disabled = false;
    }
  }

  form.addEventListener('submit', guardarVehiculo);
  btnCancelar.addEventListener('click', resetearFormulario);

  btnIrRegistrar.addEventListener('click', () => {
    resetearFormulario();
    setTimeout(() => inputPlaca.focus(), 400);
  });

  inputPlaca.addEventListener('input', () => {
    inputPlaca.value = inputPlaca.value.toUpperCase();
  });

  [inputPlaca, inputMarca, inputModelo, inputAnio, inputColor, inputPrecio, inputEstado].forEach(
    (campo) => {
      campo.addEventListener('input', () => {
        campo.classList.remove('invalid');
        const errorSpan = document.getElementById(`error-${campo.id}`);
        if (errorSpan) errorSpan.textContent = '';
        actualizarLivePreview();
      });
      campo.addEventListener('change', actualizarLivePreview);
    }
  );

  document.querySelectorAll('.color-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      inputColor.value = chip.dataset.color || '';
      inputColor.dispatchEvent(new Event('input'));
    });
  });

  heroTimeline.addEventListener('click', (event) => {
    const node = event.target.closest('button[data-hero-idx]');
    if (!node) return;
    mostrarVehiculoEnHero(Number(node.dataset.heroIdx), true);
  });

  btnHeroPrev.addEventListener('click', () => {
    if (heroVehicles.length === 0) return;
    const prev = (heroIndex - 1 + heroVehicles.length) % heroVehicles.length;
    mostrarVehiculoEnHero(prev, true);
  });

  btnHeroNext.addEventListener('click', () => {
    if (heroVehicles.length === 0) return;
    const next = (heroIndex + 1) % heroVehicles.length;
    mostrarVehiculoEnHero(next, true);
  });

  btnHeroDetalles.addEventListener('click', () => {
    const actual = heroVehicles[heroIndex];
    if (actual) abrirFichaDetalle(actual.id);
  });

  btnHeroEditar.addEventListener('click', () => {
    const actual = heroVehicles[heroIndex];
    if (actual) iniciarEdicion(actual.id);
  });

  statusPills.addEventListener('click', (event) => {
    const pill = event.target.closest('.pill-btn');
    if (!pill) return;
    const nuevoEstado = pill.dataset.estado || 'Todos';
    filtroEstado.value = nuevoEstado;

    statusPills.querySelectorAll('.pill-btn').forEach((b) => {
      b.classList.toggle('active', b === pill);
    });

    cargarVehiculos();
  });

  brandChips.addEventListener('click', (event) => {
    const chip = event.target.closest('.brand-chip');
    if (!chip) return;
    const seleccionada = chip.dataset.marca || '';
    marcaActiva = marcaActiva.toLowerCase() === seleccionada.toLowerCase() ? '' : seleccionada;
    filtroBuscar.value = '';
    cargarVehiculos();
  });

  let searchTimeout = null;
  filtroBuscar.addEventListener('input', () => {
    if (filtroBuscar.value.trim()) {
      marcaActiva = '';
    }
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(cargarVehiculos, 220);
  });

  filtroEstado.addEventListener('change', cargarVehiculos);
  ordenSelect.addEventListener('change', renderizarCatalogoActual);

  btnRefrescar.addEventListener('click', () => {
    verificarSaludApi();
    cargarVehiculos();
    mostrarAlerta('Inventario sincronizado con PostgreSQL.', 'success');
  });

  function cambiarVista(modo) {
    vistaActual = modo;
    const esCards = vistaActual === 'cards';
    showroomGrid.classList.toggle('hidden', !esCards);
    tableViewWrapper.classList.toggle('hidden', esCards);
    btnVistaCards.classList.toggle('active', esCards);
    btnVistaTabla.classList.toggle('active', !esCards);
  }

  btnVistaCards.addEventListener('click', () => cambiarVista('cards'));
  btnVistaTabla.addEventListener('click', () => cambiarVista('table'));

  function manejarAccionVehiculo(event) {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;

    const { action, id, label } = btn.dataset;
    if (action === 'detail') abrirFichaDetalle(id);
    else if (action === 'spotlight') destacarVehiculoPorId(id);
    else if (action === 'edit') iniciarEdicion(id);
    else if (action === 'delete') abrirModalEliminar(id, label || `#${id}`);
  }

  showroomGrid.addEventListener('click', manejarAccionVehiculo);
  vehiculosBody.addEventListener('click', manejarAccionVehiculo);

  btnCloseDetail.addEventListener('click', cerrarFichaDetalle);
  detailModal.addEventListener('click', (event) => {
    if (event.target === detailModal) cerrarFichaDetalle();
  });

  btnDetailEdit.addEventListener('click', () => {
    if (!vehiculoEnDetalle) return;
    const id = vehiculoEnDetalle.id;
    cerrarFichaDetalle();
    iniciarEdicion(id);
  });

  btnDetailDelete.addEventListener('click', () => {
    if (!vehiculoEnDetalle) return;
    const { id, placa, marca, modelo } = vehiculoEnDetalle;
    cerrarFichaDetalle();
    abrirModalEliminar(id, `${placa} (${marca} ${modelo})`);
  });

  btnCancelDelete.addEventListener('click', cerrarModalEliminar);
  btnConfirmDelete.addEventListener('click', confirmarEliminacion);
  deleteModal.addEventListener('click', (event) => {
    if (event.target === deleteModal) cerrarModalEliminar();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      cerrarFichaDetalle();
      cerrarModalEliminar();
    }
  });

  actualizarLivePreview();
  verificarSaludApi();
  cargarVehiculos();
})();
