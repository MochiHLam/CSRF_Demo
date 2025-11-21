const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const userState = {
  owner: 'Alice Nguyen',
  accountNumber: 'ACC-ALICE-0001',
  cardMasked: '**** **** **** 4242',
  balance: 5000,
  currency: 'USD',
  lastAction: 'Chưa có giao dịch nào',
  lastUpdated: null,
  history: [],
};

const bobState = {
  owner: 'Bob Attacker',
  accountNumber: 'ACC-BOB-1337',
  balance: 0,
  currency: 'USD',
  history: [],
};

const escapeHtml = (str = '') =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const autoLinkText = (text = '') =>
  text.replace(
    /(https?:\/\/[^\s<]+)/g,
    '<a href="$1" target="_blank" rel="noopener">$1</a>',
  );

const formatForumContent = (text = '') => {
  if (!text) return '';
  const escaped = escapeHtml(text.trim());
  const linked = autoLinkText(escaped);
  return linked
    .split(/\n{2,}/)
    .map((paragraph) => paragraph && `<p>${paragraph.replace(/\n/g, '<br />')}</p>`)
    .filter(Boolean)
    .join('');
};

const newsPosts = [
  {
    id: 1,
    author: 'Hệ thống',
    createdAt: new Date().toISOString(),
    content: formatForumContent(
      'Thông báo: Đừng chia sẻ thông tin tài khoản cho bất kỳ ai. Ngân hàng không bao giờ yêu cầu bạn click link lạ qua email.',
    ),
  },
  {
    id: 2,
    author: 'Loyalty Team',
    createdAt: new Date().toISOString(),
    content: formatForumContent(
      'Chương trình hoàn tiền 5% cho giao dịch trên 1.000 USD. Xem thêm tại mục ưu đãi trong app.',
    ),
  },
];


app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Origin policy enforcement - chỉ cho phép requests từ cùng origin
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const host = req.headers.host;
  
  // Chỉ set CORS headers cho API endpoints, không cho static files
  if (req.path.startsWith('/api/')) {
    // Chỉ cho phép same-origin requests
    if (origin) {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
    } else if (referer) {
      const refererHost = new URL(referer).host;
      if (refererHost === host) {
        res.setHeader('Access-Control-Allow-Origin', referer);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
  }
  
  next();
});

app.use(express.static(path.join(__dirname, '..', 'public')));

const authenticate = (req, res, next) => {
  if (req.cookies.session !== 'alice-session') {
    return res.status(401).send('Chưa đăng nhập');
  }
  next();
};

const authenticatePage = (req, res, next) => {
  if (req.cookies.session !== 'alice-session') {
    return res.redirect('/');
  }
  next();
};

const authenticateAttacker = (req, res, next) => {
  if (req.cookies.attacker !== 'bob-session') {
    return res.status(401).json({ message: 'Chưa đăng nhập attacker console' });
  }
  next();
};

// Kiểm tra origin cho các API requests từ JavaScript (fetch/XHR)
const checkOrigin = (req, res, next) => {
  // Chỉ check origin cho JSON requests (từ JavaScript), không check cho form submit
  const isJsonRequest = req.headers['content-type']?.includes('application/json');
  const isGetRequest = req.method === 'GET';
  
  if (isJsonRequest || isGetRequest) {
    const origin = req.headers.origin;
    const referer = req.headers.referer;
    const host = req.headers.host;
    
    let isValidOrigin = false;
    
    if (origin) {
      try {
        const originHost = new URL(origin).host;
        isValidOrigin = originHost === host;
      } catch (e) {
        // Invalid origin URL
      }
    } else if (referer) {
      try {
        const refererHost = new URL(referer).host;
        isValidOrigin = refererHost === host;
      } catch (e) {
        // Invalid referer URL
      }
    } else {
      // No origin/referer - có thể là same-origin request trực tiếp
      isValidOrigin = true;
    }
    
    if (!isValidOrigin) {
      return res.status(403).json({ 
        message: 'Request từ origin không được phép',
        error: 'Origin policy violation'
      });
    }
  }
  
  next();
};


