/**
 * Kiểm tra tính hợp lệ của các biểu mẫu đăng ký, đăng nhập và đặt hàng (validator.js)
 */

document.addEventListener('DOMContentLoaded', function () {
    const forms = document.querySelectorAll('form[data-validate="true"]');

    forms.forEach(function (form) {
        form.addEventListener('submit', function (e) {
            const phoneInput = form.querySelector('input[name="phone"], input[name="customer_phone"]');
            if (phoneInput && phoneInput.value.trim() !== '') {
                const phoneRegex = /^(0|\+84)[0-9]{8,10}$/;
                if (!phoneRegex.test(phoneInput.value.trim())) {
                    e.preventDefault();
                    alert('Số điện thoại không hợp lệ. Vui lòng nhập đúng số điện thoại 10 chữ số (ví dụ: 0901234567).');
                    phoneInput.focus();
                    return false;
                }
            }

            const passwordInput = form.querySelector('input[name="password"]');
            const confirmInput = form.querySelector('input[name="confirm_password"]');
            if (passwordInput && confirmInput) {
                if (passwordInput.value.length < 6) {
                    e.preventDefault();
                    alert('Mật khẩu phải có độ dài tối thiểu từ 6 ký tự trở lên.');
                    passwordInput.focus();
                    return false;
                }
                if (passwordInput.value !== confirmInput.value) {
                    e.preventDefault();
                    alert('Mật khẩu nhập lại không khớp. Vui lòng kiểm tra lại.');
                    confirmInput.focus();
                    return false;
                }
            }
        });
    });
});
