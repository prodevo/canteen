const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const code = fs.readFileSync('js/order.js', 'utf8');
const nodes = new Map();
function createElement(id) {
    return {
        id,
        value: id === 'quantity' ? '1' : '',
        textContent: '',
        hidden: false,
        options: id === 'studentClass' ? [{ value: '' }, { value: '10-А' }, { value: '11-А' }] : [],
        attributes: {},
        listeners: {},
        addEventListener(name, callback) {
            (this.listeners[name] ??= []).push(callback);
        },
        setAttribute(name, value) {
            this.attributes[name] = value;
        },
        scrollIntoView() {}
    };
}
const document = {
    getElementById(id) {
        if (!nodes.has(id))
            nodes.set(id, createElement(id));
        return nodes.get(id);
    }
};
const window = {};
vm.runInNewContext(code, { document, window });

const tests = [
    ['accepts quantity boundaries', window.CanteenOrder.isValidQuantity('1') && window.CanteenOrder.isValidQuantity('5')],
    ['rejects invalid quantities', ['', '0', '6', '1.5', 'abc', '0x1'].every(value => !window.CanteenOrder.isValidQuantity(value))],
    ['blocks an incomplete order', (() => {
        submitOrder();
        return nodes.get('orderSummary').hidden &&
            nodes.get('nameError').textContent !== '' &&
            nodes.get('classError').textContent !== '' &&
            nodes.get('dishError').textContent !== '' &&
            nodes.get('studentName').attributes['aria-invalid'] === 'true';
    })()],
    ['requires two characters after trimming the name', (() => {
        nodes.get('studentName').value = ' А ';
        nodes.get('studentClass').value = '11-А';
        window.CanteenOrder.selectDish({ id: 'dish-05', name: 'Омлет', price: 44 });
        submitOrder();
        return nodes.get('studentName').value === 'А' &&
            nodes.get('nameError').textContent === 'Ім’я має містити щонайменше 2 символи.' &&
            nodes.get('orderSummary').hidden;
    })()],
    ['blocks an invalid class and quantity on submit', (() => {
        nodes.get('studentName').value = 'Ан';
        nodes.get('studentClass').value = 'not-a-class';
        nodes.get('quantity').value = '6';
        submitOrder();
        return nodes.get('classError').textContent === 'Оберіть клас зі списку.' &&
            nodes.get('quantityError').textContent === 'Вкажіть цілу кількість від 1 до 5.' &&
            nodes.get('orderSummary').hidden;
    })()],
    ['shows the total and local confirmation', (() => {
        nodes.get('studentName').value = '  Анна  ';
        nodes.get('studentClass').value = '11-А';
        nodes.get('quantity').value = '3';
        window.CanteenOrder.selectDish({ id: 'dish-05', name: 'Омлет', price: 44 });
        submitOrder();
        return nodes.get('studentName').value === 'Анна' &&
            nodes.get('orderPrice').textContent === 'Вартість: 44 грн × 3 = 132 грн' &&
            nodes.get('orderSummary').textContent === 'Дані перевірено. Навчальне замовлення сформовано. Замовлення не надіслано' &&
            nodes.get('orderSummary').hidden === false;
    })()],
    ['clears confirmation after editing', (() => {
        nodes.get('orderForm').listeners.input[0]();
        return nodes.get('orderSummary').hidden &&
            nodes.get('orderPrice').textContent === 'Ціна за порцію: 44 грн';
    })()]
];

function submitOrder() {
    let prevented = false;
    nodes.get('orderForm').listeners.submit[0]({
        preventDefault() {
            prevented = true;
        }
    });
    assert.equal(prevented, true);
}

for (const [name, passed] of tests) {
    console.log(passed ? 'PASS' : 'FAIL', name);
    assert.ok(passed, name);
}
console.log(`${tests.length}/${tests.length} order checks passed`);
