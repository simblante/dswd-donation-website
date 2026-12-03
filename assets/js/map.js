/* ==========================================================
   map.js — Leaflet interactive map (Sync sa Needs Page)
   ========================================================== */

// Inalis natin ang IIFE (function(){...})() para maging GLOBAL ang 'map' variable.
// Ito ang magpapagana sa dropdown at modal.

var PH_BOUNDS = L.latLngBounds([4.5, 116.0], [21.5, 127.0]);
var PH_CENTER = [12.8797, 121.7740];
var PH_ZOOM = 6;

var map = null;
var centerMarkers = [];
var areaMarkers = [];
var currentFilter = 'all';
var currentSearch = '';

// BLUE PINS
var centersData = [
    { id: "dswd-ilocos", name: "DSWD Ilocos Field Office", region: "Region I", city: "San Fernando City, La Union", lat: 16.6159, lng: 120.3209, accepted: ["Food", "Water", "Clothes"], image: "../assets/images/DSWD PH REGION/iloilo 1.jpg" },
    { id: "dswd-cagayan", name: "DSWD Cagayan Office", region: "Region II", city: "Tuguegarao City, Cagayan", lat: 17.6132, lng: 121.7270, accepted: ["Food", "Hygiene Kits", "Blankets"], image: "../assets/images/DSWD PH REGION/Cagayan Office 2.jpg" },
    { id: "dswd-central-luzon", name: "DSWD Central Luzon Office", region: "Region III", city: "San Fernando City, Pampanga", lat: 15.0594, lng: 120.6567, accepted: ["Food", "Clothes", "Water"], image: "../assets/images/DSWD PH REGION/0.jpg" },
    { id: "dswd-calabarzon", name: "DSWD Calabarzon Office", region: "Region IV-A", city: "Muntinlupa City", lat: 14.4081, lng: 121.0415, accepted: ["Food", "Clothes", "Hygiene Kits"], image: "../assets/images/DSWD PH REGION/calabarzon 4.jpg" },
    { id: "dswd-mimaropa", name: "DSWD Mimaropa Field Office", region: "Region IV-B", city: "Manila", lat: 14.5764, lng: 120.9922, accepted: ["Food", "Water", "Medical Supplies"], image: "../assets/images/DSWD PH REGION/5.jpg" },
    { id: "dswd-bicol", name: "DSWD Bicol Office", region: "Region V", city: "Legazpi City, Albay", lat: 13.1391, lng: 123.7438, accepted: ["Food", "Water", "Household Essentials"], image: "../assets/images/DSWD PH REGION/6.jpg" },
    { id: "dswd-iloilo", name: "DSWD Iloilo Office", region: "Region VI", city: "Iloilo City", lat: 10.7202, lng: 122.5621, accepted: ["Food", "Clothes", "Hygiene Kits"], image: "../assets/images/DSWD PH REGION/7.jpg" },
    { id: "dswd-cebu", name: "DSWD Cebu Office", region: "Region VII", city: "Cebu City", lat: 10.3157, lng: 123.8854, accepted: ["Food", "Clothes", "Hygiene Kits"], image: "../assets/images/DSWD PH REGION/9.jpg" },
    { id: "dswd-palo", name: "DSWD Palo Field Office", region: "Region VIII", city: "Palo, Leyte", lat: 11.1586, lng: 124.9906, accepted: ["Food", "Water", "Blankets"], image: "../assets/images/DSWD PH REGION/8.jpg" },
    { id: "dswd-zamboanga", name: "DSWD Zamboanga Peninsula Office", region: "Region IX", city: "Zamboanga City", lat: 6.9214, lng: 122.0790, accepted: ["Food", "Medical Supplies", "Water"], image: "../assets/images/DSWD PH REGION/10.jpg" },
    { id: "dswd-northern-mindanao", name: "DSWD Northern Mindanao Office", region: "Region X", city: "Cagayan de Oro City", lat: 8.4542, lng: 124.6319, accepted: ["Food", "Clothes", "Hygiene Kits"], image: "../assets/images/DSWD PH REGION/11.jpg" },
    { id: "dswd-davao", name: "DSWD Davao Field Office", region: "Region XI", city: "Davao City", lat: 7.0731, lng: 125.6128, accepted: ["Food", "Medical Supplies", "Household Essentials"], image: "../assets/images/DSWD PH REGION/12.jpg" },
    { id: "dswd-soccsksargen", name: "DSWD Soccsargen Field Office", region: "Region XII", city: "Koronadal City", lat: 6.5008, lng: 124.8469, accepted: ["Food", "Medical Supplies"], image: "../assets/images/DSWD PH REGION/15.jpg" },
    { id: "dswd-car", name: "DSWD CAR Field Office", region: "CAR", city: "Baguio City", lat: 16.4023, lng: 120.5960, accepted: ["Food", "Blankets", "Clothes"], image: "../assets/images/DSWD PH REGION/17.jpg" },
    { id: "dswd-caraga", name: "DSWD CARAGA Field Office", region: "CARAGA", city: "Butuan City", lat: 8.9475, lng: 125.5406, accepted: ["Food", "Water", "Hygiene Kits"], image: "../assets/images/DSWD PH REGION/19.jpg" },
    { id: "dswd-ncr", name: "DSWD NCR Office", region: "NCR", city: "Metro Manila", lat: 14.5995, lng: 120.9842, accepted: ["Food", "Water", "Clothes", "Hygiene Kits"], image: "../assets/images/DSWD PH REGION/16.jpg" },
    { id: "dswd-nir", name: "DSWD NIR Office", region: "NIR", city: "Dumaguete City", lat: 9.3068, lng: 123.3054, accepted: ["Food", "Water", "Medical Supplies"], image: "../assets/images/DSWD PH REGION/20.jpg" }
];

