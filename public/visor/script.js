// ========================================
// VARIABLES GLOBALES
// ========================================
let draftData = []; // Datos en borrador (solo admin ve)
let publishedData = []; // Datos publicados (todos ven)
let filteredData = [];
let chartEtnia = null;
let chartSubregion = null;
let chartEtniaPie = null;
let selectedRegion = '';
let editingIndex = -1;
let isAdmin = false;
let previewDraftMode = false;

// Colores institucionales
const COLORES = {
    verdePrincipal: '#018d38',
    verdeOscuro: '#0b5640',
    verdeMenta: '#3af9a2',
    azul: '#3561ab',
    azulClaro: '#8fcaf0',
    naranja: '#f28e18',
    morado: '#8b4a97',
    mostaza: '#b0942b'
};

const COLORES_GRAFICO = [
    '#018d38', '#0b5640', '#3561ab', '#f28e18', '#8b4a97', '#b0942b', '#3af9a2', '#8fcaf0'
];

// Configuracion del visor
let visorConfig = {
    title: 'VISOR ESTADISTICO DE POBLACION INDIGENA',
    subtitle: 'Sistema de Informacion de Pueblos Indigenas de Antioquia',
    note: 'Los datos presentados corresponden al Sistema de Informacion de Pueblos Indigenas de Antioquia, administrado por la Gerencia Indigena de la Secretaria de Gobierno',
    kpis: { kpi1: true, kpi2: true, kpi3: true, kpi4: true, kpi5: true, kpi6: true, kpi7: true }
};

// Datos de ejemplo
const SAMPLE_DATA = [
    { subregion: "Uraba", etnia: "Embera Eyabida", municipio: "Apartado", comunidad: "Caiman Nuevo", personas: 15420, personas2025: 16250, familias: 3520, familias2025: 3710, resguardo: "Caiman Nuevo", areaHas: 12500 },
    { subregion: "Uraba", etnia: "Embera Eyabida", municipio: "Turbo", comunidad: "Dokerazavi", personas: 12300, personas2025: 13100, familias: 2810, familias2025: 2990, resguardo: "Dokerazavi", areaHas: 8700 },
    { subregion: "Uraba", etnia: "Guna Tule", municipio: "Necocli", comunidad: "Caiman Nuevo Alto", personas: 4520, personas2025: 4780, familias: 1030, familias2025: 1090, resguardo: "Caiman Nuevo Alto", areaHas: 3200 },
    { subregion: "Bajo Cauca", etnia: "Zenu", municipio: "Caucasia", comunidad: "El Pando", personas: 8950, personas2025: 9420, familias: 2040, familias2025: 2150, resguardo: "El Pando", areaHas: 5600 },
    { subregion: "Bajo Cauca", etnia: "Embera Chami", municipio: "El Bagre", comunidad: "Jaidezave", personas: 3210, personas2025: 3380, familias: 732, familias2025: 771, resguardo: "Jaidezave", areaHas: 2100 },
    { subregion: "Norte", etnia: "Embera Eyabida", municipio: "Ituango", comunidad: "Jaikerazabi", personas: 5670, personas2025: 5980, familias: 1294, familias2025: 1365, resguardo: "Jaikerazabi", areaHas: 4200 },
    { subregion: "Nordeste", etnia: "Embera Chami", municipio: "Segovia", comunidad: "Tagual - La Po", personas: 2340, personas2025: 2460, familias: 534, familias2025: 561, resguardo: "Tagual - La Po", areaHas: 1800 },
    { subregion: "Occidente", etnia: "Embera Chami", municipio: "Frontino", comunidad: "Chaquenoda", personas: 7890, personas2025: 8320, familias: 1801, familias2025: 1899, resguardo: "Chaquenoda", areaHas: 6100 },
    { subregion: "Occidente", etnia: "Embera Eyabida", municipio: "Dabeiba", comunidad: "Chimurro Nendo", personas: 11230, personas2025: 11840, familias: 2563, familias2025: 2702, resguardo: "Chimurro Nendo", areaHas: 9500 },
    { subregion: "Suroeste", etnia: "Embera Chami", municipio: "Jardin", comunidad: "Cristiania", personas: 4560, personas2025: 4810, familias: 1041, familias2025: 1098, resguardo: "Cristiania", areaHas: 3400 },
    { subregion: "Suroeste", etnia: "Embera Chami", municipio: "Andes", comunidad: "Hermenegildo Chakiama", personas: 3120, personas2025: 3290, familias: 712, familias2025: 751, resguardo: "Hermenegildo Chakiama", areaHas: 2300 },
    { subregion: "Oriente", etnia: "Embera Chami", municipio: "San Luis", comunidad: "La Maria", personas: 1890, personas2025: 1990, familias: 431, familias2025: 454, resguardo: "La Maria", areaHas: 1400 },
    { subregion: "Valle de Aburra", etnia: "Embera Chami", municipio: "Medellin", comunidad: "Urbano", personas: 2450, personas2025: 2580, familias: 559, familias2025: 589, resguardo: "Urbano", areaHas: 50 },
    { subregion: "Magdalena Medio", etnia: "Embera Chami", municipio: "Puerto Berrio", comunidad: "Vegas de Segovia", personas: 980, personas2025: 1030, familias: 224, familias2025: 235, resguardo: "Vegas de Segovia", areaHas: 800 },
    { subregion: "Uraba", etnia: "Embera Dobida", municipio: "Mutata", comunidad: "Murri-Pantanos", personas: 6780, personas2025: 7150, familias: 1548, familias2025: 1632, resguardo: "Murri-Pantanos", areaHas: 5200 },
    { subregion: "Occidente", etnia: "Embera Dobida", municipio: "Urrao", comunidad: "Andabu", personas: 5430, personas2025: 5720, familias: 1239, familias2025: 1305, resguardo: "Andabu", areaHas: 4100 }
];