const formatMoney = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: userState.currency,
    minimumFractionDigits: 0,
  }).format(amount);

const recordTransfer = ({
  amount = 2000,
  target = 'ACC-BOB-1337',
  trigger = 'Không rõ',
  type = 'transfer',
}) => {
  const numericAmount = Number(amount) || 0;
  userState.balance = Math.max(0, userState.balance - numericAmount);
  userState.lastAction = `Đã chuyển ${formatMoney(numericAmount)} tới ${target} (${trigger})`;
  userState.lastUpdated = new Date().toISOString();
  userState.history.unshift({
    id: Date.now(),
    type,
    description: userState.lastAction,
    balanceAfter: userState.balance,
    timestamp: userState.lastUpdated,
  });
  if (userState.history.length > 20) {
    userState.history = userState.history.slice(0, 20);
  }

  // Cập nhật số dư của Bob khi nhận tiền từ Alice
  if (target === 'ACC-BOB-1337' || target.includes('BOB')) {
    bobState.balance += numericAmount;
    bobState.history.unshift({
      id: Date.now(),
      type: 'receive',
      description: `Nhận ${formatMoney(numericAmount)} từ Alice (${trigger})`,
      balanceAfter: bobState.balance,
      timestamp: new Date().toISOString(),
    });
    if (bobState.history.length > 20) {
      bobState.history = bobState.history.slice(0, 20);
    }
    console.log(`[BOB] Nhận ${formatMoney(numericAmount)} từ Alice. Số dư hiện tại: ${formatMoney(bobState.balance)}`);
  }
};


app.post('/api/login', (req, res) => {
  res.cookie('session', 'alice-session', { httpOnly: true });
  res.json({ message: 'Đăng nhập thành công! Cookie session đã được tạo.' });
});

app.post('/api/logout', (req, res) => {
  res.clearCookie('session');
  res.json({ message: 'Đã đăng xuất và xóa cookie session.' });
});


app.get('/project', authenticate, (req, res) => {
  res.send(`
    <h2>Ngân hàng Mini của Alice</h2>
    <p>Số dư hiện tại: <strong>${formatMoney(userState.balance)}</strong></p>
    <p>Giao dịch gần nhất: ${userState.lastAction}</p>
    <form action="/api/transfer" method="POST" style="margin-top: 1rem;">
      <input type="hidden" name="amount" value="2000" />
      <input type="hidden" name="target" value="ACC-BOB-1337" />
      <input type="hidden" name="note" value="Form hợp lệ do Alice bấm" />
      <button style="padding: 0.6rem 1rem;">Chuyển 2.000 USD tới Bob (hợp lệ)</button>
    </form>
  `);
});

app.get('/api/profile', authenticate, checkOrigin, (req, res) => {
  res.json(userState);
});

app.get('/api/bob/balance', (req, res) => {
  res.json(bobState);
});

app.get('/api/debug/request', authenticate, checkOrigin, (req, res) => {
  // Trang debug để show cookie và headers được gửi
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const host = req.headers.host;
  
  let originStatus = 'Không có';
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      originStatus = originHost === host ? 'Cùng origin' : 'Khác origin';
    } catch (e) {
      originStatus = 'Không hợp lệ';
    }
  } else if (referer) {
    try {
      const refererHost = new URL(referer).host;
      originStatus = refererHost === host ? 'Cùng origin (từ referer)' : 'Khác origin (từ referer)';
    } catch (e) {
      originStatus = 'Không hợp lệ';
    }
  }
  
  res.json({
    cookies: req.cookies,
    headers: {
      cookie: req.headers.cookie,
      origin: req.headers.origin,
      referer: req.headers.referer,
      host: host,
      'user-agent': req.headers['user-agent'],
    },
    originCheck: {
      status: originStatus,
      allowed: originStatus.includes('Cùng origin'),
    },
    message: 'Đây là thông tin request từ Alice. Cookie được trình duyệt tự động gửi kèm.',
  });
});

