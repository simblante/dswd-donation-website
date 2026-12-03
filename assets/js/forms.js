/* ==========================================================
   forms.js — Donate + Contact form validation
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
                setError(fullName, 'Please enter your full name.');
                ok = false;
            }
            if (!email || !isValidEmail(email.value.trim())) {
                setError(email, 'Please enter a valid email address.');
                ok = false;
            }
            if (!contact || !isValidPhone(contact.value.trim())) {
                setError(contact, 'Use a valid PH number (e.g. 09171234567).');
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
            if (submitting) return; 

            // 1. VALIDATION
            if (!validate()) {
                var firstInvalid = form.querySelector('.form-field.invalid input, .form-field.invalid select');
                if (firstInvalid) firstInvalid.focus();
                return;
            }

            submitting = true;
            if (submitBtn) submitBtn.disabled = true;
            if (submitLabel) submitLabel.textContent = 'Submitting…';

            // 2. RECEIPT LOGIC
            setTimeout(function () {
                if (summary) {
                    var fullNameVal = fullName.value.trim();
                    var emailVal = email.value.trim();
                    var contactVal = contact.value.trim();
                    var typeVal = type.value;
                    var centerVal = center.value;
                    var messageVal = message.value.trim() || 'No message provided';

                    summary.innerHTML = `
                        <div class="summary-header">
                            <span class="summary-title">DONATION RECEIPT</span>
                            <span class="summary-date">${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                        </div>
                        <div class="summary-content">
                            <div class="summary-row">
                                <span class="summary-label">Full Name</span>
                                <span class="summary-value">${fullNameVal}</span>
                            </div>
                            <div class="summary-row">
                                <span class="summary-label">Email Address</span>
                                <span class="summary-value">${emailVal}</span>
                            </div>
                            <div class="summary-row">
                                <span class="summary-label">Contact Number</span>
                                <span class="summary-value">${contactVal}</span>
                            </div>
                            <div class="summary-divider"></div>
                            <div class="summary-row">
                                <span class="summary-label">Donation Type</span>
                                <span class="summary-value highlight">${typeVal}</span>
                            </div>
                            <div class="summary-row">
                                <span class="summary-label">Preferred Center</span>
                                <span class="summary-value">${centerVal}</span>
                            </div>
                            <div class="summary-row">
                                <span class="summary-label">Message</span>
                                <span class="summary-value text-italic">${messageVal}</span>
                            </div>
                        </div>
                    `;
                }

                // 3. SHOW SUCCESS VIEW
                if (formView) formView.style.display = 'none';
                if (successView) successView.style.display = 'block';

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
                var msgCount = document.getElementById('msgCount');
                if (msgCount) msgCount.textContent = '0';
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
                var msgCount = document.getElementById('msgCount');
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