const ADMIN_CREDENTIALS = { user: 'admin', pass: 'admin123' };

// ========================================
// INICIALIZACION
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    loadFromStorage();
    checkAuthStatus();
    setupEventListeners();
    initializeView();
});

function loadFromStorage() {
    // Cargar datos desde localStorage
    const storedDraft = localStorage.getItem('visor_draft_data');
    const storedPublished = localStorage.getItem('visor_published_data');
    const storedConfig = localStorage.getItem('visor_config');
    
    if (storedDraft) {
        draftData = JSON.parse(storedDraft);
    } else {
        draftData = [...SAMPLE_DATA];
    }
    
    if (storedPublished) {
        publishedData = JSON.parse(storedPublished);
    } else {
        
        publishedData = [...SAMPLE_DATA];
    }
    
    if (storedConfig) {
        visorConfig = JSON.parse(storedConfig);
    }
}

function saveToStorage() {
    localStorage.setItem('visor_draft_data', JSON.stringify(draftData));
    localStorage.setItem('visor_published_data', JSON.stringify(publishedData));
    localStorage.setItem('visor_config', JSON.stringify(visorConfig));
}

function checkAuthStatus() {
    const authStatus = sessionStorage.getItem('visor_auth');
    if (authStatus === 'admin') {
        isAdmin = true;
        updateUIForRole();
    }
}

function initializeView() {
    hideLoader();
    
    // Actualizar contadores de estado
    updatePublishStatus();
    
    // Cargar datos segun el rol
    const activeData = isAdmin ? draftData : publishedData;
    
    if (activeData.length === 0 && !isAdmin) {
        showNoDataMessage();
    } else {
        hideNoDataMessage();
        populateFilters(activeData);
        applyFilters();
    }
    
    // Aplicar configuracion visual
    applyVisorConfig();
}

// ========================================
// AUTENTICACION
// ========================================
function showLoginModal() {
    document.getElementById('loginModal').classList.add('active');
    document.getElementById('loginUser').focus();
}

function hideLoginModal() {
    document.getElementById('loginModal').classList.remove('active');
    document.getElementById('loginForm').reset();
    document.getElementById('loginError').textContent = '';
}

function enterAsGuest() {
    hideLoginModal();
    isAdmin = false;
    sessionStorage.removeItem('visor_auth');
    updateUIForRole();
    initializeView();
}

function logout() {
    isAdmin = false;
    sessionStorage.removeItem('visor_auth');
    updateUIForRole();
    initializeView();
    showToast('Sesion cerrada correctamente');
}

document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const user = document.getElementById('loginUser').value;
    const pass = document.getElementById('loginPass').value;
    
    if (user === ADMIN_CREDENTIALS.user && pass === ADMIN_CREDENTIALS.pass) {
        isAdmin = true;
        sessionStorage.setItem('visor_auth', 'admin');
        hideLoginModal();
        updateUIForRole();
        initializeView();
        showToast('Bienvenido, Administrador');
    } else {
        document.getElementById('loginError').textContent = 'Credenciales incorrectas';
    }
});

function updateUIForRole() {
    const adminPanel = document.getElementById('adminPanel');
    const btnLogin = document.getElementById('btnLogin');
    const btnLogout = document.getElementById('btnLogout');
    const roleBadge = document.getElementById('roleBadge');
    const roleText = document.getElementById('roleText');
    
    if (isAdmin) {
        adminPanel.classList.remove('hidden');
        btnLogin.classList.add('hidden');
        btnLogout.classList.remove('hidden');
        roleBadge.className = 'role-badge admin';
        roleText.textContent = 'Administrador';
    } else {
        adminPanel.classList.add('hidden');
        btnLogin.classList.remove('hidden');
        btnLogout.classList.add('hidden');
        roleBadge.className = 'role-badge visitor';
        roleText.textContent = 'Visitante';
    }
}

