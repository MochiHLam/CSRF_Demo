const express = require('express');
const path = require('path');

const app = express();
const PORT = 3001; // Server riêng của attacker

app.use(express.static(path.join(__dirname, '..', 'public')));

// Trang độc hại của attacker
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'attacker.html'));
});

app.get('/uu-dai-2025', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'attacker.html'));
});

app.listen(PORT, () => {
  console.log(`\n Attacker Server chạy tại http://localhost:${PORT}`);
  console.log(`   (Mô phỏng server độc hại của Bob)\n`);
});