// RED PINS (Default Areas)
var defaultAreas = [
    { id: "talisay-cebu", name: "Talisay, Cebu", location: "Cebu, Philippines", priority: "High", status: "High Priority — 420 families affected", needs: ["Food", "Water", "Clothes", "Blankets"], lat: 10.2447, lng: 123.8494, region: "Region VII - Central Visayas - Cebu City", image: "../assets/images/affected/talisay.webp" },
    { id: "bogo-cebu", name: "Bogo, Cebu", location: "Cebu, Philippines", priority: "Medium", status: "Medium Priority — 215 families affected", needs: ["Hygiene Kits", "Medical Supplies"], lat: 11.0517, lng: 124.0055, region: "Region VII - Central Visayas - Cebu City", image: "../assets/images/affected/philippines-earthquake-bogo-city-cebu.jpg" },
    { id: "catbalogan-samar", name: "Catbalogan, Samar", location: "Samar, Philippines", priority: "Low", status: "Low Priority — 130 families affected", needs: ["Food", "Water"], lat: 11.7753, lng: 124.8861, region: "Region VIII - Eastern Visayas - Palo, Leyte", image: "../assets/images/affected/catbalogan,samar.webp" },
    { id: "polomolok-south-cotabato", name: "Polomolok, South Cotabato", location: "South Cotabato, Philippines", priority: "High", status: "High Priority — 310 families affected", needs: ["Water", "Food", "Household Essentials"], lat: 6.2198, lng: 125.0637, region: "Region XII - SOCCSKSARGEN - Koronadal City", image: "../assets/images/affected/polomolok.jpg" },
    { id: "tuguegarao-cagayan", name: "Tuguegarao City, Cagayan", location: "Cagayan, Philippines", priority: "High", status: "High Priority — 540 families affected", needs: ["Food", "Drinking Water", "Tarpaulins"], lat: 17.6132, lng: 121.7270, region: "Region II - Cagayan Valley - Tuguegarao City, Cagayan", image: "../assets/images/affected/tugegarao.webp" },
    { id: "naga-camarines-sur", name: "Naga City, Camarines Sur", location: "Camarines Sur, Philippines", priority: "High", status: "High Priority — 480 families affected", needs: ["Food", "Hygiene Kits", "Blankets"], lat: 13.6218, lng: 123.1948, region: "Region V - Bicol Region - Legazpi City, Albay", image: "../assets/images/affected/camsur.jpg" },
    { id: "catarman-northern-samar", name: "Catarman, Northern Samar", location: "Northern Samar, Philippines", priority: "High", status: "High Priority — 390 families affected", needs: ["Food", "Water", "Medical Supplies"], lat: 12.4989, lng: 124.6377, region: "Region VIII - Eastern Visayas - Palo, Leyte", image: "../assets/images/affected/catarman.jpg" },
    { id: "guiuan-eastern-samar", name: "Guiuan, Eastern Samar", location: "Eastern Samar, Philippines", priority: "Medium", status: "Medium Priority — 260 families affected", needs: ["Clothes", "Blankets", "Hygiene Kits"], lat: 11.0333, lng: 125.7247, region: "Region VIII - Eastern Visayas - Palo, Leyte", image: "../assets/images/affected/landslide-Eastern-Samar.jpg" },
    { id: "vigan-ilocos-sur", name: "Vigan City, Ilocos Sur", location: "Ilocos Sur, Philippines", priority: "Medium", status: "Medium Priority — 195 families affected", needs: ["Food", "Water", "Roof Tarps"], lat: 17.5747, lng: 120.3869, region: "Region I - Ilocos Region - San Fernando City, La Union", image: "../assets/images/affected/vigan.webp" },
    { id: "dagupan-pangasinan", name: "Dagupan City, Pangasinan", location: "Pangasinan, Philippines", priority: "Medium", status: "Medium Priority — 240 families affected", needs: ["Food", "Hygiene Kits", "Mosquito Nets"], lat: 16.0433, lng: 120.3333, region: "Region I - Ilocos Region - San Fernando City, La Union", image: "../assets/images/affected/dagupan.png" },
    { id: "calapan-oriental-mindoro", name: "Calapan City, Oriental Mindoro", location: "Oriental Mindoro, Philippines", priority: "Medium", status: "Medium Priority — 205 families affected", needs: ["Food", "Water", "Medical Supplies"], lat: 13.4117, lng: 121.1803, region: "Region IV-B - MIMAROPA - Manila", image: "../assets/images/affected/mindoro.jpg" },
    { id: "roxas-capiz", name: "Roxas City, Capiz", location: "Capiz, Philippines", priority: "Low", status: "Low Priority — 145 families affected", needs: ["Hygiene Kits", "Clothes"], lat: 11.5853, lng: 122.7511, region: "Region VI - Western Visayas - Iloilo City", image: "../assets/images/affected/roxas.jpg" },
    { id: "iligan-lanao", name: "Iligan City, Lanao del Norte", location: "Lanao del Norte, Philippines", priority: "Medium", status: "Medium Priority — 275 families affected", needs: ["Food", "Blankets", "Water"], lat: 8.2280, lng: 124.2452, region: "Region X - Northern Mindanao - Cagayan de Oro City", image: "../assets/images/affected/lanao.jpeg" },
    { id: "mati-davao-oriental", name: "Mati City, Davao Oriental", location: "Davao Oriental, Philippines", priority: "Low", status: "Low Priority — 120 families affected", needs: ["Medical Supplies", "Food"], lat: 6.9551, lng: 126.2166, region: "Region XI - Davao Region - Davao City", image: "../assets/images/affected/mati.avif" },
    { id: "baguio-benguet", name: "Baguio City, Benguet", location: "Benguet, Philippines", priority: "Low", status: "Low Priority — 160 families affected", needs: ["Blankets", "Warm Clothes", "Food"], lat: 16.4023, lng: 120.5960, region: "Region CAR - Cordillera Administrative Region - Baguio City", image: "../assets/images/affected/baguio.png" },
    { id: "marikina-metro-manila", name: "Marikina City, Metro Manila", location: "Metro Manila, Philippines", priority: "High", status: "High Priority — 510 families affected", needs: ["Food", "Drinking Water", "Hygiene Kits"], lat: 14.6507, lng: 121.1029, region: "Region NCR - National Capital Region - Metro Manila", image: "../assets/images/affected/marikina.avif" }
];