// ========================================
// GESTION DE PUBLICACION
// ========================================
function updatePublishStatus() {
    const draftCount = document.getElementById('draftCount');
    const publishedCount = document.getElementById('publishedCount');
    const lastUpdate = document.getElementById('lastUpdate');
    const statusBadge = document.getElementById('statusBadge');
    
    if (draftCount) draftCount.textContent = draftData.length;
    if (publishedCount) publishedCount.textContent = publishedData.length;
    
    const lastUpdateTime = localStorage.getItem('visor_last_update');
    if (lastUpdate) {
        lastUpdate.textContent = lastUpdateTime || '-';
    }
    
    // Determinar estado
    const isDifferent = JSON.stringify(draftData) !== JSON.stringify(publishedData);
    if (statusBadge) {
        if (isDifferent) {
            statusBadge.className = 'status-badge draft';
            statusBadge.textContent = 'Cambios sin publicar';
        } else {
            statusBadge.className = 'status-badge published';
            statusBadge.textContent = 'Publicado';
        }
    }
}

function publishData() {
    if (draftData.length === 0) {
        showToast('No hay datos para publicar', 'error');
        return;
    }
    
    publishedData = JSON.parse(JSON.stringify(draftData));
    localStorage.setItem('visor_last_update', new Date().toLocaleString('es-CO'));
    saveToStorage();
    updatePublishStatus();
    showToast('Datos publicados correctamente', 'success');
}

function unpublishData() {
    if (confirm('¿Estas seguro de despublicar los datos? Los visitantes no veran ninguna informacion.')) {
        publishedData = [];
        saveToStorage();
        updatePublishStatus();
        showToast('Datos despublicados', 'warning');
    }
}

// ========================================
// TABS DEL ADMIN
// ========================================
function switchAdminTab(tabName) {
    // Actualizar botones
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.tab === tabName) {
            tab.classList.add('active');
        }
    });
    
    // Actualizar contenido
    document.querySelectorAll('.admin-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const targetTab = document.getElementById('tab' + tabName.charAt(0).toUpperCase() + tabName.slice(1));
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    // Si es preview, actualizar la vista previa
    if (tabName === 'preview') {
        renderPreview();
    }
}

function togglePreviewMode() {
    previewDraftMode = document.getElementById('previewDraft').checked;
    renderPreview();
}

function renderPreview() {
    const previewFrame = document.getElementById('previewFrame');
    const dataToShow = previewDraftMode ? draftData : publishedData;
    
    if (dataToShow.length === 0) {
        previewFrame.innerHTML = `
            <div class="preview-empty">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <p>No hay datos ${previewDraftMode ? 'en borrador' : 'publicados'} para mostrar</p>
            </div>
        `;
        return;
    }
    
    // Calcular KPIs para preview
    const totals = dataToShow.reduce((acc, row) => {
        acc.totalPoblacion += row.personas;
        acc.poblacion2025 += row.personas2025;
        acc.totalFamilias += row.familias;
        acc.familias2025 += row.familias2025;
        return acc;
    }, { totalPoblacion: 0, poblacion2025: 0, totalFamilias: 0, familias2025: 0 });
    
    previewFrame.innerHTML = `
        <div class="preview-kpis">
            <div class="preview-kpi">
                <span class="preview-kpi-label">Total Poblacion</span>
                <span class="preview-kpi-value">${formatNumber(totals.totalPoblacion)}</span>
            </div>
            <div class="preview-kpi">
                <span class="preview-kpi-label">Poblacion 2025</span>
                <span class="preview-kpi-value">${formatNumber(totals.poblacion2025)}</span>
            </div>
            <div class="preview-kpi">
                <span class="preview-kpi-label">Total Familias</span>
                <span class="preview-kpi-value">${formatNumber(totals.totalFamilias)}</span>
            </div>
            <div class="preview-kpi">
                <span class="preview-kpi-label">Registros</span>
                <span class="preview-kpi-value">${dataToShow.length}</span>
            </div>
        </div>
        <p class="preview-note">Mostrando datos ${previewDraftMode ? 'en BORRADOR' : 'PUBLICADOS'}</p>
    `;
}

// ========================================
// CONFIGURACION DEL VISOR
// ========================================
function updateConfig() {
    visorConfig.kpis = {
        kpi1: document.getElementById('toggleKpi1')?.checked ?? true,
        kpi2: document.getElementById('toggleKpi2')?.checked ?? true,
        kpi3: document.getElementById('toggleKpi3')?.checked ?? true,
        kpi4: document.getElementById('toggleKpi4')?.checked ?? true,
        kpi5: document.getElementById('toggleKpi5')?.checked ?? true,
        kpi6: document.getElementById('toggleKpi6')?.checked ?? true,
        kpi7: document.getElementById('toggleKpi7')?.checked ?? true
    };
}

function saveConfig() {
    visorConfig.title = document.getElementById('configTitle')?.value || visorConfig.title;
    visorConfig.subtitle = document.getElementById('configSubtitle')?.value || visorConfig.subtitle;
    visorConfig.note = document.getElementById('configNote')?.value || visorConfig.note;
    updateConfig();
    
    saveToStorage();
    applyVisorConfig();
    showToast('Configuracion guardada', 'success');
}

