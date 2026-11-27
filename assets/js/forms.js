/* ==========================================================
   forms.js — Donate + Contact form validation
   ==========================================================
   IMPORTANT (academic prototype):
   - No backend. No real transmission. No payment gateway.
   - This is front-end validation only.
   - Success message is clearly a demonstration.
   ========================================================== */

(function () {
    'use strict';

    /* ---------- HELPERS ---------- */
    function setError(field, message) {
        if (!field) return;
        var wrap = field.closest('.form-field');
        if (!wrap) return;
        wrap.classList.add('invalid');
        var err = wrap.querySelector('.form-error span');
        if (err) err.textContent = message;
    }

    function clearError(field) {
        if (!field) return;
        var wrap = field.closest('.form-field');
        if (!wrap) return;
        wrap.classList.remove('invalid');
        var err = wrap.querySelector('.form-error span');
        if (err) err.textContent = '';
    }

    function isValidEmail(v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    }

    function isValidPhone(v) {
        // PH-style: 09XXXXXXXXX or +639XXXXXXXXX
        var digits = v.replace(/[\s\-()]/g, '');
        return /^(09\d{9}|\+639\d{9})$/.test(digits);
    }

    function bindLiveClear(input) {
        if (!input) return;
        input.addEventListener('input', function () { clearError(input); });
        input.addEventListener('change', function () { clearError(input); });
    }

    /* ---------- CHARACTER COUNTER ---------- */
    function initCharCounter(textareaId, counterId, maxLen) {
        var ta = document.getElementById(textareaId);
        var counter = document.getElementById(counterId);
        if (!ta || !counter) return;
        var meta = counter.parentElement;
        function update() {
            var len = ta.value.length;
            counter.textContent = len;
            if (meta) meta.classList.toggle('limit', len >= maxLen);
        }
        ta.addEventListener('input', update);
        update();
    }

    /* ---------- DONATE FORM ---------- */
    function initDonationForm() {
        var form = document.getElementById('donationForm');
        if (!form) return;

        var fullName = document.getElementById('fullName');
        var email = document.getElementById('email');
        var contact = document.getElementById('contact');
        var type = document.getElementById('donationType');
        var center = document.getElementById('center');
        var message = document.getElementById('message');
        var submitBtn = document.getElementById('submitBtn');
        var submitLabel = document.getElementById('submitLabel');
        var formView = document.getElementById('formView');
        var successView = document.getElementById('successView');
        var summary = document.getElementById('summary');
        var againBtn = document.getElementById('againBtn');
        var submitting = false;

        [fullName, email, contact, type, center, message].forEach(bindLiveClear);
        initCharCounter('message', 'msgCount', 300);

        function validate() {
            var ok = true;

            if (!fullName || fullName.value.trim().length < 2) {
                setError(fullName, 'Please enter your full name (at least 2 characters).');
                ok = false;
            }
            if (!email || !isValidEmail(email.value.trim())) {
                setError(email, 'Please enter a valid email address.');
                ok = false;
            }
            if (!contact || !isValidPhone(contact.value.trim())) {
                setError(contact, 'Use a valid PH number (e.g. 09171234567 or +639171234567).');
                ok = false;
            }
            if (!type || !type.value) {
                setError(type, 'Please select a donation type.');
                ok = false;
            }
            if (!center || !center.value) {
                setError(center, 'Please select a preferred donation center.');
                ok = false;
            }
            return ok;
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (submitting) return; // prevent double submit

            if (!validate()) {
                var firstInvalid = form.querySelector('.form-field.invalid input, .form-field.invalid select');
                if (firstInvalid) firstInvalid.focus();
                return;
            }

            submitting = true;
            if (submitBtn) submitBtn.disabled = true;
            if (submitLabel) submitLabel.textContent = 'Submitting…';

            // Simulate short processing time (front-end only)
            setTimeout(function () {
                if (summary) {
                    summary.textContent = '';
                    var rows = [
                        ['Name', fullName.value.trim()],
                        ['Email', email.value.trim()],
                        ['Contact', contact.value.trim()],
                        ['Donation Type', type.value],
                        ['Preferred Center', center.value],
                        ['Message', (message.value || '—').trim()]
                    ];
                    var dl = document.createElement('dl');
                    rows.forEach(function (r) {
                        var dt = document.createElement('dt');
                        dt.textContent = r[0];
                        var dd = document.createElement('dd');
                        dd.textContent = r[1];
                        dl.appendChild(dt);
                        dl.appendChild(dd);
                    });
                    summary.appendChild(dl);
                }

                if (formView) formView.style.display = 'none';
                if (successView) successView.style.display = 'block';

                // Reset state for next submission
                submitting = false;
                if (submitBtn) submitBtn.disabled = false;
                if (submitLabel) submitLabel.textContent = 'Submit Donation Information';
            }, 400);
        });

        if (againBtn) {
            againBtn.addEventListener('click', function () {
                form.reset();
                form.querySelectorAll('.form-field').forEach(function (f) {
                    f.classList.remove('invalid');
                });
                if (summary) summary.textContent = '';
                if (successView) successView.style.display = 'none';
                if (formView) formView.style.display = 'block';
            });
        }
    }

    /* ---------- CONTACT FORM ---------- */
    function initContactForm() {
        var form = document.getElementById('contactForm');
        if (!form) return;

        var name = document.getElementById('name');
        var email = document.getElementById('email');
        var message = document.getElementById('message');
        var submitBtn = document.getElementById('submitBtn');
        var submitLabel = document.getElementById('submitLabel');
        var formNote = document.getElementById('formNote');
        var submitting = false;

        [name, email, message].forEach(bindLiveClear);
        initCharCounter('message', 'msgCount', 500);

        function validate() {
            var ok = true;
            if (!name || name.value.trim().length < 2) {
                setError(name, 'Please enter your name.');
                ok = false;
            }
            if (!email || !isValidEmail(email.value.trim())) {
                setError(email, 'Please enter a valid email address.');
                ok = false;
            }
            if (!message || message.value.trim().length < 10) {
                setError(message, 'Please write at least 10 characters.');
                ok = false;
            }
            return ok;
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (submitting) return;

            if (!validate()) {
                var firstInvalid = form.querySelector('.form-field.invalid input, .form-field.invalid textarea');
                if (firstInvalid) firstInvalid.focus();
                return;
            }

            submitting = true;
            if (submitBtn) submitBtn.disabled = true;
            if (submitLabel) submitLabel.textContent = 'Sending…';

            setTimeout(function () {
                if (formNote) {
                    formNote.textContent = 'Thank you! This is a front-end demonstration — your message was not sent to a real DSWD office.';
                    formNote.style.display = 'block';
                }
                form.reset();
                if (msgCount) msgCount.textContent = '0';
                submitting = false;
                if (submitBtn) submitBtn.disabled = false;
                if (submitLabel) submitLabel.textContent = 'Send Message';
            }, 400);
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initDonationForm();
        initContactForm();
    });
})();