/* GreenBiome — main.js: giỏ hàng, chatbot BiomeBuddy, toast, reveal */
(function () {
  'use strict';

  var fmtVND = function (n) { return n.toLocaleString('vi-VN') + '₫'; };

  /* ================= GIỎ HÀNG ================= */
  var CART_KEY = 'gb_cart';

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveCart(items) { localStorage.setItem(CART_KEY, JSON.stringify(items)); }

  function cartCount() {
    return loadCart().reduce(function (s, i) { return s + i.qty; }, 0);
  }

  function injectCartUI() {
    var el = document.createElement('div');
    el.innerHTML =
      '<div class="drawer-mask" id="cartMask"></div>' +
      '<aside class="drawer" id="cartDrawer" aria-label="Giỏ hàng">' +
      '  <header><h3>Giỏ hàng</h3><button class="btn sm" id="cartClose">Đóng ✕</button></header>' +
      '  <div class="items" id="cartItems"></div>' +
      '  <div class="foot">' +
      '    <div class="total-row"><span>Tạm tính</span><span id="cartTotal">0₫</span></div>' +
      '    <button class="btn neon" id="cartCheckout" style="width:100%;justify-content:center">Đặt hàng →</button>' +
      '  </div>' +
      '</aside>' +
      '<div class="toast" id="gbToast"></div>';
    while (el.firstChild) document.body.appendChild(el.firstChild);

    document.getElementById('cartMask').addEventListener('click', closeCart);
    document.getElementById('cartClose').addEventListener('click', closeCart);
    document.getElementById('cartCheckout').addEventListener('click', function () {
      if (!loadCart().length) { toast('Giỏ hàng đang trống — thêm Biome-V trước nhé!'); return; }
      saveCart([]);
      renderCart();
      closeCart();
      toast('🎉 Đặt hàng thành công! GreenBiome sẽ liên hệ xác nhận (demo).');
    });
  }

  function openCart() { renderCart(); document.body.classList.add('cart-open'); }
  function closeCart() { document.body.classList.remove('cart-open'); }

  function renderCart() {
    var box = document.getElementById('cartItems');
    var totalEl = document.getElementById('cartTotal');
    if (!box) return;
    var items = loadCart();
    if (!items.length) {
      box.innerHTML = '<div class="empty-note">Chưa có sản phẩm nào.<br>Ghé trang <a href="products.html" style="text-decoration:underline">Sản phẩm</a> để chọn Biome-V nhé!</div>';
      totalEl.textContent = '0₫';
    } else {
      box.innerHTML = items.map(function (i, idx) {
        return '<div class="cart-item">' +
          '<img src="assets/img/carton.jpg" alt="">' +
          '<div><div class="nm">' + i.name + '</div>' +
          '<div class="qty">' +
          '<button data-act="dec" data-i="' + idx + '">−</button>' +
          '<span>' + i.qty + '</span>' +
          '<button data-act="inc" data-i="' + idx + '">+</button>' +
          '</div></div>' +
          '<div class="pr">' + fmtVND(i.price * i.qty) + '</div>' +
          '</div>';
      }).join('');
      totalEl.textContent = fmtVND(items.reduce(function (s, i) { return s + i.price * i.qty; }, 0));
      box.querySelectorAll('button[data-act]').forEach(function (b) {
        b.addEventListener('click', function () {
          var items = loadCart();
          var i = +b.dataset.i;
          if (b.dataset.act === 'inc') items[i].qty++;
          else { items[i].qty--; if (items[i].qty <= 0) items.splice(i, 1); }
          saveCart(items);
          renderCart();
          updateBadge();
        });
      });
    }
    updateBadge();
  }

  function updateBadge() {
    var badge = document.getElementById('cartBadge');
    if (badge) badge.textContent = cartCount();
  }

  window.GB = {
    addToCart: function (id, name, price, openAfter) {
      var items = loadCart();
      var found = items.find(function (i) { return i.id === id; });
      if (found) found.qty++;
      else items.push({ id: id, name: name, price: price, qty: 1 });
      saveCart(items);
      updateBadge();
      if (openAfter) openCart();
      else toast('✔ Đã thêm “' + name + '” vào giỏ');
    },
    openCart: openCart,
    toast: toast
  };

  /* ================= TOAST ================= */
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById('gbToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ================= CHATBOT BIOMEBUDDY ================= */
  var BOT_RULES = [
    {
      k: ['xin chào', 'chào', 'hello', 'hi ', 'alo'],
      a: 'Chào bạn! 👋 Mình là BiomeBuddy — trợ lý dinh dưỡng của GreenBiome.\nBạn muốn hỏi về sản phẩm Biome-V, công nghệ BioFusion™, giá, giao hàng hay chương trình thành viên?'
    },
    {
      k: ['biofusion', 'công nghệ', 'lên men', 'fermentation'],
      a: '🔬 BioFusion™ Dual Fermentation là công nghệ độc quyền của GreenBiome, gồm 2 giai đoạn trong cùng một quy trình:\n\n1️⃣ Lên men nguyên liệu thực vật — cải thiện hương vị, tăng hấp thu dưỡng chất, tạo môi trường cho lợi khuẩn.\n2️⃣ Nuôi cấy chủng probiotic trong môi trường đã tối ưu — lợi khuẩn giữ hoạt tính, chất lượng ổn định.\n\nNhờ vậy Biome-V vừa có lợi khuẩn, vừa giữ dinh dưỡng thực vật! 🌱'
    },
    {
      k: ['probiotic', 'lợi khuẩn', 'tiêu hóa', 'đường ruột', 'tieu hoa'],
      a: '🦠 Probiotic là các lợi khuẩn hỗ trợ cân bằng hệ vi sinh đường ruột, giúp tiêu hóa khỏe và tăng đề kháng.\nMỗi chai Biome-V 130ml chứa từ 10–20 tỷ CFU lợi khuẩn còn hoạt tính, trên nền thực vật 100% — không sữa động vật, không lactose.'
    },
    {
      k: ['lactose', 'sữa', 'thuần chay', 'vegan', 'chay', 'plant'],
      a: '🌱 Toàn bộ sản phẩm Biome-V đều 100% từ thực vật (hạnh nhân, yến mạch, hạt điều, đậu nành).\nHoàn toàn KHÔNG chứa sữa động vật và KHÔNG lactose — phù hợp cho người không dung nạp lactose và người ăn thuần chay.'
    },
    {
      k: ['giá', 'gia bao nhieu', 'bao nhiêu tiền', 'price', 'mua'],
      a: '💰 Bảng giá Biome-V (chai 130ml):\n• 001 Hạnh nhân — 35.000₫\n• 002 Yến mạch — 35.000₫\n• 003 Hạt điều — 39.000₫\n• 004 Đậu nành — 32.000₫\n\nBạn có thể bấm "Thêm vào giỏ" ở trang Sản phẩm, hoặc quay Vòng quay may mắn để nhận mã giảm giá nhé! 🎡'
    },
    {
      k: ['giao hàng', 'ship', 'vận chuyển', 'delivery', 'định kỳ', 'subscription'],
      a: '🚚 GreenBiome giao hàng tại Hà Nội, TP.HCM và Đà Nẵng qua siêu thị, cửa hàng tiện lợi và các sàn TMĐT.\nBạn cũng có thể đăng ký GIAO HÀNG ĐỊNH KỲ (subscription) — Biome-V tươi mới đến tận nhà mỗi tuần, không lo đứt "chu kỳ lợi khuẩn". ❄️ Hàng đi chuỗi lạnh 100%.'
    },
    {
      k: ['thành viên', 'tích điểm', 'membership', 'ưu đãi', 'khuyến mãi', 'voucher', 'giảm giá'],
      a: '⭐ Chương trình thành viên GreenBiome:\n• Tích điểm Biome-Credits cho mỗi đơn hàng\n• Đổi điểm lấy sản phẩm & quà giới hạn\n• Ưu tiên thử sản phẩm mới\n\nVà đừng quên Vòng quay may mắn 🎡 — mỗi ngày 3 lượt quay miễn phí, trúng voucher tới 50k!'
    },
    {
      k: ['vòng quay', 'may mắn', 'quay', 'trúng thưởng', 'wheel'],
      a: '🎡 Vòng quay may mắn nằm ở trang "Vòng quay" trên menu!\nMỗi ngày bạn có 3 lượt quay miễn phí — giải thưởng gồm voucher giảm giá, freeship, thậm chí 1 chai Biome-V miễn phí. Chúc bạn may mắn! 🍀'
    },
    {
      k: ['công ty', 'greenbiome', 'startup', 'về ', 'giới thiệu', 'ai', 'thành lập'],
      a: '🏢 GreenBiome là startup FoodTech có trụ sở tại Hà Nội, phát triển đồ uống probiotic trên nền thực vật bằng công nghệ độc quyền BioFusion™ Dual Fermentation.\n\nSứ mệnh: mang đến giải pháp dinh dưỡng sáng tạo, tốt cho hệ tiêu hóa và thân thiện với môi trường. Công ty vận hành theo mô hình Lean Startup, hợp tác sản xuất OEM đạt chuẩn quốc tế.'
    },
    {
      k: ['sản phẩm', 'biome-v', 'biome v', 'san pham', 'menu', 'loại'],
      a: '🥤 Biome-V hiện có 4 phiên bản (chai 130ml):\n• 001 Hạnh nhân — 12,5 tỷ CFU, vị mượt, hấp thu tốt\n• 002 Yến mạch — 10 tỷ CFU, giàu chất xơ cho niêm mạc ruột\n• 003 Hạt điều — 15,2 tỷ CFU + magie, hỗ trợ tập trung\n• 004 Đậu nành — 20 tỷ CFU, đạm cao cho người tập luyện\n\nXem chi tiết và đặt mua tại trang Sản phẩm nhé!'
    },
    {
      k: ['liên hệ', 'contact', 'địa chỉ', 'email', 'hotline', 'điện thoại'],
      a: '📍 GreenBiome HQ — Hoàn Kiếm, Hà Nội\n📧 hello@greenbiome.vn\n☎️ 1900 xxxx (8:00–21:00 hằng ngày)\nHoặc nhắn ngay tại đây, mình luôn trực tuyến 24/7! 💚'
    },
    {
      k: ['cảm ơn', 'thanks', 'thank', 'cam on'],
      a: 'Rất vui được hỗ trợ bạn! 💚 Nếu cần gì thêm về Biome-V hay sức khỏe đường ruột, cứ nhắn BiomeBuddy nhé. Chúc bạn một ngày tràn đầy năng lượng! ⚡'
    }
  ];
  var BOT_FALLBACK = 'Hmm, câu này hơi ngoài "hệ vi sinh" của mình 😅\nBạn thử hỏi về: sản phẩm Biome-V • công nghệ BioFusion™ • giá • giao hàng • thành viên • vòng quay may mắn nhé!';

  function botReply(text) {
    var t = ' ' + text.toLowerCase() + ' ';
    for (var i = 0; i < BOT_RULES.length; i++) {
      var r = BOT_RULES[i];
      for (var j = 0; j < r.k.length; j++) {
        if (t.indexOf(r.k[j]) !== -1) return r.a;
      }
    }
    return BOT_FALLBACK;
  }

  function injectChatbot() {
    var el = document.createElement('div');
    el.innerHTML =
      '<button class="chat-fab" id="chatFab" aria-label="Mở chatbot" title="BiomeBuddy — trợ lý ảo">💬</button>' +
      '<div class="chat-panel" id="chatPanel">' +
      '  <div class="chat-head">' +
      '    <div class="avatar">🦠</div>' +
      '    <div><div class="ttl">BiomeBuddy</div><div class="sub">Đang trực tuyến</div></div>' +
      '    <button class="close" id="chatClose" aria-label="Đóng">✕</button>' +
      '  </div>' +
      '  <div class="chat-log" id="chatLog"></div>' +
      '  <div class="chat-quick" id="chatQuick"></div>' +
      '  <form class="chat-input" id="chatForm">' +
      '    <input id="chatText" type="text" placeholder="Nhập câu hỏi của bạn..." autocomplete="off">' +
      '    <button type="submit">➤</button>' +
      '  </form>' +
      '</div>';
    while (el.firstChild) document.body.appendChild(el.firstChild);

    var log = document.getElementById('chatLog');
    var quicks = ['Sản phẩm có gì?', 'Công nghệ BioFusion™?', 'Giá bao nhiêu?', 'Giao hàng thế nào?', 'Vòng quay may mắn 🎡'];
    var qbox = document.getElementById('chatQuick');
    quicks.forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = q;
      b.addEventListener('click', function () { send(q); });
      qbox.appendChild(b);
    });

    function addMsg(text, who) {
      var m = document.createElement('div');
      m.className = 'msg ' + who;
      m.textContent = text;
      log.appendChild(m);
      log.scrollTop = log.scrollHeight;
      return m;
    }

    function send(text) {
      if (!text.trim()) return;
      addMsg(text, 'user');
      var typing = addMsg('BiomeBuddy đang nhập…', 'bot typing');
      setTimeout(function () {
        typing.remove();
        addMsg(botReply(text), 'bot');
      }, 500 + Math.random() * 500);
    }

    document.getElementById('chatForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = document.getElementById('chatText');
      send(inp.value);
      inp.value = '';
    });

    var greeted = false;
    document.getElementById('chatFab').addEventListener('click', function () {
      document.body.classList.toggle('chat-open');
      if (document.body.classList.contains('chat-open') && !greeted) {
        greeted = true;
        setTimeout(function () {
          addMsg('Xin chào! Mình là BiomeBuddy 🦠 — trợ lý ảo của GreenBiome.\nHỏi mình bất cứ điều gì về Biome-V, probiotic hay sức khỏe đường ruột nhé!', 'bot');
        }, 250);
      }
    });
    document.getElementById('chatClose').addEventListener('click', function () {
      document.body.classList.remove('chat-open');
    });
  }

  /* ================= REVEAL ON SCROLL ================= */
  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(function (n) { n.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (n) { io.observe(n); });
  }

  /* ================= INIT ================= */
  document.addEventListener('DOMContentLoaded', function () {
    injectCartUI();
    injectChatbot();
    initReveal();
    updateBadge();
    var cartBtn = document.getElementById('cartOpenBtn');
    if (cartBtn) cartBtn.addEventListener('click', openCart);
  });
})();