function applyVisorConfig() {
    // Aplicar titulo y subtitulo
    const titleBar = document.querySelector('.title-bar h2');
    const subtitleBar = document.querySelector('.title-bar p');
    if (titleBar) titleBar.textContent = visorConfig.title;
    if (subtitleBar) subtitleBar.textContent = visorConfig.subtitle;
    
    // Aplicar nota metodologica
    const noteText = document.getElementById('noteText');
    if (noteText) noteText.textContent = visorConfig.note;
    
    // Aplicar visibilidad de KPIs
    for (let i = 1; i <= 7; i++) {
        const kpiCard = document.getElementById(`kpiCard${i}`);
        if (kpiCard) {
            kpiCard.style.display = visorConfig.kpis[`kpi${i}`] ? '' : 'none';
        }
    }
    
    // Actualizar toggles en config
    for (let i = 1; i <= 7; i++) {
        const toggle = document.getElementById(`toggleKpi${i}`);
        if (toggle) {
            toggle.checked = visorConfig.kpis[`kpi${i}`];
        }
    }
    
    // Actualizar campos de config
    const configTitle = document.getElementById('configTitle');
    const configSubtitle = document.getElementById('configSubtitle');
    const configNote = document.getElementById('configNote');
    if (configTitle) configTitle.value = visorConfig.title;
    if (configSubtitle) configSubtitle.value = visorConfig.subtitle;
    if (configNote) configNote.value = visorConfig.note;
}

// ========================================
// DATOS Y FILTROS
// ========================================
function getActiveData() {
   
    return isAdmin ? draftData : publishedData;
}

function setupEventListeners() {
    document.getElementById('filterEtnia')?.addEventListener('change', applyFilters);
    document.getElementById('filterSubregion')?.addEventListener('change', function() {
        updateMunicipiosFilter();
        applyFilters();
    });
    document.getElementById('filterMunicipio')?.addEventListener('change', applyFilters);
    document.getElementById('btnLimpiar')?.addEventListener('click', resetFilters);
    document.getElementById('btnExport')?.addEventListener('click', exportToExcel);
    
    // Mapa - click en regiones
    document.querySelectorAll('.region').forEach(region => {
        region.addEventListener('click', handleMapClick);
    });
}

function populateFilters(data) {
    const etnias = [...new Set(data.map(r => r.etnia))].sort();
    const subregiones = [...new Set(data.map(r => r.subregion))].sort();
    const municipios = [...new Set(data.map(r => r.municipio))].sort();
    
    populateSelect('filterEtnia', etnias, 'Todas las etnias');
    populateSelect('filterSubregion', subregiones, 'Todas las subregiones');
    populateSelect('filterMunicipio', municipios, 'Todos los municipios');
}

function populateSelect(selectId, options, defaultText) {
    const select = document.getElementById(selectId);
    if (!select) return;
    select.innerHTML = `<option value="">${defaultText}</option>`;
    options.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt;
        option.textContent = opt;
        select.appendChild(option);
    });
}

function updateMunicipiosFilter() {
    const subregion = document.getElementById('filterSubregion')?.value;
    const data = getActiveData();
    let municipios;
    
    if (subregion) {
        municipios = [...new Set(data.filter(r => r.subregion === subregion).map(r => r.municipio))].sort();
    } else {
        municipios = [...new Set(data.map(r => r.municipio))].sort();
    }
    
    populateSelect('filterMunicipio', municipios, 'Todos los municipios');
}

function applyFilters() {
    const etnia = document.getElementById('filterEtnia')?.value || '';
    const subregion = document.getElementById('filterSubregion')?.value || '';
    const municipio = document.getElementById('filterMunicipio')?.value || '';
    
    const data = getActiveData();
    
    filteredData = data.filter(row => {
        if (etnia && row.etnia !== etnia) return false;
        if (subregion && row.subregion !== subregion) return false;
        if (municipio && row.municipio !== municipio) return false;
        return true;
    });
    
    updateKPIs();
    renderCharts();
    renderTables();
    updateMap();
    
    // Actualizar tabla de datos admin
    if (isAdmin) {
        renderDataTable();
    }
}

function resetFilters() {
    const filterEtnia = document.getElementById('filterEtnia');
    const filterSubregion = document.getElementById('filterSubregion');
    const filterMunicipio = document.getElementById('filterMunicipio');
    
    if (filterEtnia) filterEtnia.value = '';
    if (filterSubregion) filterSubregion.value = '';
    if (filterMunicipio) filterMunicipio.value = '';
    
    selectedRegion = '';
    updateMunicipiosFilter();
    applyFilters();
    
    document.querySelectorAll('.region').forEach(r => r.classList.remove('selected'));
}



