/* ==========================================================
   search.js — Search for donation centers and donation needs
   ==========================================================
   - Works on donation-center.html (#centerSearch)
   - Works on donation-needs.html (#needsSearch)
   - Shows empty-state message when no results
   - Filters by name, city, region, accepted items, needs
   ========================================================== */

(function () {
    'use strict';

    function normalize(str) {
        return (str || '').toLowerCase().replace(/\s+/g, ' ').trim();
    }

    function showEmptyState(container, show, message) {
        var existing = container.querySelector('.empty-state');
        if (show) {
            if (!existing) {
                var div = document.createElement('div');
                div.className = 'empty-state';
                div.setAttribute('role', 'status');
                div.textContent = message || 'No results found. Try a different search.';
                container.appendChild(div);
            }
        } else if (existing) {
            existing.remove();
        }
    }

    /* ---------- DONATION CENTERS ---------- */
    function initCenterSearch() {
        var input = document.getElementById('centerSearch');
        var grid = document.querySelector('.centers-grid');
        if (!input || !grid) return;

        var cards = Array.prototype.slice.call(grid.querySelectorAll('.center-card'));

        function apply() {
            var q = normalize(input.value);
            var visible = 0;

            cards.forEach(function (card) {
                var text = normalize(card.textContent);
                var match = q === '' || text.indexOf(q) !== -1;
                card.style.display = match ? '' : 'none';
                if (match) visible++;
            });

            showEmptyState(grid, visible === 0, 'No donation centers match your search.');
        }

        input.addEventListener('input', apply);
        apply();
    }

    /* ---------- DONATION NEEDS ---------- */
    function initNeedsSearch() {
        var input = document.getElementById('needsSearch');
        var list = document.querySelector('.needs-list');
        if (!input || !list) return;

        var cards = Array.prototype.slice.call(list.querySelectorAll('.need-card'));

        function apply() {
            var q = normalize(input.value);
            var visible = 0;

            cards.forEach(function (card) {
                var text = normalize(card.textContent);
                var match = q === '' || text.indexOf(q) !== -1;
                card.style.display = match ? '' : 'none';
                if (match) visible++;
            });

            showEmptyState(list, visible === 0, 'No affected areas match your search.');
        }

        input.addEventListener('input', apply);
        apply();
    }

    document.addEventListener('DOMContentLoaded', function () {
        initCenterSearch();
        initNeedsSearch();
    });
})();
