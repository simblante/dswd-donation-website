/* ==========================================================
   main.js — Global website functionality
   ========================================================== */

(function () {
    'use strict';

    /* ---------- 1. ACTIVE NAV STATE ---------- */
    function setActiveNav() {
        var path = window.location.pathname.split('/').pop() || 'index.html';
        var links = document.querySelectorAll('.nav-links a');
        links.forEach(function (a) {
            var href = (a.getAttribute('href') || '').split('/').pop();
            if (href === path) {
                a.classList.add('active');
            }
        });
    }

    /* ---------- 2. MOBILE NAV TOGGLE ---------- */
    function initMobileNav() {
        var toggle = document.getElementById('navToggle');
        var nav = document.querySelector('.nav-links');
        if (!toggle || !nav) return;

        toggle.addEventListener('click', function () {
            var isOpen = nav.classList.toggle('nav-open');
            toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    }

    /* ---------- 3. HERO CAROUSEL ---------- */
    function initCarousel() {
        var track = document.getElementById('carouselTrack');
        if (!track) return;

        var slides = track.querySelectorAll('.carousel-slide');
        if (slides.length === 0) return;

        var dots = document.querySelectorAll('#carouselDots .dot');
        var prevBtn = document.getElementById('prevBtn');
        var nextBtn = document.getElementById('nextBtn');
        var current = 0;
        var timer = null;
        var INTERVAL = 6000;

        function goTo(index) {
            if (index < 0) index = slides.length - 1;
            if (index >= slides.length) index = 0;
            current = index;
            track.style.transform = 'translateX(-' + (current * 100) + '%)';
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === current);
            });
        }

        function next() { goTo(current + 1); }
        function prev() { goTo(current - 1); }

        function startAuto() {
            stopAuto();
            timer = setInterval(next, INTERVAL);
        }
        function stopAuto() {
            if (timer) { clearInterval(timer); timer = null; }
        }

        if (nextBtn) nextBtn.addEventListener('click', function () { next(); startAuto(); });
        if (prevBtn) prevBtn.addEventListener('click', function () { prev(); startAuto(); });

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                var idx = parseInt(dot.getAttribute('data-index'), 10);
                if (!isNaN(idx)) { goTo(idx); startAuto(); }
            });
        });

        track.addEventListener('mouseenter', stopAuto);
        track.addEventListener('mouseleave', startAuto);
        track.addEventListener('focusin', stopAuto);
        track.addEventListener('focusout', startAuto);

        document.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') { prev(); startAuto(); }
            if (e.key === 'ArrowRight') { next(); startAuto(); }
        });

        goTo(0);
        startAuto();
    }

    /* ---------- 4. SMOOTH SCROLL ---------- */
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(function (a) {
            a.addEventListener('click', function (e) {
                var targetId = a.getAttribute('href');
                if (!targetId || targetId === '#') return;
                var target = document.querySelector(targetId);
                if (!target) return;
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
    }

    /* ---------- 5. MAP DEEP-LINK BUILDER ---------- */
    function initMapDeepLinks() {
        document.querySelectorAll('.feature-card a').forEach(function (el) {
            var id = el.getAttribute('data-center-id') || el.getAttribute('data-area-id');
            var title = el.getAttribute('data-title');
            if (!id && !title) return;

            var base = el.getAttribute('href') || '';
            if (base && base.indexOf('donation-map') === -1) return;

            var key = el.getAttribute('data-area-id') ? 'area' : 'center';
            var val = id || encodeURIComponent(title);
            var sep = base.indexOf('#') === -1 ? '#' : '&';
            el.setAttribute('href', base.split('#')[0] + sep + key + '=' + val);
        });
    }

    /* ---------- 6. MAP MODAL ---------- */
    var modalInitialized = false;
    var miniMap = null;
    var miniMarker = null;

    function ensureMap(mapContainer, lat, lng) {
        if (!mapContainer) return;

        if (typeof L === 'undefined') {
            mapContainer.innerHTML = '<p style="padding:18px;text-align:center;color:#5b6480;">Map preview unavailable.</p>';
            return;
        }

        // Kung bagong container (e.g. na-render ulit), i-reset ang miniMap
        if (miniMap && miniMap.getContainer() !== mapContainer) {
            try { miniMap.remove(); } catch (err) {}
            miniMap = null;
            miniMarker = null;
        }

        if (!miniMap) {
            miniMap = L.map(mapContainer, { zoomControl: true, scrollWheelZoom: false });
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '&copy; OpenStreetMap contributors'
            }).addTo(miniMap);
        }

        miniMap.setView([lat, lng], 12);

        if (miniMarker) {
            miniMarker.setLatLng([lat, lng]);
        } else {
            miniMarker = L.marker([lat, lng]).addTo(miniMap);
        }

        setTimeout(function () {
            if (miniMap) miniMap.invalidateSize();
        }, 80);
    }

    function closeModal() {
        var modal = document.getElementById('mapModal');
        if (!modal) return;
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    function openModal(btn) {
        var modal = document.getElementById('mapModal');
        if (!modal) return;

        var modalTitle = document.getElementById('modalTitle');
        var detailTitle = document.getElementById('detailTitle');
        var detailLocation = document.getElementById('detailLocation');
        var detailStatus = document.getElementById('detailStatus');
        var detailItems = document.getElementById('detailItems');
        var detailCoords = document.getElementById('detailCoords');
        var detailImg = document.getElementById('detailImg');
        var detailDesc = document.getElementById('detailDesc');
        var detailFacebook = document.getElementById('detailFacebook');
        var detailDirections = document.getElementById('detailDirections');
        var donateModalBtn = document.getElementById('donateFromModalBtn');
        var mapContainer = document.getElementById('modalMap');

        var title = btn.getAttribute('data-title') || 'Location';
        var location = btn.getAttribute('data-location') || '';
        var status = btn.getAttribute('data-status') || '';
        var items = btn.getAttribute('data-items') || '';
        var desc = btn.getAttribute('data-desc') || '';
        var coords = btn.getAttribute('data-coords') || '';
        var imgSrc = btn.getAttribute('data-image') || '';
        var fbLink = btn.getAttribute('data-facebook') || 'https://www.facebook.com/dswdgovph';
        var region = btn.getAttribute('data-region') || '';
        var lat = parseFloat(btn.getAttribute('data-lat'));
        var lng = parseFloat(btn.getAttribute('data-lng'));

        if (modalTitle) modalTitle.textContent = title;
        if (detailTitle) detailTitle.textContent = title;
        if (detailLocation) detailLocation.textContent = location;
        if (detailStatus) detailStatus.textContent = status;
        if (detailItems) detailItems.textContent = items;
        if (detailCoords) detailCoords.textContent = coords;
        if (detailDesc) detailDesc.textContent = desc || 'No description provided.';

        if (detailImg) {
            if (imgSrc) {
                detailImg.src = imgSrc;
                detailImg.style.display = 'block';
            } else {
                detailImg.removeAttribute('src');
                detailImg.style.display = 'none';
            }
        }

        if (detailFacebook) detailFacebook.href = fbLink;

        if (detailDirections) {
            if (!isNaN(lat) && !isNaN(lng)) {
                detailDirections.href = 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng;
            } else {
                detailDirections.href = '#';
            }
        }

        if (donateModalBtn) {
            if (region) {
                donateModalBtn.href = 'donate.html?center=' + encodeURIComponent(region);
                donateModalBtn.style.display = 'block';
            } else {
                donateModalBtn.style.display = 'none';
            }
        }

        modal.classList.add('open');
        document.body.style.overflow = 'hidden';

        if (!isNaN(lat) && !isNaN(lng)) {
            setTimeout(function () { ensureMap(mapContainer, lat, lng); }, 50);
        }

        var closeBtn = document.getElementById('closeModal');
        if (closeBtn) closeBtn.focus();
        if (window.lucide) window.lucide.createIcons();
    }

    function bindMapTriggers() {
        var buttons = document.querySelectorAll('.map-trigger');
        if (!buttons.length) return;

        buttons.forEach(function (btn) {
            if (btn.dataset.bound === 'true') return;
            btn.dataset.bound = 'true';
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                openModal(btn);
            });
        });

        if (window.lucide) window.lucide.createIcons();
    }

    function initMapModal() {
        var modal = document.getElementById('mapModal');
        if (!modal) return;

        if (modalInitialized) {
            bindMapTriggers();
            return;
        }

        modalInitialized = true;

        var closeBtn = document.getElementById('closeModal');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
        }

        modal.addEventListener('click', function (e) {
            if (e.target === modal) closeModal();
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
        });

        bindMapTriggers();
    }

    /* ---------- 7. INIT ---------- */
    document.addEventListener('DOMContentLoaded', function () {
        setActiveNav();
        initMobileNav();
        initCarousel();
        initSmoothScroll();
        initMapDeepLinks();
        initMapModal();

        window.initMapModal = initMapModal;
        window.__bindMapTriggers = bindMapTriggers;
        window.__openMapModal = openModal;
        window.__closeMapModal = closeModal;
    });

    document.addEventListener('cardsLoaded', function () {
        if (window.__bindMapTriggers) window.__bindMapTriggers();
    });
})();