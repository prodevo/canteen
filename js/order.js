'use strict';
const orderForm = document.getElementById('orderForm');
const selectedDishInput = document.getElementById('selectedDish');
const orderPrice = document.getElementById('orderPrice');
const orderSummary = document.getElementById('orderSummary');
const quantityInput = document.getElementById('quantity');
let selectedDish = null;

function isValidQuantity(value) {
    if (value === '') {
        return false;
    }
    else if (!Number.isInteger(Number(value))) {
        return false;
    }
    else if (Number(value) < 1 || Number(value) > 5) {
        return false;
    }
    else {
        return true;
    }
}

function selectDish(dish) {
    selectedDish = dish;
    selectedDishInput.value = dish.name;
    orderPrice.textContent = `Ціна за порцію: ${dish.price} грн`;
    resetConfirmation();
    document.getElementById('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(({ studentName: 'nameError', studentClass: 'classError', selectedDish: 'dishError', quantity: 'quantityError' })[fieldId]);
    input.setAttribute('aria-invalid', String(Boolean(message)));
    error.textContent = message;
}

function validateOrder() {
    let isValid = true;
    const studentName = document.getElementById('studentName');
    const studentClass = document.getElementById('studentClass');
    const name = studentName.value.trim();
    studentName.value = name;

    if (name.length >= 2) {
        setFieldError('studentName', '');
    }
    else {
        setFieldError('studentName', "Ім’я має містити щонайменше 2 символи.");
        isValid = false;
    }

    const hasValidClass = Array.from(studentClass.options).some(option => option.value !== '' && option.value === studentClass.value);
    if (hasValidClass) {
        setFieldError('studentClass', '');
    }
    else {
        setFieldError('studentClass', 'Оберіть клас зі списку.');
        isValid = false;
    }

    const hasValidDish = selectedDish &&
        selectedDishInput.value === selectedDish.name &&
        typeof selectedDish.name === 'string' &&
        selectedDish.name.trim() !== '' &&
        Number.isFinite(selectedDish.price) &&
        selectedDish.price >= 0;
    if (hasValidDish) {
        setFieldError('selectedDish', '');
    }
    else {
        setFieldError('selectedDish', 'Оберіть страву в меню.');
        isValid = false;
    }

    if (isValidQuantity(quantityInput.value)) {
        setFieldError('quantity', '');
    }
    else {
        setFieldError('quantity', 'Вкажіть цілу кількість від 1 до 5.');
        isValid = false;
    }

    return isValid;
}

function calculateTotal() {
    return selectedDish.price * Number(quantityInput.value);
}

function resetConfirmation() {
    orderSummary.hidden = true;
    if (selectedDish) {
        orderPrice.textContent = `Ціна за порцію: ${selectedDish.price} грн`;
    }
}

orderForm.addEventListener('input', resetConfirmation);
orderForm.addEventListener('change', resetConfirmation);
orderForm.addEventListener('submit', event => {
    event.preventDefault();
    orderSummary.hidden = true;
    if (!validateOrder())
        return;
    const total = calculateTotal();
    orderPrice.textContent = `Вартість: ${selectedDish.price} грн × ${quantityInput.value} = ${total} грн`;
    orderSummary.textContent = 'Дані перевірено. Навчальне замовлення сформовано. Замовлення не надіслано';
    orderSummary.hidden = false;
});

window.CanteenOrder = { selectDish, isValidQuantity };
