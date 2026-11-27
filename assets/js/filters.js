/* ==========================================================
   filters.js — Region filter (centers) + priority tabs (needs)
   ==========================================================
   - Region dropdown on donation-center.html (#regionFilter)
   - Priority tabs on donation-needs.html (.filter-tab[data-priority])
   - Combines with search.js by reading current search input value
   ========================================================== */

(function () {
    'use strict';

    function applyCombinedFilter(cards, opts) {
        var q = (opts.searchInput && opts.searchInput.value || '').toLowerCase().trim();
        var region = opts.region || 'all';
        var priority = opts.priority || 'all';
        var visible = 0;

        cards.forEach(function (card) {
            var text = card.textContent.toLowerCase();
            var cardRegion = (card.getAttribute('data-region') || '').trim();
            var cardPriority = (card.getAttribute('data-priority') || '').trim();

            var okSearch = q === '' || text.indexOf(q) !== -1;
            var okRegion = region === 'all' || cardRegion === region;
            var okPriority = priority === 'all' || cardPriority === priority;

            var show = okSearch && okRegion && okPriority;
            card.style.display = show ? '' : 'none';
            if (show) visible++;
        });

        return visible;
    }

    function showEmpty(container, show, msg) {
        var existing = container.querySelector('.empty-state');
        if (show) {
            if (!existing) {
                var div = document.createElement('div');
                div.className = 'empty-state';
                div.setAttribute('role', 'status');
                div.textContent = msg;
                container.appendChild(div);
            }
        } else if (existing) {
            existing.remove();
        }
    }

    /* ---------- REGION FILTER (CENTERS) ---------- */
    function initRegionFilter() {
        var select = document.getElementById('regionFilter');
        var grid = document.querySelector('.centers-grid');
        var searchInput = document.getElementById('centerSearch');
        if (!select || !grid) return;

        var cards = Array.prototype.slice.call(grid.querySelectorAll('.center-card'));

        function apply() {
            var visible = applyCombinedFilter(cards, {
                searchInput: searchInput,
                region: select.value
            });
            showEmpty(grid, visible === 0, 'No donation centers match your filters.');
        }

        select.addEventListener('change', apply);
        if (searchInput) searchInput.addEventListener('input', apply);
        apply();
    }

    /* ---------- PRIORITY TABS (NEEDS) ---------- */
    function initPriorityTabs() {
        var tabs = document.querySelectorAll('.filter-tab[data-priority]');
        var list = document.querySelector('.needs-list');
        var searchInput = document.getElementById('needsSearch');
        if (!tabs.length || !list) return;

        var cards = Array.prototype.slice.call(list.querySelectorAll('.need-card'));
        var currentPriority = 'all';

        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                tabs.forEach(function (t) { t.classList.remove('active'); });
                tab.classList.add('active');
                currentPriority = tab.getAttribute('data-priority') || 'all';
                apply();
            });
        });

        function apply() {
            var visible = applyCombinedFilter(cards, {
                searchInput: searchInput,
                priority: currentPriority
            });
            showEmpty(list, visible === 0, 'No affected areas match your filters.');
        }

        if (searchInput) searchInput.addEventListener('input', apply);
        apply();
    }

    document.addEventListener('DOMContentLoaded', function () {
        initRegionFilter();
        initPriorityTabs();
    });
})();