// ========================================
// KPIs
// ========================================
function updateKPIs() {
    const totals = filteredData.reduce((acc, row) => {
        acc.totalPoblacion += row.personas;
        acc.poblacion2025 += row.personas2025;
        acc.totalFamilias += row.familias;
        acc.familias2025 += row.familias2025;
        acc.areaTotal += row.areaHas;
        return acc;
    }, {
        totalPoblacion: 0,
        poblacion2025: 0,
        totalFamilias: 0,
        familias2025: 0,
        areaTotal: 0
    });
    
    setTextContent('kpiTotalPoblacion', formatNumber(totals.totalPoblacion));
    setTextContent('kpiPoblacion2025', formatNumber(totals.poblacion2025));
    setTextContent('kpiTotalFamilias', formatNumber(totals.totalFamilias));
    setTextContent('kpiFamilias2025', formatNumber(totals.familias2025));
    setTextContent('kpiResguardos', filteredData.length);
    setTextContent('kpiAreaTotal', formatNumber(totals.areaTotal));
}

function setTextContent(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

function formatNumber(num) {
    return new Intl.NumberFormat('es-CO').format(num);
}

// ========================================
// GRAFICAS
// ========================================
function renderCharts() {
    renderChartSubregion();
    renderChartEtnia();
    renderChartEtniaPie();
}

function renderChartSubregion() {
    const ctx = document.getElementById('chartSubregion')?.getContext('2d');
    if (!ctx) return;
    
    const dataBySubregion = {};
    filteredData.forEach(row => {
        if (!dataBySubregion[row.subregion]) {
            dataBySubregion[row.subregion] = { personas: 0, personas2025: 0 };
        }
        dataBySubregion[row.subregion].personas += row.personas;
        dataBySubregion[row.subregion].personas2025 += row.personas2025;
    });
    
    const labels = Object.keys(dataBySubregion);
    const dataPersonas = labels.map(s => dataBySubregion[s].personas);
    const dataPersonas2025 = labels.map(s => dataBySubregion[s].personas2025);
    
    if (chartSubregion) chartSubregion.destroy();
    
    chartSubregion = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Total Personas',
                    data: dataPersonas,
                    backgroundColor: COLORES.verdePrincipal,
                    borderRadius: 6
                },
                {
                    label: 'Personas 2025',
                    data: dataPersonas2025,
                    backgroundColor: COLORES.naranja,
                    borderRadius: 6
                }
            ]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: {
                    callbacks: {
                        label: ctx => ctx.dataset.label + ': ' + formatNumber(ctx.raw)
                    }
                }
            },
            scales: {
                x: {
                    ticks: { callback: v => formatNumber(v) },
                    grid: { color: '#E2E8F0' }
                },
                y: { grid: { display: false } }
            }
        }
    });
}

function renderChartEtnia() {
    const ctx = document.getElementById('chartEtnia')?.getContext('2d');
    if (!ctx) return;
    
    const dataByEtnia = {};
    filteredData.forEach(row => {
        if (!dataByEtnia[row.etnia]) {
            dataByEtnia[row.etnia] = { personas: 0, personas2025: 0 };
        }
        dataByEtnia[row.etnia].personas += row.personas;
        dataByEtnia[row.etnia].personas2025 += row.personas2025;
    });
    
    const labels = Object.keys(dataByEtnia);
    const dataPersonas = labels.map(e => dataByEtnia[e].personas);
    const dataPersonas2025 = labels.map(e => dataByEtnia[e].personas2025);
    
    if (chartEtnia) chartEtnia.destroy();
    
    chartEtnia = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Total Personas',
                    data: dataPersonas,
                    backgroundColor: COLORES.azul,
                    borderRadius: 6
                },
                {
                    label: 'Personas 2025',
                    data: dataPersonas2025,
                    backgroundColor: COLORES.azulClaro,
                    borderRadius: 6
                }
            ]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: {
                    callbacks: {
                        label: ctx => ctx.dataset.label + ': ' + formatNumber(ctx.raw)
                    }
                }
            },
            scales: {
                x: {
                    ticks: { callback: v => formatNumber(v) },
                    grid: { color: '#E2E8F0' }
                },
                y: { grid: { display: false } }
            }
        }
    });
}

function renderChartEtniaPie() {
    const ctx = document.getElementById('chartEtniaPie')?.getContext('2d');
    if (!ctx) return;
    
    const dataByEtnia = {};
    filteredData.forEach(row => {
        if (!dataByEtnia[row.etnia]) {
            dataByEtnia[row.etnia] = 0;
        }
        dataByEtnia[row.etnia] += row.personas;
    });
    
    const labels = Object.keys(dataByEtnia);
    const data = labels.map(e => dataByEtnia[e]);
    
    if (chartEtniaPie) chartEtniaPie.destroy();
    
    chartEtniaPie = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: COLORES_GRAFICO.slice(0, labels.length),
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right' },
                tooltip: {
                    callbacks: {
                        label: ctx => {
                            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                            const percent = ((ctx.raw / total) * 100).toFixed(1);
                            return ctx.label + ': ' + formatNumber(ctx.raw) + ' (' + percent + '%)';
                        }
                    }
                }
            }
        }
    });
}

// ========================================
// TABLAS
// ========================================
function renderTables() {
    renderTableEtnia();
    renderTableSubregion();
}

