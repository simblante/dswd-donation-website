/* ==========================================================
   main.js — Global website functionality
   ========================================================== */

document.addEventListener('DOMContentLoaded', function () {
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
        var nav = document.querySelector('.nav-menu');
        if (!toggle || !nav) return;

        toggle.addEventListener('click', function () {
            var isOpen = nav.classList.toggle('open');
            toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    }

    /* ---------- 3. HERO CAROUSEL (AUTO-ROTATE) ---------- */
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
        var INTERVAL = 5000; // 5 seconds auto-rotate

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
            timer = setInterval(next, INTERVAL); // Dito nangyayari ang automatic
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

        // Pause kapag tinututukan o itinapat ang mouse
        track.addEventListener('mouseenter', stopAuto);
        track.addEventListener('mouseleave', startAuto);
        track.addEventListener('focusin', stopAuto);
        track.addEventListener('focusout', startAuto);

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

    /* ---------- 6. PREMIUM CENTER MODAL ---------- */
    var modalInitialized = false;
    var pcmMapInstance = null;

    function closeModal() {
        var modal = document.getElementById('mapModal');
        if (!modal) return;
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    function openModal(btn) {
        var modal = document.getElementById('mapModal');
        if (!modal) return;

        var title = btn.getAttribute('data-title') || 'Location';
        var location = btn.getAttribute('data-location') || '';
        var status = btn.getAttribute('data-status') || '';
        var items = btn.getAttribute('data-items') || '';
        var desc = btn.getAttribute('data-desc') || 'No description provided.';
        var coords = btn.getAttribute('data-coords') || '';
        var imgSrc = btn.getAttribute('data-image') || '../assets/images/logo.jpg';
        var lat = parseFloat(btn.getAttribute('data-lat'));
        var lng = parseFloat(btn.getAttribute('data-lng'));

        var elTitle = document.getElementById('pcmTitle');
        if(elTitle) elTitle.textContent = title;
        
        var elOfficeName = document.getElementById('pcmOfficeName');
        if(elOfficeName) elOfficeName.textContent = title;
        
        var elLocation = document.getElementById('pcmLocation');
        if(elLocation) elLocation.textContent = location;
        
        var elStatus = document.getElementById('pcmStatus');
        if(elStatus) elStatus.textContent = status;
        
        var elItems = document.getElementById('pcmItems');
        if(elItems) elItems.textContent = items;
        
        var elDesc = document.getElementById('pcmDesc');
        if(elDesc) elDesc.textContent = desc;
        
        var elCoords = document.getElementById('pcmCoords');
        if(elCoords) elCoords.textContent = coords;
        
        var elImg = document.getElementById('pcmHeaderImg');
        if(elImg) elImg.src = imgSrc;

        var directionsBtn = document.getElementById('pcmDirections');
        if (directionsBtn) {
            if (!isNaN(lat) && !isNaN(lng)) {
                directionsBtn.href = 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng;
            } else {
                directionsBtn.href = '#';
            }
        }

        modal.classList.add('open');
        document.body.style.overflow = 'hidden';

        if (!isNaN(lat) && !isNaN(lng) && typeof L !== 'undefined') {
            setTimeout(function () {
                if (pcmMapInstance) {
                    pcmMapInstance.remove();
                }
                
                pcmMapInstance = L.map('modalMap', { zoomControl: true, scrollWheelZoom: false }).setView([lat, lng], 13);
                
                L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    maxZoom: 19,
                    attribution: '&copy; OpenStreetMap'
                }).addTo(pcmMapInstance);

                var customIcon = L.divIcon({
                    className: 'custom-marker',
                    html: '<span class="marker-pin" style="background:#E53935; width:24px; height:24px; display:block; border-radius:50%; border:3px solid white; box-shadow:0 2px 5px rgba(0,0,0,0.3);"></span>',
                    iconSize: [24, 24],
                    iconAnchor: [12, 12]
                });
                
                L.marker([lat, lng], { icon: customIcon }).addTo(pcmMapInstance);
                pcmMapInstance.invalidateSize();
            }, 200);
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

    /* ---------- 7. IMAGE LIGHTBOX ---------- */
    function initLightbox() {
        var lightbox = document.getElementById('imageLightbox');
        var lightboxImg = document.getElementById('lightboxImg');
        var closeLightbox = document.getElementById('closeLightbox');

        if (!lightbox || !lightboxImg || !closeLightbox) return;

        function openLightbox(src) {
            if (!src || src.includes('logo.jpg')) return;
            lightboxImg.src = src;
            lightbox.classList.add('open');
        }

        closeLightbox.addEventListener('click', function() {
            lightbox.classList.remove('open');
        });
        
        lightbox.addEventListener('click', function(e) {
            if (e.target === lightbox) lightbox.classList.remove('open');
        });

        document.addEventListener('click', function(e) {
            if (e.target && e.target.id === 'pcmHeaderImg') {
                openLightbox(e.target.src);
            }
        });

        document.addEventListener('click', function(e) {
            if (e.target && e.target.classList.contains('detail-card-img')) {
                openLightbox(e.target.src);
            }
        });

        if (window.lucide) window.lucide.createIcons();
    }

    /* ---------- 8. INIT ALL ---------- */
    setActiveNav();
    initMobileNav();
    initCarousel();
    initSmoothScroll();
    initMapDeepLinks();
    initMapModal();
    initLightbox();

    window.initMapModal = initMapModal;
    window.__bindMapTriggers = bindMapTriggers;
    window.__openMapModal = openModal;
    window.__closeMapModal = closeModal;

    document.addEventListener('cardsLoaded', function () {
        if (window.__bindMapTriggers) window.__bindMapTriggers();
    });
});