function makeIcon(color) {
    return L.divIcon({
        className: 'custom-marker',
        html: '<span class="marker-pin" style="background:' + color + ';"></span>',
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        popupAnchor: [0, -22]
    });
}

var blueIcon = makeIcon('#1F6FEB');
var redIcon = makeIcon('#E53935');

function validCoord(lat, lng) {
    return typeof lat === 'number' && typeof lng === 'number' && isFinite(lat) && isFinite(lng);
}

function setStatus(msg, isError) {
    var el = document.getElementById('mapStatus');
    if (!el) return;
    if (!msg) { el.style.display = 'none'; return; }
    el.textContent = msg;
    el.style.display = 'block';
    el.classList.toggle('is-error', !!isError);
}

function matchesSearch(item, q) {
    if (!q) return true;
    var hay = [item.name, item.city, item.location, item.priority, (item.accepted || []).join(' '), (item.needs || []).join(' ')].join(' ').toLowerCase();
    return hay.indexOf(q) !== -1;
}

function applyFilter() {
    if (!map) return;
    var q = currentSearch.toLowerCase().trim();
    var showCenters = currentFilter === 'all' || currentFilter === 'center';
    var showAreas = currentFilter === 'all' || currentFilter === 'area';

    centerMarkers.forEach(function (m) {
        var visible = showCenters && matchesSearch(m._data, q);
        if (visible && !map.hasLayer(m)) map.addLayer(m);
        if (!visible && map.hasLayer(m)) map.removeLayer(m);
    });

    areaMarkers.forEach(function (m) {
        var visible = showAreas && matchesSearch(m._data, q);
        if (visible && !map.hasLayer(m)) map.addLayer(m);
        if (!visible && map.hasLayer(m)) map.removeLayer(m);
    });
}

