const express = require('express');
const fs = require('fs');
const app = express();

app.use(express.json());
app.use(express.static("public"));

const FILE = 'records.txt';

function load() {
    if (!fs.existsSync(FILE)) return [];
    return fs.readFileSync(FILE, 'utf-8').trim().split('\n')
        .filter(Boolean).map(l => {
            const [desc, amount] = l.split(',');
            return { desc, amount: parseFloat(amount) };
        });
}

function save(records) {
    const text = records.map(r => `${r.desc},${r.amount}`).join('\n');
    fs.writeFileSync(FILE, text);
}

app.get('/records', (req, res) => res.json(load()));
app.post('/records', (req, res) => {
    const records = load();
    records.push({ desc: req.body.desc, amount: parseFloat(req.body.amount) });
    save(records);
    res.json({ ok: true });
});
app.delete('/records/:index', (req, res) => {
    const records = load();
    const idx = parseInt(req.params.index);
    if (idx >= 0 && idx < records.length) {
        records.splice(idx, 1);
        save(records);
        res.json({ ok: true });
    } else {
        res.status(404).json({ error: "not found" });
    }
});
app.get('/balance', (req, res) => {
    const records = load();
    const total = records.reduce((s, r) => s + r.amount, 0);
    res.json({ balance: total });
});

app.listen(3000, () => console.log('记账本: http://localhost:3000'));