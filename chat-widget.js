/* Фундамент21 — плавающий чат-виджет. Зовёт same-origin /api/chat (проксируется на боевой бот). Self-contained. */
(function () {
  if (window.__f21chat) return; window.__f21chat = true;

  var CSS = `
  .f21c,.f21c *{box-sizing:border-box;font-family:'DM Sans',system-ui,-apple-system,sans-serif;}
  .f21c-bubble{position:fixed;right:22px;bottom:22px;z-index:99990;display:inline-flex;align-items:center;gap:10px;
    background:#FF6B00;color:#fff;border:none;border-radius:100px;padding:14px 20px;font-size:15px;font-weight:700;cursor:pointer;
    box-shadow:0 12px 30px rgba(255,107,0,.4);transition:transform .15s,box-shadow .15s;}
  .f21c-bubble:hover{transform:translateY(-2px);box-shadow:0 16px 38px rgba(255,107,0,.5);}
  .f21c-bubble svg{width:20px;height:20px;}
  .f21c-bubble.hide{display:none;}
  @media(max-width:520px){.f21c-bubble span{display:none;}.f21c-bubble{padding:15px;}}
  .f21c-panel{position:fixed;right:22px;bottom:22px;z-index:99991;width:380px;max-width:calc(100vw - 32px);height:560px;max-height:calc(100vh - 40px);
    background:#1A1208;border:1px solid rgba(255,107,0,.3);border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.55);
    display:none;flex-direction:column;overflow:hidden;}
  .f21c-panel.on{display:flex;animation:f21in .18s ease;}
  @keyframes f21in{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:none;}}
  .f21c-head{display:flex;align-items:center;gap:12px;padding:16px 18px;background:linear-gradient(180deg,rgba(255,107,0,.14),transparent);border-bottom:1px solid rgba(245,240,232,.1);}
  .f21c-ava{flex:0 0 40px;height:40px;border-radius:11px;background:#FF6B00;color:#fff;font-weight:800;font-size:18px;display:flex;align-items:center;justify-content:center;}
  .f21c-title{color:#F5F0E8;font-weight:700;font-size:15px;line-height:1.1;}
  .f21c-status{color:rgba(245,240,232,.55);font-size:12px;margin-top:2px;}
  .f21c-status b{color:#5fce8f;font-weight:600;}
  .f21c-x{margin-left:auto;background:none;border:none;color:rgba(245,240,232,.6);font-size:18px;cursor:pointer;line-height:1;padding:4px;}
  .f21c-x:hover{color:#F5F0E8;}
  .f21c-msgs{flex:1;overflow-y:auto;padding:18px;display:flex;flex-direction:column;gap:12px;}
  .f21c-msgs::-webkit-scrollbar{width:7px;}.f21c-msgs::-webkit-scrollbar-thumb{background:rgba(245,240,232,.18);border-radius:8px;}
  .f21c-row{display:flex;max-width:88%;}
  .f21c-row.u{align-self:flex-end;}
  .f21c-row.a{align-self:flex-start;}
  .f21c-b{padding:11px 14px;border-radius:14px;font-size:14.5px;line-height:1.5;white-space:pre-wrap;word-wrap:break-word;}
  .f21c-row.u .f21c-b{background:#FF6B00;color:#fff;border-bottom-right-radius:5px;}
  .f21c-row.a .f21c-b{background:rgba(245,240,232,.07);color:#F5F0E8;border:1px solid rgba(245,240,232,.1);border-bottom-left-radius:5px;}
  .f21c-typing{display:inline-flex;gap:4px;padding:4px 2px;}
  .f21c-typing i{width:7px;height:7px;border-radius:50%;background:#FF6B00;opacity:.6;animation:f21bl 1s infinite;}
  .f21c-typing i:nth-child(2){animation-delay:.2s;}.f21c-typing i:nth-child(3){animation-delay:.4s;}
  @keyframes f21bl{0%,80%,100%{transform:translateY(0);opacity:.4;}40%{transform:translateY(-4px);opacity:1;}}
  .f21c-form{display:flex;gap:8px;padding:14px;border-top:1px solid rgba(245,240,232,.1);background:rgba(0,0,0,.2);}
  .f21c-input{flex:1;background:rgba(245,240,232,.06);border:1px solid rgba(245,240,232,.14);border-radius:100px;color:#F5F0E8;
    padding:12px 16px;font-size:14.5px;outline:none;}
  .f21c-input:focus{border-color:#FF6B00;}
  .f21c-input::placeholder{color:rgba(245,240,232,.4);}
  .f21c-send{flex:0 0 44px;height:44px;border-radius:50%;border:none;background:#FF6B00;color:#fff;font-size:20px;cursor:pointer;}
  .f21c-send:disabled{opacity:.45;cursor:default;}
  .f21c-note{padding:0 14px 12px;text-align:center;font-size:11px;color:rgba(245,240,232,.35);}
  `;
  var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);

  var root = document.createElement('div'); root.className = 'f21c';
  root.innerHTML =
    '<button class="f21c-bubble" aria-label="Открыть чат с ассистентом">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.9-.9L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5z"></path></svg>' +
      '<span>Спросить бота</span>' +
    '</button>' +
    '<div class="f21c-panel" role="dialog" aria-label="Ассистент Фундамент21">' +
      '<div class="f21c-head">' +
        '<div class="f21c-ava">Ф</div>' +
        '<div><div class="f21c-title">Ассистент Фундамент21</div><div class="f21c-status"><b>● Онлайн</b> · ответит за секунды</div></div>' +
        '<button class="f21c-x" aria-label="Закрыть чат">✕</button>' +
      '</div>' +
      '<div class="f21c-msgs"></div>' +
      '<form class="f21c-form"><input class="f21c-input" placeholder="Спросите про ФБС, кольца, цены…" autocomplete="off" /><button class="f21c-send" type="submit" aria-label="Отправить">→</button></form>' +
      '<div class="f21c-note">ИИ-ассистент · может ошибаться, уточняйте у менеджера</div>' +
    '</div>';
  document.body.appendChild(root);

  var bubble = root.querySelector('.f21c-bubble');
  var panel = root.querySelector('.f21c-panel');
  var msgsEl = root.querySelector('.f21c-msgs');
  var form = root.querySelector('.f21c-form');
  var input = root.querySelector('.f21c-input');
  var sendBtn = root.querySelector('.f21c-send');
  var messages = [];
  var busy = false, greeted = false;

  function scrollDown() { msgsEl.scrollTop = msgsEl.scrollHeight; }
  function addRow(role) {
    var row = document.createElement('div'); row.className = 'f21c-row ' + (role === 'user' ? 'u' : 'a');
    var b = document.createElement('div'); b.className = 'f21c-b';
    row.appendChild(b); msgsEl.appendChild(row); scrollDown(); return b;
  }
  function typing() {
    var row = document.createElement('div'); row.className = 'f21c-row a';
    row.innerHTML = '<div class="f21c-b"><span class="f21c-typing"><i></i><i></i><i></i></span></div>';
    msgsEl.appendChild(row); scrollDown(); return row;
  }

  function openPanel() {
    panel.classList.add('on'); bubble.classList.add('hide');
    if (!greeted) {
      greeted = true;
      var g = 'Здравствуйте! Я ассистент Фундамент21. Подскажу по ФБС, кольцам, плитам, керамоблокам и фундаментам под ключ — цены, наличие, доставка по Чувашии. Чем помочь?';
      addRow('assistant').textContent = g;
      messages.push({ role: 'assistant', content: g });
    }
    setTimeout(function(){ input.focus(); }, 60);
  }
  function closePanel() { panel.classList.remove('on'); bubble.classList.remove('hide'); }

  bubble.addEventListener('click', openPanel);
  root.querySelector('.f21c-x').addEventListener('click', closePanel);

  async function ask(text) {
    busy = true; sendBtn.disabled = true;
    addRow('user').textContent = text;
    messages.push({ role: 'user', content: text });
    var tip = typing();
    try {
      var res = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages })
      });
      if (!res.ok || !res.body) throw new Error('http ' + res.status);
      tip.remove();
      var bubbleEl = addRow('assistant');
      var reader = res.body.getReader(), dec = new TextDecoder(), buf = '', full = '';
      while (true) {
        var r = await reader.read(); if (r.done) break;
        buf += dec.decode(r.value, { stream: true });
        var parts = buf.split('\n\n'); buf = parts.pop();
        for (var i = 0; i < parts.length; i++) {
          var line = parts[i].trim();
          if (line.indexOf('data:') !== 0) continue;
          var payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try { var o = JSON.parse(payload); if (o.text) { full += o.text; bubbleEl.textContent = full; scrollDown(); } } catch (e) {}
        }
      }
      if (!full) bubbleEl.textContent = 'Спасибо за вопрос! Сейчас лучше уточнить детали у менеджера: +7 (8352) 00-00-00.';
      messages.push({ role: 'assistant', content: full || '' });
    } catch (e) {
      tip.remove();
      addRow('assistant').textContent = 'Не получилось связаться с ассистентом. Позвоните нам: +7 (8352) 00-00-00 или напишите в WhatsApp/Telegram.';
    } finally {
      busy = false; sendBtn.disabled = false; input.focus();
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = input.value.trim();
    if (!t || busy) return;
    input.value = '';
    ask(t);
  });
})();