// ==========================================
// MODAL CONTROL PARA SA PREMIUM DESIGN
// ==========================================
function openPremiumModal(data, type) {
    // 1. Set Image (kung may image, gamitin. Kung wala, default)
    var imgEl = document.getElementById('detailImg');
    if (imgEl) {
        imgEl.src = data.image || '../assets/images/logo.jpg';
        imgEl.style.display = 'block';
    }
    
    // 2. Set Title
    document.getElementById('detailTitle').textContent = data.name;
    
    // 3. Set Status (kung area, may affected families. Kung center, "Open • 8AM - 5PM")
    if (type === 'area') {
        document.getElementById('detailStatus').textContent = data.status || (data.priority + ' Priority');
        document.getElementById('detailNeeds').textContent = (data.needs || []).join(', ');
    } else {
        document.getElementById('detailStatus').textContent = "Open • 8AM - 5PM";
        document.getElementById('detailNeeds').textContent = (data.accepted || []).join(', ');
    }
    
    // 4. Set Donate Button URL
    var btn = document.getElementById('detailDirections');
    if (btn) {
        if (type === 'area' && data.region) {
            btn.href = 'donate.html?center=' + encodeURIComponent(data.region);
        } else {
            // Kung center, dalhin sa general donate page
            btn.href = 'donate.html';
        }
    }

    // 5. Ipakita ang Modal
    document.getElementById('mapModal').classList.add('open');
    document.body.style.overflow = 'hidden'; // Lock scroll
}

