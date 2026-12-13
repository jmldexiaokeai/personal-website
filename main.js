/* =========================================================
   个人主页交互脚本（原生 JavaScript，无任何依赖）
   功能：主题切换 / 移动端导航 / 打字机 / 滚动动画 /
        进度条 / 技能条 / 数字滚动 / 导航高亮 / 复制邮箱 / 返回顶部
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     1. 主题：优先读取本地保存，其次跟随系统
     --------------------------------------------------------- */
  var STORAGE_KEY = "personal-site-theme";
  var themeToggle = document.getElementById("themeToggle");
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", theme === "dark" ? "#080b14" : "#f6f8fc");
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "切换到浅色主题" : "切换到深色主题"
      );
    }
  }

  (function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      saved = null;
    }
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
      return;
    }
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  })();

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (err) {
        /* 隐私模式下忽略存储失败 */
      }
    });
  }

  /* ---------------------------------------------------------
     2. 滚动相关：头部毛玻璃、进度条、返回顶部
     --------------------------------------------------------- */
  var header = document.getElementById("header");
  var progressBar = document.getElementById("scrollProgress");
  var backToTop = document.getElementById("backToTop");
  var ticking = false;

  function onScrollFrame() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (header) header.classList.toggle("is-scrolled", scrollTop > 12);
    if (progressBar) progressBar.style.width = ratio.toFixed(2) + "%";
    if (backToTop) backToTop.classList.toggle("is-visible", scrollTop > 480);

    ticking = false;
  }

  function requestScrollFrame() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener("scroll", requestScrollFrame, { passive: true });
  window.addEventListener("resize", requestScrollFrame);
  requestScrollFrame();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------------------------------------------------------
     3. 移动端导航
     --------------------------------------------------------- */
  var nav = document.getElementById("nav");
  var navToggle = document.getElementById("navToggle");

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    document.body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  function toggleNav() {
    if (!nav || !navToggle) return;
    var willOpen = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", willOpen);
    document.body.classList.toggle("nav-open", willOpen);
    navToggle.setAttribute("aria-expanded", String(willOpen));
  }

  if (navToggle) navToggle.addEventListener("click", toggleNav);

  if (nav) {
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeNav();
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 860) closeNav();
  });

  /* ---------------------------------------------------------
     4. 首屏打字机
     --------------------------------------------------------- */
  var typeTarget = document.getElementById("typewriter");
  var phrases = ["前端开发者", "独立创作者", "UI 细节控", "终身学习者"];

  if (typeTarget) {
    if (reduceMotion) {
      typeTarget.textContent = phrases[0];
    } else {
      var phraseIndex = 0;
      var charIndex = 0;
      var deleting = false;

      var tick = function () {
        var current = phrases[phraseIndex];
        charIndex += deleting ? -1 : 1;
        typeTarget.textContent = current.slice(0, charIndex);

        var delay = deleting ? 55 : 120;

        if (!deleting && charIndex === current.length) {
          deleting = true;
          delay = 1600;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          delay = 380;
        }

        window.setTimeout(tick, delay);
      };

      window.setTimeout(tick, 600);
    }
  }

  /* ---------------------------------------------------------
     5. 滚动渐入 + 技能条 + 数字滚动（IntersectionObserver）
     --------------------------------------------------------- */
  var supportsObserver = "IntersectionObserver" in window;

  function animateNumber(el) {
    var target = parseFloat(el.getAttribute("data-target")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1500;
    var start = null;

    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }

    function step(timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) window.requestAnimationFrame(step);
    }

    window.requestAnimationFrame(step);
  }

  var revealItems = document.querySelectorAll(".reveal");
  var skillBars = document.querySelectorAll(".skill-bar i");
  var counters = document.querySelectorAll(".stat-num");

  if (supportsObserver) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });

    var barObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var bar = entry.target;
          var width = bar.getAttribute("data-width") || "0";
          window.setTimeout(function () {
            bar.style.width = width + "%";
          }, 120);
          barObserver.unobserve(bar);
        });
      },
      { threshold: 0.35 }
    );
    skillBars.forEach(function (bar) {
      barObserver.observe(bar);
    });

    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animateNumber(entry.target);
          counterObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (counter) {
      counterObserver.observe(counter);
    });

    /* 导航项随滚动高亮 */
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
    var sections = navLinks
      .map(function (link) {
        var id = link.getAttribute("href");
        return id && id.charAt(0) === "#" ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    var linkObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach(function (section) {
      linkObserver.observe(section);
    });
  } else {
    /* 兜底：不支持 IntersectionObserver 时直接展示全部内容 */
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
    skillBars.forEach(function (bar) {
      bar.style.width = (bar.getAttribute("data-width") || "0") + "%";
    });
    counters.forEach(function (counter) {
      counter.textContent =
        (counter.getAttribute("data-target") || "0") + (counter.getAttribute("data-suffix") || "");
    });
  }

  /* ---------------------------------------------------------
     6. 复制邮箱 + 轻提示
     --------------------------------------------------------- */
  var copyBtn = document.getElementById("copyEmail");
  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2200);
  }

  function legacyCopy(text) {
    var helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.top = "-9999px";
    document.body.appendChild(helper);
    helper.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(helper);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "";

      var done = function (ok) {
        showToast(ok ? "邮箱已复制：" + email : "复制失败，邮箱是 " + email);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard
          .writeText(email)
          .then(function () {
            done(true);
          })
          .catch(function () {
            done(legacyCopy(email));
          });
      } else {
        done(legacyCopy(email));
      }
    });
  }

  /* ---------------------------------------------------------
     7. 页脚年份
     --------------------------------------------------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------------------
     8. 倒霉的狗东西：随机段子 / 点击互动 / 今日挨骂计数
     --------------------------------------------------------- */
  var dogFrame = document.getElementById("dogFrame");
  var dogStage = document.getElementById("dogStage");
  var dogQuote = document.getElementById("dogQuote");
  var dogSay = document.getElementById("dogSay");
  var dogCountEl = document.getElementById("dogCount");
  var dogMeter = document.getElementById("dogMeter");
  var dogScoldBtn = document.getElementById("dogScold");
  var dogHitBtn = document.getElementById("dogHit");

  /* 网上常见的梗与段子 */
  var DOG_QUOTES = [
    "狗东西，又在偷吃？",
    "这狗东西，一天到晚就知道睡。",
    "我裂开了，真的裂开了。",
    "本汪委屈，但本汪不说。",
    "你礼貌吗？我好歹是条狗。",
    "退！退！退！",
    "芭比Q了，狗生一片灰暗。",
    "笑死，根本笑不死。",
    "老铁，扎心了。",
    "我谢谢你啊，真的会谢。",
    "别打了，再打我就报汪警了。",
    "下次还敢。",
    "我不理解，但我大受震撼。",
    "这合理吗？这不合理。",
    "我emo了，但我不说。"
  ];
  var DOG_PARTICLES = ["💥", "😵", "🐾", "⭐", "🥊", "❓"];
  var DOG_KEY = "dog-hit-log";

  var dogCount = 0;
  var lastQuote = 0;

  function dogTodayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function loadDogCount() {
    try {
      var raw = localStorage.getItem(DOG_KEY);
      if (!raw) return 0;
      var data = JSON.parse(raw);
      return data && data.date === dogTodayKey() ? (data.count || 0) : 0;
    } catch (err) {
      return 0;
    }
  }

  function saveDogCount() {
    try {
      localStorage.setItem(DOG_KEY, JSON.stringify({ date: dogTodayKey(), count: dogCount }));
    } catch (err) {
      /* 隐私模式下忽略 */
    }
  }

  function renderDogCount() {
    if (dogCountEl) dogCountEl.textContent = String(dogCount);
    if (dogMeter) dogMeter.style.width = Math.min(100, dogCount * 5) + "%";
  }

  function nextDogQuote() {
    if (!dogQuote) return;
    var idx = lastQuote;
    while (idx === lastQuote) {
      idx = Math.floor(Math.random() * DOG_QUOTES.length);
    }
    lastQuote = idx;
    dogQuote.textContent = DOG_QUOTES[idx];
    if (dogSay) {
      dogSay.classList.remove("is-pop");
      void dogSay.offsetWidth;
      dogSay.classList.add("is-pop");
    }
  }

  function spawnDogParticles() {
    if (!dogStage) return;
    for (var i = 0; i < 6; i++) {
      var p = document.createElement("span");
      p.className = "dog-particle";
      p.textContent = DOG_PARTICLES[Math.floor(Math.random() * DOG_PARTICLES.length)];
      p.style.left = 18 + Math.random() * 64 + "%";
      p.style.bottom = 28 + Math.random() * 42 + "%";
      p.style.animationDelay = i * 26 + "ms";
      dogStage.appendChild(p);
      p.addEventListener("animationend", function () {
        if (this.parentNode) this.parentNode.removeChild(this);
      });
    }
  }

  function hitDog() {
    dogCount += 1;
    renderDogCount();
    saveDogCount();
    nextDogQuote();

    if (reduceMotion) return;

    if (dogFrame) {
      dogFrame.classList.remove("is-hit");
      void dogFrame.offsetWidth;
      dogFrame.classList.add("is-hit");
      window.setTimeout(function () {
        dogFrame.classList.remove("is-hit");
      }, 460);
    }

    if (dogStage) {
      dogStage.classList.remove("is-shaking");
      void dogStage.offsetWidth;
      dogStage.classList.add("is-shaking");
      window.setTimeout(function () {
        dogStage.classList.remove("is-shaking");
      }, 600);
    }

    spawnDogParticles();
  }

  if (dogStage && dogCountEl) {
    dogCount = loadDogCount();
    renderDogCount();

    if (dogFrame) {
      dogFrame.addEventListener("click", hitDog);
      dogFrame.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          hitDog();
        }
      });
    }
    if (dogHitBtn) dogHitBtn.addEventListener("click", hitDog);
    if (dogScoldBtn) {
      dogScoldBtn.addEventListener("click", function () {
        nextDogQuote();
      });
    }
  }

  /* 海报模式的鬼畜字幕轮播 + 动图延迟加载（慢网络下也能正常看） */
  var dogGif = document.getElementById("dogGif");
  var dogCaption = document.getElementById("dogCaption");
  var DOG_CAPTIONS = ["狗东西！", "我裂开了", "退！退！退！", "这合理吗？", "芭比Q了", "？？？", "下次还敢"];
  var captionIndex = 0;
  var captionTimer = null;

  function captionTick() {
    if (!dogCaption || !dogFrame) return;
    if (dogFrame.classList.contains("is-gif")) return;
    captionIndex = (captionIndex + 1) % DOG_CAPTIONS.length;
    dogCaption.classList.remove("is-on");
    window.setTimeout(function () {
      dogCaption.textContent = DOG_CAPTIONS[captionIndex];
      dogCaption.classList.add("is-on");
    }, 120);
  }

  function startDogCaption() {
    if (!dogCaption) return;
    dogCaption.classList.add("is-on");
    if (reduceMotion) return;
    window.clearInterval(captionTimer);
    captionTimer = window.setInterval(captionTick, 1500);
  }

  function loadDogGif() {
    if (!dogGif) return;
    var src = dogGif.getAttribute("data-src");
    if (!src || dogGif.getAttribute("src")) return;
    dogGif.addEventListener("load", function () {
      if (dogFrame) dogFrame.classList.add("is-gif");
      window.clearInterval(captionTimer);
    });
    dogGif.setAttribute("src", src);
  }

  if (dogFrame) {
    if (supportsObserver) {
      var dogSeen = false;
      var dogObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting || dogSeen) return;
            dogSeen = true;
            startDogCaption();
            window.setTimeout(loadDogGif, 2200);
            dogObserver.disconnect();
          });
        },
        { threshold: 0.3 }
      );
      dogObserver.observe(dogFrame);
    } else {
      startDogCaption();
      window.setTimeout(loadDogGif, 2200);
    }
  }
})();
