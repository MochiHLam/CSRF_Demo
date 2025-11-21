const { spawn } = require('child_process');
const path = require('path');

console.log('Đang khởi động cả 2 server...\n');

// Khởi động server ngân hàng (port 3000)
const bankServer = spawn('node', [path.join(__dirname, 'src', 'server.js')], {
  stdio: 'inherit',
  shell: true
});

// Khởi động server attacker (port 3001)
const attackerServer = spawn('node', [path.join(__dirname, 'src', 'attacker-server.js')], {
  stdio: 'inherit',
  shell: true
});

// Xử lý khi một trong 2 server tắt
bankServer.on('close', (code) => {
  console.log(`\n Bank server đã dừng (code: ${code})`);
  attackerServer.kill();
  process.exit(code);
});

attackerServer.on('close', (code) => {
  console.log(`\n Attacker server đã dừng (code: ${code})`);
  bankServer.kill();
  process.exit(code);
});

// Xử lý Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\n Đang dừng các server...');
  bankServer.kill();
  attackerServer.kill();
  process.exit(0);
});