function initMap() {
    var container = document.getElementById('donationMap');
    if (!container) return;

    if (typeof L === 'undefined') {
        setStatus('Map library failed to load.', true);
        return;
    }

    map = L.map(container, {
        center: PH_CENTER, zoom: PH_ZOOM, minZoom: 5,
        maxBounds: PH_BOUNDS, maxBoundsViscosity: 0.8, scrollWheelZoom: true
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }).addTo(map);

    // 1. BLUE PINS
    centersData.forEach(function (c) {
        if (!validCoord(c.lat, c.lng)) return;
        var m = L.marker([c.lat, c.lng], { icon: blueIcon, title: c.name });
        
        // I-override ang default popup at gamitin ang Premium Modal
        m.on('click', function() {
            openPremiumModal(c, 'center');
        });

        m._data = c; m._category = 'center'; m.addTo(map);
        centerMarkers.push(m);
    });

    // 2. KUHAIN ANG MGA NA-APPROVE SA ADMIN
    var approvedAreas = [];
    try {
        approvedAreas = JSON.parse(localStorage.getItem('dswd_approved_requests') || '[]');
    } catch(e) {}

    var allAreas = defaultAreas.concat(approvedAreas);

    // 3. RED PINS
    allAreas.forEach(function (a) {
        if (!validCoord(a.lat, a.lng)) return;
        var m = L.marker([a.lat, a.lng], { icon: redIcon, title: a.name });
        
        // I-override ang default popup at gamitin ang Premium Modal
        m.on('click', function() {
            openPremiumModal(a, 'area');
        });

        m._data = a; m._category = 'area'; m.addTo(map);
        areaMarkers.push(m);
    });

    // --- UPDATE TOTAL COUNTERS ---
    var totalCentersEl = document.getElementById('totalCenters');
    var totalAreasEl = document.getElementById('totalAreas');
    if (totalCentersEl) totalCentersEl.textContent = centersData.length;
    if (totalAreasEl) totalAreasEl.textContent = allAreas.length;

    setStatus('');

    // Search at Filters
    var search = document.getElementById('mapSearch');
    if (search) {
        search.addEventListener('input', function () {
            currentSearch = search.value;
            applyFilter();
        });
    }

    document.querySelectorAll('.filter-tab[data-category]').forEach(function (tab) {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.filter-tab[data-category]').forEach(function (t) {
                t.classList.remove('active');
            });
            tab.classList.add('active');
            currentFilter = tab.getAttribute('data-category');
            applyFilter();
        });
    });

    window.addEventListener('resize', function () {
        if (map) map.invalidateSize();
    });
    
    // ==========================================
    // DROPDOWN ZOOM LOGIC (Gumagana na dahil global ang map)
    // ==========================================
    var regionDropdown = document.getElementById('regionDropdown');
    if (regionDropdown) {
        regionDropdown.addEventListener('change', function() {
            var selectedCoords = this.value;
            if (selectedCoords) {
                var coords = selectedCoords.split(',');
                var lat = parseFloat(coords[0]);
                var lng = parseFloat(coords[1]);
                map.flyTo([lat, lng], 9, { duration: 1.5 });
            } else {
                map.flyTo(PH_CENTER, PH_ZOOM, { duration: 1.5 });
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', initMap);

// Auto-focus kapag may ?area= sa URL
setTimeout(function() {
    var urlParams = new URLSearchParams(window.location.search);
    var areaId = urlParams.get('area');
    if (areaId && map) {
        var foundMarker = areaMarkers.find(function(m) { return m._data.id === areaId; });
        if (foundMarker) {
            map.setView(foundMarker.getLatLng(), 13);
            // Ipakita ang premium modal imbes na default popup
            openPremiumModal(foundMarker._data, 'area');
        }
    }
}, 500);



// ==========================================
// IMAGE LIGHTBOX LOGIC
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    var imgContainer = document.getElementById('modalImageContainer');
    var detailImg = document.getElementById('detailImg');
    var lightbox = document.getElementById('imageLightbox');
    var lightboxImg = document.getElementById('lightboxImg');
    var closeLightboxBtn = document.getElementById('closeLightbox');

    // 1. Kapag kinlick ang image sa modal, buksan ang lightbox
    if (imgContainer && lightbox && lightboxImg) {
        imgContainer.addEventListener('click', function() {
            if (detailImg.src) {
                lightboxImg.src = detailImg.src; // Kopyahin ang image source
                lightbox.classList.add('open');  // Ipakita ang lightbox
            }
        });
    }

    // 2. Isara ang lightbox
    if (closeLightboxBtn && lightbox) {
        closeLightboxBtn.addEventListener('click', function() {
            lightbox.classList.remove('open');
        });
        
        // Isara din kapag kinlick ang background
        lightbox.addEventListener('click', function(e) {
            if (e.target === lightbox) {
                lightbox.classList.remove('open');
            }
        });
    }
});
