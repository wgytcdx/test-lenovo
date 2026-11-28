(function () {
    "use strict";

    /**
     * 事件驱动水平滑动轨道（零空载定时器，使用 GPU transform 过渡）
     */
    function createHorizontalSlider(options) {
        var container = options.container;
        var track = options.track;
        var prevBtn = options.prevBtn;
        var nextBtn = options.nextBtn;
        var getStep = options.getStep;

        if (!container || !track) {
            return;
        }

        var offset = 0;

        function getMaxOffset() {
            return Math.max(0, track.scrollWidth - container.clientWidth);
        }

        function setButtonState(btn, disabled) {
            if (!btn) {
                return;
            }
            btn.classList.toggle("is-disabled", disabled);
            btn.disabled = disabled;
        }

        function render() {
            var maxOffset = getMaxOffset();
            if (offset < 0) {
                offset = 0;
            } else if (offset > maxOffset) {
                offset = maxOffset;
            }
            track.style.transform = "translateX(" + (-offset) + "px)";
            setButtonState(prevBtn, offset <= 0);
            setButtonState(nextBtn, offset >= maxOffset - 1);
        }

        if (prevBtn) {
            prevBtn.addEventListener("click", function () {
                offset -= getStep();
                render();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener("click", function () {
                offset += getStep();
                render();
            });
        }

        window.addEventListener("resize", render);
        render();
    }

    // 1. 今日推荐横向滚动
    var todayScroll = document.getElementById("today_scroll");
    if (todayScroll) {
        var todayUl = todayScroll.querySelector("ul");
        var todayPrev = todayScroll.querySelector(".arrow_l");
        var todayNext = todayScroll.querySelector(".arrow_r");

        createHorizontalSlider({
            container: todayScroll,
            track: todayUl,
            prevBtn: todayPrev,
            nextBtn: todayNext,
            getStep: function () {
                var firstItem = todayUl && todayUl.children[0];
                return firstItem ? firstItem.offsetWidth : 252;
            }
        });
    }

    // 2. 明星单品横向切换（左箭向左、右箭向右 + 首尾边界禁用态）
    var starScroll = document.getElementById("star_scroll");
    var starL = document.getElementById("star_l");
    var starR = document.getElementById("star_r");
    if (starScroll) {
        var starUl = starScroll.querySelector("ul");

        createHorizontalSlider({
            container: starScroll,
            track: starUl,
            prevBtn: starL,
            nextBtn: starR,
            getStep: function () {
                var firstCard = starUl && starUl.children[0];
                if (!firstCard) {
                    return 204;
                }
                // 单次移动两张卡片宽度，浏览更高效
                return (firstCard.offsetWidth + 12) * 2;
            }
        });
    }
})();