function renderTableEtnia() {
    const tbody = document.querySelector('#tableEtnia tbody');
    if (!tbody) return;
    
    const dataByEtnia = {};
    filteredData.forEach(row => {
        if (!dataByEtnia[row.etnia]) {
            dataByEtnia[row.etnia] = { personas: 0, personas2025: 0, familias: 0 };
        }
        dataByEtnia[row.etnia].personas += row.personas;
        dataByEtnia[row.etnia].personas2025 += row.personas2025;
        dataByEtnia[row.etnia].familias += row.familias;
    });
    
    const rows = Object.entries(dataByEtnia)
        .sort((a, b) => b[1].personas - a[1].personas)
        .map(([etnia, data]) => `
            <tr>
                <td>${etnia}</td>
                <td>${formatNumber(data.personas)}</td>
                <td>${formatNumber(data.personas2025)}</td>
                <td>${formatNumber(data.familias)}</td>
            </tr>
        `).join('');
    
    tbody.innerHTML = rows || '<tr><td colspan="4" style="text-align:center;">Sin datos</td></tr>';
}

function renderTableSubregion() {
    const tbody = document.querySelector('#tableSubregion tbody');
    if (!tbody) return;
    
    const dataBySubregion = {};
    filteredData.forEach(row => {
        if (!dataBySubregion[row.subregion]) {
            dataBySubregion[row.subregion] = { personas: 0, personas2025: 0, count: 0 };
        }
        dataBySubregion[row.subregion].personas += row.personas;
        dataBySubregion[row.subregion].personas2025 += row.personas2025;
        dataBySubregion[row.subregion].count += 1;
    });
    
    const rows = Object.entries(dataBySubregion)
        .sort((a, b) => b[1].personas - a[1].personas)
        .map(([subregion, data]) => {
            const variation = data.personas > 0 
                ? (((data.personas2025 - data.personas) / data.personas) * 100).toFixed(1)
                : 0;
            const variationClass = variation >= 0 ? 'variation-positive' : 'variation-negative';
            return `
                <tr>
                    <td>${subregion}</td>
                    <td>${formatNumber(data.personas)}</td>
                    <td>${formatNumber(data.personas2025)}</td>
                    <td class="${variationClass}">${variation >= 0 ? '+' : ''}${variation}%</td>
                    <td>${data.count}</td>
                </tr>
            `;
        }).join('');
    
    tbody.innerHTML = rows || '<tr><td colspan="5" style="text-align:center;">Sin datos</td></tr>';
}

