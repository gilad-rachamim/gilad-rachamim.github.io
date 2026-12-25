(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ev = function (n, p) { if (window.gtag) window.gtag("event", n, p || {}); };

  /* ---- תפילה לחייל ---- */
  function prayer(root) {
    var text = $("[data-pray]", root), msg = $("[data-msg]", root), size = 20;
    function full() {
      var nm = $("[data-name]", root).value.trim();
      return "Молитва за солдат ЦАХАЛа\n\n" + text.innerText.trim() + (nm ? "\n\nЗа сохранность и успех: " + nm : "") + "\n\nhttps://hakelim.com/kodesh/tefila-lechayal/";
    }
    $("[data-name]", root).addEventListener("input", function () {
      var v = this.value.trim(), o = $("[data-for]", root);
      o.textContent = v ? "За сохранность и успех: " + v : "";
      o.hidden = !v;
    });
    $("[data-big]", root).addEventListener("click", function () { size = Math.min(34, size + 2); text.style.fontSize = size + "px"; });
    $("[data-small]", root).addEventListener("click", function () { size = Math.max(16, size - 2); text.style.fontSize = size + "px"; });
    $("[data-print]", root).addEventListener("click", function () { ev("tool_use", { tool: "tefila_lechayal", act: "print" }); window.print(); });
    $("[data-copy]", root).addEventListener("click", function () {
      navigator.clipboard.writeText(full()).then(function () { msg.textContent = "✓ Текст скопирован."; }, function () { msg.textContent = "Не удалось скопировать. Можно выделить текст и скопировать вручную."; });
    });
    $("[data-wa]", root).addEventListener("click", function () {
      ev("tool_use", { tool: "tefila_lechayal", act: "share" });
      window.open("https://wa.me/?text=" + encodeURIComponent(full()), "_blank", "noopener");
    });
  }

  /* ---- חידון תנ"ך ---- */
  function quiz(root) {
    var bank = JSON.parse($("[data-bank]", root).textContent), out = $("[data-q]", root), msg = $("[data-msg]", root);
    var round = [], i = 0, score = 0, level = "1";
    function shuffle(a) { for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
    function start(lv) {
      level = lv;
      $$("[data-level]", root).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.level === lv)); });
      round = shuffle(bank[lv].slice()).slice(0, 10); i = 0; score = 0; show();
    }
    function show() {
      var q = round[i];
      out.innerHTML = "";
      if (!q) {
        msg.textContent = "Ваш результат: " + score + " из " + round.length + " 🎉";
        var again = document.createElement("button"); again.type = "button"; again.textContent = "🔁 Ещё раунд";
        again.addEventListener("click", function () { start(level); });
        var share = document.createElement("button"); share.type = "button"; share.textContent = "📤 Вызвать друга";
        share.addEventListener("click", function () {
          window.open("https://wa.me/?text=" + encodeURIComponent("Мой результат: " + score + " из " + round.length + " в викторине по Танаху. Сможете лучше? https://hakelim.com/kelim/chashiva/chidon-tanach/ru/"), "_blank", "noopener");
        });
        out.appendChild(again); out.appendChild(share);
        ev("tool_use", { tool: "chidon_tanach", act: "finish" });
        return;
      }
      msg.textContent = "Вопрос " + (i + 1) + " из " + round.length + " · верно: " + score;
      var h = document.createElement("p"); h.className = "g7-q"; h.textContent = q[0]; out.appendChild(h);
      var good = q[1];
      shuffle(q.slice(1, 5)).forEach(function (a) {
        var b = document.createElement("button"); b.type = "button"; b.className = "g7-a"; b.textContent = a;
        b.addEventListener("click", function () {
          if (out.dataset.done === "1") return;
          out.dataset.done = "1";
          if (a === good) { score++; b.classList.add("ok"); } else { b.classList.add("no"); $$(".g7-a", out).forEach(function (x) { if (x.textContent === good) x.classList.add("ok"); }); }
          var src = document.createElement("p"); src.className = "g7-src"; src.textContent = (a === good ? "Верно! " : "Ответ: " + good + ". ") + "Источник: " + q[5];
          out.appendChild(src);
          var nx = document.createElement("button"); nx.type = "button"; nx.textContent = i + 1 < round.length ? "К следующему вопросу →" : "К результату →";
          nx.addEventListener("click", function () { i++; show(); });
          out.appendChild(nx);
        });
        out.appendChild(b);
      });
      out.dataset.done = "";
    }
    $$("[data-level]", root).forEach(function (b) { b.addEventListener("click", function () { start(b.dataset.level); }); });
    start("1");
  }

  $$("[data-g7]").forEach(function (r) { (r.dataset.g7 === "prayer" ? prayer : quiz)(r); });
})();
