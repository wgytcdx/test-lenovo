(function () {
    "use strict";

    function getScrollTop() {
        return window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    }

    function getElementTop(el) {
        var rect = el.getBoundingClientRect();
        return rect.top + getScrollTop();
    }

    function smoothScrollTo(top) {
        var targetTop = Math.max(0, Math.round(top));
        if ("scrollBehavior" in document.documentElement.style) {
            window.scrollTo({ top: targetTop, behavior: "smooth" });
        } else {
            window.scrollTo(0, targetTop);
        }
    }

    // 1. 左侧楼层电梯导航（修复标准模式 scrollTop 恒为 0 与 childNodes 脆弱遍历）
    var leftbar = document.getElementById("leftbar");
    var floorPairs = [
        { btn: document.getElementById("leftstar"), target: document.getElementById("star") },
        { btn: document.getElementById("leftlike"), target: document.getElementById("like") },
        { btn: document.getElementById("leftf1"), target: document.getElementById("floor1") },
        { btn: document.getElementById("leftf2"), target: document.getElementById("floor2") },
        { btn: document.getElementById("leftf3"), target: document.getElementById("floor3") },
        { btn: document.getElementById("leftf4"), target: document.getElementById("floor4") },
        { btn: document.getElementById("leftf5"), target: document.getElementById("floor5") },
        { btn: document.getElementById("leftf6"), target: document.getElementById("floor6") }
    ].filter(function (pair) {
        return pair.btn && pair.target;
    });

    function updateLeftbarState() {
        if (!leftbar || floorPairs.length === 0) {
            return;
        }
        var scrollPos = getScrollTop() + 220;
        var firstTop = getElementTop(floorPairs[0].target);

        if (scrollPos < firstTop) {
            leftbar.classList.remove("is-visible");
            for (var i = 0; i < floorPairs.length; i++) {
                floorPairs[i].btn.classList.remove("leftactive");
            }
            return;
        }

        leftbar.classList.add("is-visible");

        var activeIdx = 0;
        for (var j = 0; j < floorPairs.length; j++) {
            if (scrollPos >= getElementTop(floorPairs[j].target)) {
                activeIdx = j;
            }
        }

        for (var k = 0; k < floorPairs.length; k++) {
            floorPairs[k].btn.classList.toggle("leftactive", k === activeIdx);
        }
    }

    var scrollTicking = false;
    window.addEventListener("scroll", function () {
        if (!scrollTicking) {
            scrollTicking = true;
            window.requestAnimationFrame(function () {
                updateLeftbarState();
                scrollTicking = false;
            });
        }
    }, { passive: true });

    window.addEventListener("resize", updateLeftbarState);
    updateLeftbarState();

    // 绑定左侧电梯点击与键盘跳转
    for (var p = 0; p < floorPairs.length; p++) {
        (function (pair) {
            function jumpToFloor() {
                smoothScrollTo(getElementTop(pair.target) - 16);
            }
            pair.btn.addEventListener("click", jumpToFloor);
            pair.btn.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    jumpToFloor();
                }
            });
        })(floorPairs[p]);
    }

    // 2. 右侧栏热线与咨询浮层（150ms 延迟收起，避免鼠标移入闪烁）
    function bindHoverPanel(containerId) {
        var el = document.getElementById(containerId);
        if (!el) {
            return;
        }
        var closeTimer = null;

        el.addEventListener("mouseenter", function () {
            if (closeTimer) {
                clearTimeout(closeTimer);
                closeTimer = null;
            }
            el.classList.add("is-open");
        });

        el.addEventListener("mouseleave", function () {
            closeTimer = setTimeout(function () {
                el.classList.remove("is-open");
            }, 150);
        });

        var trigger = el.querySelector("a");
        if (trigger) {
            trigger.addEventListener("click", function (e) {
                e.preventDefault();
                el.classList.toggle("is-open");
            });
        }
    }

    bindHoverPanel("phone");
    bindHoverPanel("ask");

    // 3. 右侧返回顶部（原生平滑滚动，彻底移除冲突 1ms setInterval）
    var totop = document.getElementById("totop");
    if (totop) {
        totop.addEventListener("click", function () {
            smoothScrollTo(0);
        });
    }

    // 4. 页脚国家/地区选择器跳转
    var regionSelect = document.getElementById("regionSelect");
    if (regionSelect) {
        regionSelect.addEventListener("change", function () {
            var url = this.value;
            if (url && /^https?:\/\//i.test(url)) {
                window.open(url, "_blank", "noopener,noreferrer");
            }
        });
    }
})();