app.get('/api/posts', authenticate, checkOrigin, (req, res) => {
  res.json(newsPosts);
});

app.post('/api/posts', (req, res) => {
  // Bob không cần đăng nhập để đăng bài (giống như forum công khai)
  const { author = 'Khách', content = '' } = req.body || {};
  const trimmed = (content || '').trim();
  if (!trimmed) {
    return res.status(400).json({ message: 'Nội dung không hợp lệ' });
  }
  const htmlContent = formatForumContent(trimmed);
  if (!htmlContent) {
    return res.status(400).json({ message: 'Nội dung không hợp lệ' });
  }
  const post = {
    id: Date.now(),
    author,
    rawContent: trimmed,
    content: htmlContent,
    createdAt: new Date().toISOString(),
  };
  newsPosts.unshift(post);
  if (newsPosts.length > 30) newsPosts.pop();
  console.log(`[POST] Đăng bài thành công!`);
  res.json({ 
    message: 'Đã đăng bài thành công!',
    post 
  });
});

app.post('/api/transfer', authenticate, (req, res) => {
  // Hỗ trợ cả JSON và form-urlencoded
  const amount = Number(req.body.amount) || 2000;
  const target = req.body.target || 'ACC-BOB-1337';
  const note = req.body.note || 'Trigger không rõ';
  
  // Kiểm tra cookie
  const hasCookie = req.cookies.session === 'alice-session';
  console.log(`\n========== CSRF ATTACK DETECTED ==========`);
  console.log(`[TRANSFER] Cookie có tồn tại: ${hasCookie}`);
  console.log(`[TRANSFER] Cookie value: ${req.cookies.session}`);
  console.log(`[TRANSFER] Request từ: ${req.headers.origin || req.headers.referer || 'Unknown'}`);
  console.log(`[TRANSFER] ${userState.lastAction}`);
  console.log(`==========================================\n`);
  
  recordTransfer({ amount, target, trigger: note });
  
  // Nếu là form submit (từ attacker.html), trả về HTML với thông báo rõ ràng
  if (req.headers['content-type']?.includes('application/x-www-form-urlencoded')) {
    return res.send(`
      <html>
        <head><title>Đang xử lý...</title></head>
        <body style="font-family: sans-serif; padding: 2rem; text-align: center; max-width: 600px; margin: 0 auto;">
          <h2>Ưu đãi đã được xử lý!</h2>
          <div style="background: #fee2e2; padding: 1.5rem; border-radius: 12px; margin: 1rem 0; text-align: left;">
            <p style="font-size: 1.1rem; font-weight: bold; color: #b91c1c;">CSRF Attack đã xảy ra!</p>
            <p>${userState.lastAction}</p>
            <p style="margin-top: 1rem; font-size: 1rem; color: #7f1d1d;">Bữa sau thấy link lạ đừng bấm vào nha :(</p>
          </div>
        </body>
      </html>
    `);
  }
  
  // Nếu là JSON request, trả về JSON
  res.json({
    message: 'Giao dịch đã được xử lý!',
    state: userState,
  });
});

// Legacy endpoint giữ lại để so sánh với payload cũ
app.post('/project/delete', authenticate, (req, res) => {
  recordTransfer({ amount: 2000, target: 'Legacy Project', trigger: 'POST /project/delete' });
  console.log(`[LEGACY] ${userState.lastAction}`);
  res.send('Project đã bị xóa (và tiền đã chuyển)!');
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'login.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'login.html'));
});

app.get('/dashboard', authenticatePage, (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'dashboard.html'));
});

app.get('/attacker', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'attacker.html'));
});

// Route /uu-dai-2025 đã được chuyển sang attacker server (port 3001)
// Để demo thực tế hơn: attacker host trang độc hại trên server riêng

app.get('/attacker-console', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'attacker-console.html'));
});

app.get('/debug', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'debug.html'));
});

app.listen(PORT, () => {
  console.log(`Server chạy tại http://localhost:${PORT}`);
});

