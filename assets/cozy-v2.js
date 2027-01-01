/* 코지 테스트 랩 v2 · 공통 인터랙션 (카드 뒤집기 · 동양/서양 탭) */
(function () {
  "use strict";

  /* ---------- 카드 뒤집기: [data-flip] 클릭/Enter/Space ---------- */
  function toggleFlip(el) {
    var on = el.classList.toggle("is-flipped");
    el.setAttribute("aria-pressed", on ? "true" : "false");
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    while (t && t !== document) {
      if (t.nodeType === 1 && t.hasAttribute && t.hasAttribute("data-flip")) {
        // 안쪽 링크·버튼은 그대로 동작하게 둔다
        var inner = e.target.closest && e.target.closest("a,button");
        if (inner && inner !== t) return;
        toggleFlip(t);
        return;
      }
      t = t.parentNode;
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;
    var el = e.target;
    if (el && el.nodeType === 1 && el.hasAttribute && el.hasAttribute("data-flip")) {
      e.preventDefault();
      toggleFlip(el);
    }
  });

  /* ---------- 동양·서양 탭: [data-ew-tab] ↔ [data-ew-panel] ---------- */
  function activate(root, key, focus) {
    var tabs = root.querySelectorAll("[data-ew-tab]");
    var panels = root.querySelectorAll("[data-ew-panel]");
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute("data-ew-tab") === key;
      tabs[i].classList.toggle("on", on);
      tabs[i].setAttribute("aria-selected", on ? "true" : "false");
      tabs[i].setAttribute("tabindex", on ? "0" : "-1");
      if (on && focus) { try { tabs[i].focus(); } catch (err) {} }
    }
    for (var j = 0; j < panels.length; j++) {
      var show = panels[j].getAttribute("data-ew-panel") === key;
      panels[j].hidden = !show;
    }
    try {
      root.setAttribute("data-ew-active", key);
    } catch (err2) {}
  }
  var roots = document.querySelectorAll("[data-ew]");
  for (var r = 0; r < roots.length; r++) {
    (function (root) {
      var tabs = root.querySelectorAll("[data-ew-tab]");
      for (var i = 0; i < tabs.length; i++) {
        (function (tab, idx) {
          tab.addEventListener("click", function () {
            activate(root, tab.getAttribute("data-ew-tab"), false);
          });
          tab.addEventListener("keydown", function (e) {
            var k = e.key, next = null;
            if (k === "ArrowRight") next = idx + 1 < tabs.length ? idx + 1 : 0;
            else if (k === "ArrowLeft") next = idx - 1 >= 0 ? idx - 1 : tabs.length - 1;
            else if (k === "Home") next = 0;
            else if (k === "End") next = tabs.length - 1;
            if (next !== null) {
              e.preventDefault();
              activate(root, tabs[next].getAttribute("data-ew-tab"), true);
            }
          });
        })(tabs[i], i);
      }
      // 처음엔 첫 번째 탭을 활성화
      var first = root.querySelector("[data-ew-tab].on") || tabs[0];
      if (first) activate(root, first.getAttribute("data-ew-tab"), false);
    })(roots[r]);
  }

  /* 탭 전환 뒤 결과 화면 맨 위로 살짝 올려 주기 (접힌 위치 방지) */
  document.addEventListener("click", function (e) {
    var tab = e.target && e.target.closest ? e.target.closest("[data-ew-tab]") : null;
    if (!tab) return;
    var root = tab.closest("[data-ew]");
    if (!root) return;
    try {
      var y = root.getBoundingClientRect().top + window.pageYOffset - 10;
      if (window.pageYOffset > y) window.scrollTo({ top: y, behavior: "smooth" });
    } catch (err) {}
  });
})();