// ========================================
// TABLA DE DATOS EDITABLE (solo admin)
// ========================================
function renderDataTable() {
    const tbody = document.querySelector('#tableData tbody');
    const recordCount = document.getElementById('recordCount');
    
    if (!tbody) return;
    
    if (recordCount) {
        recordCount.textContent = `${draftData.length} registros`;
    }
    
    const rows = draftData.map((row, index) => `
        <tr>
            <td>${row.subregion}</td>
            <td>${row.etnia}</td>
            <td>${row.municipio}</td>
            <td>${row.resguardo}</td>
            <td>${formatNumber(row.personas)}</td>
            <td>${formatNumber(row.personas2025)}</td>
            <td>${formatNumber(row.familias)}</td>
            <td>${formatNumber(row.familias2025)}</td>
            <td>${formatNumber(row.areaHas)}</td>
            <td>
                <div style="display:flex;gap:0.25rem;">
                    <button class="btn-edit-row" onclick="openEditModal(${index})">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                        </svg>
                    </button>
                    <button class="btn-delete-row" onclick="deleteRow(${index})">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    tbody.innerHTML = rows || '<tr><td colspan="11" style="text-align:center;">Sin datos. Carga un archivo Excel.</td></tr>';
}

// ========================================
// EDICION DE REGISTROS
// ========================================
function openAddModal() {
    editingIndex = -1;
    document.getElementById('modalTitle').textContent = 'Agregar Registro';
    document.getElementById('editForm').reset();
    document.getElementById('editModal').classList.add('active');
}

function openEditModal(index) {
    editingIndex = index;
    const row = draftData[index];
    
    document.getElementById('modalTitle').textContent = 'Editar Registro';
    document.getElementById('editSubregion').value = row.subregion;
    document.getElementById('editEtnia').value = row.etnia;
    document.getElementById('editMunicipio').value = row.municipio;
    document.getElementById('editResguardo').value = row.resguardo;
    document.getElementById('editPersonas').value = row.personas;
    document.getElementById('editPersonas2025').value = row.personas2025;
    document.getElementById('editFamilias').value = row.familias;
    document.getElementById('editFamilias2025').value = row.familias2025;
    document.getElementById('editArea').value = row.areaHas;
    
    document.getElementById('editModal').classList.add('active');
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
    editingIndex = -1;
}

function saveRecord(e) {
    e.preventDefault();
    
    const newRecord = {
        subregion: document.getElementById('editSubregion').value,
        etnia: document.getElementById('editEtnia').value,
        municipio: document.getElementById('editMunicipio').value,
        resguardo: document.getElementById('editResguardo').value,
        personas: parseInt(document.getElementById('editPersonas').value) || 0,
        personas2025: parseInt(document.getElementById('editPersonas2025').value) || 0,
        familias: parseInt(document.getElementById('editFamilias').value) || 0,
        familias2025: parseInt(document.getElementById('editFamilias2025').value) || 0,
        areaHas: parseFloat(document.getElementById('editArea').value) || 0
    };
    
    if (editingIndex === -1) {
        draftData.push(newRecord);
        showToast('Registro agregado', 'success');
    } else {
        draftData[editingIndex] = newRecord;
        showToast('Registro actualizado', 'success');
    }
    
    saveToStorage();
    closeEditModal();
    updatePublishStatus();
    populateFilters(draftData);
    applyFilters();
    renderDataTable();
}

function deleteRow(index) {
    if (confirm('¿Estas seguro de eliminar este registro?')) {
        draftData.splice(index, 1);
        saveToStorage();
        updatePublishStatus();
        populateFilters(draftData);
        applyFilters();
        renderDataTable();
        showToast('Registro eliminado', 'warning');
    }
}

// ========================================
// MAPA
// ========================================
function handleMapClick(e) {
    const region = e.target.dataset.region;
    
    document.querySelectorAll('.region').forEach(r => r.classList.remove('selected'));
    
    if (selectedRegion === region) {
        selectedRegion = '';
        document.getElementById('filterSubregion').value = '';
    } else {
        selectedRegion = region;
        e.target.classList.add('selected');
        document.getElementById('filterSubregion').value = region;
    }
    
    updateMunicipiosFilter();
    applyFilters();
}

function updateMap() {
    const dataBySubregion = {};
    filteredData.forEach(row => {
        if (!dataBySubregion[row.subregion]) {
            dataBySubregion[row.subregion] = 0;
        }
        dataBySubregion[row.subregion] += row.personas;
    });
    
    document.querySelectorAll('.region').forEach(region => {
        const regionName = region.dataset.region;
        const population = dataBySubregion[regionName] || 0;
        
        region.classList.remove('low', 'medium', 'high', 'very-high');
        
        if (population < 5000) {
            region.classList.add('low');
        } else if (population < 15000) {
            region.classList.add('medium');
        } else if (population < 30000) {
            region.classList.add('high');
        } else {
            region.classList.add('very-high');
        }
    });
}

// ========================================
// MENSAJES DE ESTADO
// ========================================
function showNoDataMessage() {
    const mainContent = document.getElementById('mainContent');
    const noDataMsg = document.getElementById('noDataMessage');
    
    if (mainContent) {
        // Ocultar el contenido excepto el mensaje
        mainContent.querySelectorAll('.card, .kpi-section, .row-2cols, .note-card').forEach(el => {
            el.style.display = 'none';
        });
    }
    if (noDataMsg) noDataMsg.classList.remove('hidden');
}

function hideNoDataMessage() {
    const mainContent = document.getElementById('mainContent');
    const noDataMsg = document.getElementById('noDataMessage');
    
    if (mainContent) {
        mainContent.querySelectorAll('.card, .kpi-section, .row-2cols, .note-card').forEach(el => {
            el.style.display = '';
        });
    }
    if (noDataMsg) noDataMsg.classList.add('hidden');
}

// ========================================
// UTILIDADES
// ========================================
function showLoader() {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.classList.remove('hidden');
        loader.style.display = 'flex';
    }
}

function hideLoader() {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.classList.add('hidden');
        setTimeout(() => loader.style.display = 'none', 400);
    }
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    if (!toast || !toastMessage) return;
    
    toastMessage.textContent = message;
    toast.className = 'toast ' + type;
    toast.classList.add('active');
    
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

// ========================================
// EXPORTACION A EXCEL
// ========================================
async function exportToExcel() {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Gobernacion de Antioquia';
    workbook.created = new Date();
    
    // Hoja principal del visor
    const ws = workbook.addWorksheet('VISOR ESTADISTICO');
    
    // Colores
    const verdeP = '018D38';
    const verdeO = '0B5640';
    const verdeMenta = '3AF9A2';
    const blanco = 'FFFFFF';
    
    // Encabezado institucional
    ws.mergeCells('A1:J1');
    ws.getCell('A1').value = 'GOBERNACION DE ANTIOQUIA';
    ws.getCell('A1').font = { bold: true, size: 18, color: { argb: blanco } };
    ws.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: verdeP } };
    ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(1).height = 35;
    
    ws.mergeCells('A2:J2');
    ws.getCell('A2').value = 'Secretaria de Inclusion Social - Gerencia Indigena';
    ws.getCell('A2').font = { bold: true, size: 12, color: { argb: blanco } };
    ws.getCell('A2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: verdeO } };
    ws.getCell('A2').alignment = { horizontal: 'center', vertical: 'middle' };
    
    ws.mergeCells('A3:J3');
    ws.getCell('A3').value = visorConfig.title;
    ws.getCell('A3').font = { bold: true, size: 14, color: { argb: verdeP } };
    ws.getCell('A3').alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(3).height = 25;
    
    // Calcular KPIs
    const totals = filteredData.reduce((acc, row) => {
        acc.totalPoblacion += row.personas;
        acc.poblacion2025 += row.personas2025;
        acc.totalFamilias += row.familias;
        acc.familias2025 += row.familias2025;
        acc.areaTotal += row.areaHas;
        return acc;
    }, { totalPoblacion: 0, poblacion2025: 0, totalFamilias: 0, familias2025: 0, areaTotal: 0 });
    
    // KPIs
    ws.getCell('A5').value = 'INDICADORES PRINCIPALES';
    ws.getCell('A5').font = { bold: true, size: 12, color: { argb: verdeP } };
    
    const kpis = [
        ['Total Poblacion', formatNumber(totals.totalPoblacion)],
        ['Poblacion 2025', formatNumber(totals.poblacion2025)],
        ['Total Familias', formatNumber(totals.totalFamilias)],
        ['Familias 2025', formatNumber(totals.familias2025)],
        ['Resguardos', filteredData.length],
        ['Area (Has)', formatNumber(totals.areaTotal)],
    ];
    
    let col = 1;
    kpis.forEach(([label, value]) => {
        ws.getCell(6, col).value = label;
        ws.getCell(6, col).font = { bold: true, size: 10, color: { argb: blanco } };
        ws.getCell(6, col).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: verdeP } };
        ws.getCell(6, col).alignment = { horizontal: 'center' };
        
        ws.getCell(7, col).value = value;
        ws.getCell(7, col).font = { bold: true, size: 12 };
        ws.getCell(7, col).alignment = { horizontal: 'center' };
        ws.getCell(7, col).border = {
            top: { style: 'thin' },
            bottom: { style: 'thin' },
            left: { style: 'thin' },
            right: { style: 'thin' }
        };
        col++;
    });
    
    // Datos
    ws.getCell('A9').value = 'BASE DE DATOS';
    ws.getCell('A9').font = { bold: true, size: 12, color: { argb: verdeP } };
    
    const headers = ['Subregion', 'Etnia', 'Municipio', 'Resguardo', 'Personas', 'Pers. 2025', 'Familias', 'Fam. 2025', 'Area (Has)'];
    headers.forEach((h, i) => {
        ws.getCell(10, i + 1).value = h;
        ws.getCell(10, i + 1).font = { bold: true, color: { argb: blanco } };
        ws.getCell(10, i + 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: verdeO } };
        ws.getCell(10, i + 1).alignment = { horizontal: 'center' };
    });
    
    filteredData.forEach((row, i) => {
        const r = 11 + i;
        ws.getCell(r, 1).value = row.subregion;
        ws.getCell(r, 2).value = row.etnia;
        ws.getCell(r, 3).value = row.municipio;
        ws.getCell(r, 4).value = row.resguardo;
        ws.getCell(r, 5).value = row.personas;
        ws.getCell(r, 6).value = row.personas2025;
        ws.getCell(r, 7).value = row.familias;
        ws.getCell(r, 8).value = row.familias2025;
        ws.getCell(r, 9).value = row.areaHas;
        
        for (let c = 1; c <= 9; c++) {
            ws.getCell(r, c).border = {
                top: { style: 'thin', color: { argb: 'E2E8F0' } },
                bottom: { style: 'thin', color: { argb: 'E2E8F0' } },
                left: { style: 'thin', color: { argb: 'E2E8F0' } },
                right: { style: 'thin', color: { argb: 'E2E8F0' } }
            };
            if (i % 2 === 0) {
                ws.getCell(r, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F8FAFC' } };
            }
        }
    });
    
    // Ajustar anchos
    ws.columns = [
        { width: 18 }, { width: 18 }, { width: 18 }, { width: 22 },
        { width: 12 }, { width: 12 }, { width: 12 }, { width: 12 },
        { width: 12 }, { width: 12 }
    ];
    
    // Nota al final
    const lastRow = 12 + filteredData.length;
    ws.mergeCells(`A${lastRow}:J${lastRow}`);
    ws.getCell(`A${lastRow}`).value = 'Nota: ' + visorConfig.note;
    ws.getCell(`A${lastRow}`).font = { italic: true, size: 9, color: { argb: '64748B' } };
    
    ws.mergeCells(`A${lastRow + 1}:J${lastRow + 1}`);
    ws.getCell(`A${lastRow + 1}`).value = 'Generado: ' + new Date().toLocaleString('es-CO') + ' | www.antioquia.gov.co';
    ws.getCell(`A${lastRow + 1}`).font = { size: 9, color: { argb: '94A3B8' } };
    ws.getCell(`A${lastRow + 1}`).alignment = { horizontal: 'right' };
    
    // Descargar
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `Visor_Poblacion_Indigena_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    showToast('Excel exportado correctamente', 'success');
}
