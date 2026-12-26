const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// Load the actual collector module, substituting only unavailable I/O dependencies.
// No browser launch, source request, credential lookup or warehouse access occurs.
const file = path.join(__dirname, '../scripts/pts/salesReport.js');
const box = { module: { exports: {} }, require: name => {
    if (name === 'dotenv') return { config() {} };
    if (name === 'playwright') return { chromium: { launch() { throw Error('No live browser permitted'); } } };
    if (name === '../../services/ptsUploadStudio') return { resolvePtsUploadStudio() { throw Error('No credentials permitted'); } };
    if (name === '../../services/ptsParser') return {};
    return require(name);
}};
vm.runInNewContext(fs.readFileSync(file, 'utf8'), box, { filename: file });
const { readSummary } = box.module.exports;
function page(rows, text = '3 Seats Sold 75% % Attendance 1.2 days Lead Time Avg') {
    return { locator(selector) {
        if (selector === 'body') return { innerText: async () => text };
        assert.equal(selector, 'table.SalesSummary tr');
        return { evaluateAll: async callback => callback(rows.map(row => ({
            querySelectorAll: name => { assert.equal(name, 'td'); return row.map(textContent => ({ textContent })); }
        }))) };
    }};
}
function rows({net, classes, products, tax, nat, alcohol, other, natProducts}) {
    return [['Gross Sales', '$'+net], ['Refunds (0%)', '$0.00'], ['Reschedules (0%)', '$0.00'],
        ['Discounts (0%)', '$0.00'], ['Net Sales', '$'+net], ['Classes ($'+classes+')'],
        ...(alcohol === undefined ? [] : [['Alcohol ($'+alcohol+')']]),
        ...(other === undefined ? [] : [['Other Products ($'+other+')']]),
        ...(products === undefined ? [] : [['Products ($'+products+')']]),
        ['Taxes', '$'+tax], ['NAT Sales', '$'+nat], ['Classes/Fees ($'+classes+')'],
        ...(natProducts === undefined ? [] : [['Products ($'+natProducts+')']])];
}
const gil = {net:'120.36',classes:'79.56',products:'40.80',tax:'2.36',nat:'118.00',natProducts:'40.00'};
const jef = {net:'212.33',classes:'192.00',products:'20.33',tax:'1.33',nat:'211.00',natProducts:'19.00'};
test('Gilbert Dec1 generic label preserves all source totals, selects net not NAT', async()=>{
    const s=await readSummary(page(rows(gil)));assert.equal(s.other_product_sales,40.80);assert.equal(s.alcohol_sales,0);
    assert.equal(s.net_sales,120.36);assert.equal(s.class_sales,79.56);assert.equal(s.taxes,2.36);assert.equal(s.nat_sales,118);
    assert.equal(s.seats_sold,3);assert.equal(s.attendance_percent,75);assert.equal(s.lead_time_average_days,1.2);
});
test('Jeffersonville Dec21 generic label includes verified food and soft drinks', async()=>{
    const s=await readSummary(page(rows(jef)));assert.equal(s.other_product_sales,20.33);assert.equal(s.alcohol_sales,0);
    assert.equal(s.net_sales,212.33);assert.equal(s.taxes,1.33);assert.equal(s.nat_sales,211);
});
test('mixed Alcohol/Other Products report is byte-shape compatible', async()=>{
    const s=await readSummary(page(rows({net:'100.00',classes:'60.00',alcohol:'25.00',other:'15.00',tax:'5.00',nat:'95.00',natProducts:'14.00'})));
    assert.equal(s.alcohol_sales,25);assert.equal(s.other_product_sales,15);assert.equal(Object.keys(s).length,13);
});
test('exclusive generic Products with explicit Alcohol must reconcile', async()=>{
    const s=await readSummary(page(rows({net:'100.00',classes:'60.00',alcohol:'25.00',products:'15.00',tax:'5.00',nat:'95.00'})));
    assert.equal(s.alcohol_sales,25);assert.equal(s.other_product_sales,15);
    await assert.rejects(readSummary(page(rows({net:'100.00',classes:'60.00',alcohol:'25.00',products:'40.00',tax:'5.00',nat:'95.00'}))),/reconcile/);
});
test('zero day and explicit zero Products remain true zero', async()=>{
    for(const products of [undefined,'0.00']){const s=await readSummary(page(rows({net:'0.00',classes:'0.00',products,tax:'0.00',nat:'0.00'}),'0 Seats Sold 0% % Attendance 0 days Lead Time Avg'));assert.equal(s.net_sales,0);assert.equal(s.other_product_sales,0);assert.equal(s.alcohol_sales,0);}
});
test('conflicting alias, duplicate, malformed or incomplete generic rows fail closed', async()=>{
    await assert.rejects(readSummary(page(rows({...gil,other:'40.80'}))),/ambiguous/);
    await assert.rejects(readSummary(page([...rows(gil),['Products ($40.80)']].filter(r=>r[0]!=='NAT Sales'))),/ambiguous/);
    const duplicate=rows(gil);duplicate.splice(6,0,['Products ($40.80)']);await assert.rejects(readSummary(page(duplicate)),/ambiguous/);
    await assert.rejects(readSummary(page(rows({...gil,products:'99.00'}))),/reconcile/);
    await assert.rejects(readSummary(page(rows(gil).map(r=>r[0]==='Products ($40.80)'?['Products (unknown)']:r))),/invalid/);
});
test('generic NAT-only row never changes net Other Products', async()=>{
    const s=await readSummary(page(rows({net:'79.56',classes:'79.56',tax:'0.00',nat:'79.56',natProducts:'40.00'})));assert.equal(s.other_product_sales,0);
});

test('zero generic Products cannot pass with missing or malformed net/class inputs', async()=>{
    const zero=rows({net:'0.00',classes:'0.00',products:'0.00',tax:'0.00',nat:'0.00'});
    for(const bad of [zero.filter(r=>r[0]!=='Net Sales'),zero.filter(r=>!r[0].startsWith('Classes (')),zero.map(r=>r[0]==='Net Sales'?['Net Sales','$unknown']:r)])await assert.rejects(readSummary(page(bad)),/valid net category/);
});
