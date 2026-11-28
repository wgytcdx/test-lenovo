(function () {
    "use strict";

    // 1. 左侧商品分类菜单（悬停展开 + 120ms 防抖关闭）
    var navCul = document.getElementById("navCul");
    if (navCul) {
        var catItems = navCul.children;
        var catCloseTimer = null;

        function clearActiveCategories() {
            for (var j = 0; j < catItems.length; j++) {
                catItems[j].classList.remove("is-active");
            }
        }

        for (var i = 0; i < catItems.length; i++) {
            (function (item) {
                item.addEventListener("mouseenter", function () {
                    if (catCloseTimer) {
                        clearTimeout(catCloseTimer);
                        catCloseTimer = null;
                    }
                    clearActiveCategories();
                    item.classList.add("is-active");
                });
            })(catItems[i]);
        }

        navCul.addEventListener("mouseleave", function () {
            catCloseTimer = setTimeout(clearActiveCategories, 120);
        });
    }

    // 移动端/平板端分类抽屉切换
    var categoryToggle = document.getElementById("categoryToggle");
    var heroCategory = document.getElementById("heroCategory");
    if (categoryToggle && heroCategory) {
        categoryToggle.addEventListener("click", function () {
            if (window.innerWidth > 1024) {
                return;
            }
            var isOpen = heroCategory.classList.toggle("is-drawer-open");
            categoryToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    // 2. 顶栏“社交平台”和“手机版”下拉菜单（150ms 延迟收起 + 点击切换）
    var dropdowns = document.querySelectorAll(".nav-dropdown");
    for (var d = 0; d < dropdowns.length; d++) {
        (function (dropdown) {
            var trigger = dropdown.querySelector(".nav_link_trigger");
            var closeTimer = null;

            function openDropdown() {
                if (closeTimer) {
                    clearTimeout(closeTimer);
                    closeTimer = null;
                }
                dropdown.classList.add("is-open");
                if (trigger) {
                    trigger.setAttribute("aria-expanded", "true");
                }
            }

            function closeDropdown() {
                dropdown.classList.remove("is-open");
                if (trigger) {
                    trigger.setAttribute("aria-expanded", "false");
                }
            }

            dropdown.addEventListener("mouseenter", openDropdown);
            dropdown.addEventListener("mouseleave", function () {
                closeTimer = setTimeout(closeDropdown, 150);
            });

            if (trigger) {
                trigger.addEventListener("click", function (e) {
                    e.preventDefault();
                    if (dropdown.classList.contains("is-open")) {
                        closeDropdown();
                    } else {
                        for (var k = 0; k < dropdowns.length; k++) {
                            dropdowns[k].classList.remove("is-open");
                        }
                        openDropdown();
                    }
                });
            }
        })(dropdowns[d]);
    }

    // 3. 中部主轮播（修复 z-index 点击穿透、ArrowL 错位与悬停暂停）
    var shopCar = document.getElementById("shopCar");
    var arrowL = document.getElementById("ArrowL");
    var arrowR = document.getElementById("ArrowR");
    var wrapCarUl = document.getElementById("wrapCarUl");
    var circles = document.getElementById("circles");

    if (shopCar && wrapCarUl && circles) {
        var slides = wrapCarUl.children;
        var dots = circles.children;
        var slideCount = slides.length;
        var currentIndex = 0;
        var carouselTimer = null;
        var CAROUSEL_INTERVAL = 4000;

        function showImage(index) {
            currentIndex = (index + slideCount) % slideCount;
            for (var idx = 0; idx < slideCount; idx++) {
                var isCurrent = idx === currentIndex;
                slides[idx].classList.toggle("is-active", isCurrent);
                if (dots[idx]) {
                    dots[idx].className = isCurrent ? "active2" : "active1";
                    if (isCurrent) {
                        dots[idx].setAttribute("aria-current", "true");
                    } else {
                        dots[idx].removeAttribute("aria-current");
                    }
                }
            }
        }

        function nextSlide() {
            showImage(currentIndex + 1);
        }

        function prevSlide() {
            showImage(currentIndex - 1);
        }

        function startCarousel() {
            stopCarousel();
            carouselTimer = setInterval(nextSlide, CAROUSEL_INTERVAL);
        }

        function stopCarousel() {
            if (carouselTimer) {
                clearInterval(carouselTimer);
                carouselTimer = null;
            }
        }

        showImage(0);
        startCarousel();

        shopCar.addEventListener("mouseenter", stopCarousel);
        shopCar.addEventListener("mouseleave", startCarousel);
        shopCar.addEventListener("focusin", stopCarousel);
        shopCar.addEventListener("focusout", startCarousel);

        if (arrowL) {
            arrowL.addEventListener("click", function () {
                prevSlide();
            });
        }

        if (arrowR) {
            arrowR.addEventListener("click", function () {
                nextSlide();
            });
        }

        for (var c = 0; c < dots.length; c++) {
            (function (dotIndex) {
                dots[dotIndex].addEventListener("mouseenter", function () {
                    showImage(dotIndex);
                });
                dots[dotIndex].addEventListener("click", function () {
                    showImage(dotIndex);
                });
                dots[dotIndex].addEventListener("keydown", function (e) {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        showImage(dotIndex);
                    }
                });
            })(c);
        }
    }

    // 4. 右侧公告步进轮播（匀速平滑切换 + 悬停暂停）
    var hornCont = document.getElementById("hornCont");
    var hornScroll = document.getElementById("hornScoll");
    if (hornCont && hornScroll && hornScroll.children.length > 1) {
        var hornIndex = 0;
        var hornTotal = hornScroll.children.length;
        var hornTimer = null;
        var HORN_STEP_HEIGHT = 60;
        var HORN_INTERVAL = 3000;

        function nextAnnouncement() {
            hornIndex = (hornIndex + 1) % hornTotal;
            hornScroll.style.transform = "translateY(" + (-hornIndex * HORN_STEP_HEIGHT) + "px)";
        }

        function startHorn() {
            stopHorn();
            hornTimer = setInterval(nextAnnouncement, HORN_INTERVAL);
        }

        function stopHorn() {
            if (hornTimer) {
                clearInterval(hornTimer);
                hornTimer = null;
            }
        }

        startHorn();
        hornCont.addEventListener("mouseenter", stopHorn);
        hornCont.addEventListener("mouseleave", startHorn);
    }

    // 5. 顶部推广横幅关闭按钮
    var hideIcon = document.getElementById("hideIcon");
    var imgBox = document.getElementById("imgBox");
    if (hideIcon && imgBox) {
        hideIcon.addEventListener("click", function () {
            imgBox.hidden = true;
        });
    }

    // 6. 搜索框交互（失焦判空不遮字 + 热词点击填充 + 页内商品定位反馈）
    var searchForm = document.getElementById("searchForm");
    var miix5 = document.getElementById("miix5");
    var miix5Hide = document.getElementById("miix5Hide");
    var searchFeedback = document.getElementById("searchFeedback");

    function updateHotTagsVisibility(isFocused) {
        if (!miix5Hide || !miix5) {
            return;
        }
        var hasText = miix5.value.trim() !== "";
        miix5Hide.hidden = isFocused || hasText;
    }

    function runLocalSearch(keyword) {
        if (!searchFeedback) {
            return;
        }
        var q = keyword.trim();
        if (!q) {
            searchFeedback.textContent = "请输入商品关键词，如 拯救者、小新、ThinkPad";
            return;
        }
        var lower = q.toLowerCase();
        var names = document.querySelectorAll(".p_name");
        var matches = [];
        for (var n = 0; n < names.length; n++) {
            if (names[n].textContent.toLowerCase().indexOf(lower) !== -1) {
                matches.push(names[n]);
            }
        }
        if (matches.length > 0) {
            searchFeedback.textContent = "找到 " + matches.length + " 款与“" + q + "”相关的推荐商品，已定位首项";
            matches[0].scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
            searchFeedback.textContent = "暂未在当前首页找到“" + q + "”，可浏览下方各楼层精选商品";
        }
    }

    if (miix5) {
        miix5.addEventListener("focus", function () {
            updateHotTagsVisibility(true);
        });
        miix5.addEventListener("blur", function () {
            updateHotTagsVisibility(false);
        });
        miix5.addEventListener("input", function () {
            updateHotTagsVisibility(document.activeElement === miix5);
            if (searchFeedback && miix5.value.trim() === "") {
                searchFeedback.textContent = "";
            }
        });
    }

    if (miix5Hide && miix5) {
        var hotLinks = miix5Hide.querySelectorAll("a[data-keyword]");
        for (var h = 0; h < hotLinks.length; h++) {
            hotLinks[h].addEventListener("click", function (e) {
                e.preventDefault();
                var kw = this.getAttribute("data-keyword") || this.textContent;
                miix5.value = kw;
                updateHotTagsVisibility(false);
                runLocalSearch(kw);
            });
        }
    }

    if (searchForm && miix5) {
        searchForm.addEventListener("submit", function (e) {
            e.preventDefault();
            runLocalSearch(miix5.value);
        });
    }
})();
