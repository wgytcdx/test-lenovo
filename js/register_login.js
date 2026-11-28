(function () {
    "use strict";

    var USER_KEY_PREFIX = "lenovo_user_";
    var SESSION_KEY = "lenovo_current_user";

    // DOM 元素引用
    var registerBtn = document.getElementById("register");
    var loginBtn = document.getElementById("login");
    var maskReg = document.getElementById("mask_reg");
    var closeRegBtn = document.getElementById("close");
    var maskLog = document.getElementById("mask_log");
    var closeLogBtn = document.getElementById("log_close");
    var comRegisterLink = document.getElementById("com_register");
    var shortRegisterLink = document.getElementById("short_register");
    var regToLoginLink = document.getElementById("reg_to_login");

    var commonTab = document.getElementById("common");
    var shortcutTab = document.getElementById("shortcut");
    var commonLogForm = document.getElementById("common_log");
    var shortcutLogForm = document.getElementById("shortcut_log");

    var regForm = document.getElementById("reg_form");
    var usernameInput = document.getElementById("username");
    var passwordInput = document.getElementById("password");
    var repasswordInput = document.getElementById("repassword");
    var checkInput = document.getElementById("check");
    var checkBox = document.getElementById("check_box");
    var changeCaptchaBtn = document.getElementById("change");
    var captchaPic = document.getElementById("pic");
    var pTag = document.getElementById("p_tag");

    var comlogUname = document.getElementById("comlog_uname");
    var comlogPwd = document.getElementById("comlog_pwd");
    var comlogCheck = document.getElementById("comlog_check");
    var comlogTag = document.getElementById("comlog_tag");

    var shortlogUname = document.getElementById("shortlog_uname");
    var shortlogCode = document.getElementById("shortlog_code");
    var shortlogCheck = document.getElementById("shortlog_check");
    var shortlogTag = document.getElementById("shortlog_tag");
    var changepwdBtn = document.getElementById("changepwd_btn");
    var changepwdText = document.getElementById("changepwd");
    var changenumText = document.getElementById("changenum");

    var yi = document.getElementById("yi");
    var userNameEl = document.getElementById("user_name");
    var logoutBtn = document.getElementById("logout_btn");
    var er = document.getElementById("er");
    var san = document.getElementById("san");

    // 图形验证码配置
    var captchaImages = [
        "yanzhengma0.png", "yanzhengma1.png", "yanzhengma2.png", "yanzhengma3.png", "yanzhengma4.png",
        "yanzhengma5.png", "yanzhengma6.png", "yanzhengma7.png", "yanzhengma8.png", "yanzhengma9.png"
    ];
    var captchaAnswers = [
        "a8qb", "2y4u", "rftq", "j5pf", "oded",
        "plwz", "uv6f", "09yk", "4co9", "ux3s"
    ];
    var captchaIndex = 0;

    // 快捷登录动态码与倒计时状态
    var activeDynamicCode = "";
    var activeDynamicPhone = "";
    var countdownTimer = null;
    var redirectTimer = null;

    // 安全的存储读写工具（使用独立命名空间，不污染其他 localStorage 键）
    function getStoredUserPassword(uname) {
        try {
            return window.localStorage.getItem(USER_KEY_PREFIX + uname);
        } catch (err) {
            return null;
        }
    }

    function saveStoredUser(uname, pwd) {
        try {
            window.localStorage.setItem(USER_KEY_PREFIX + uname, pwd);
            return true;
        } catch (err) {
            return false;
        }
    }

    function saveSession(uname, remember) {
        try {
            window.sessionStorage.setItem(SESSION_KEY, uname);
            if (remember) {
                window.localStorage.setItem(SESSION_KEY, uname);
            } else {
                window.localStorage.removeItem(SESSION_KEY);
            }
        } catch (err) {
            // 隐私模式下忽略持久化失败
        }
    }

    function loadSession() {
        try {
            return window.sessionStorage.getItem(SESSION_KEY) || window.localStorage.getItem(SESSION_KEY);
        } catch (err) {
            return null;
        }
    }

    function clearSession() {
        try {
            window.sessionStorage.removeItem(SESSION_KEY);
            window.localStorage.removeItem(SESSION_KEY);
        } catch (err) {
            // 忽略异常
        }
    }

    // 统一表单提示输出（替代阻塞式 alert）
    function setMessage(el, text, type) {
        if (!el) {
            return;
        }
        el.textContent = text || "";
        el.classList.remove("is-error", "is-success");
        if (type === "error") {
            el.classList.add("is-error");
        } else if (type === "success") {
            el.classList.add("is-success");
        }
    }

    // 弹窗状态管理
    function closeAllModals() {
        if (redirectTimer) {
            clearTimeout(redirectTimer);
            redirectTimer = null;
        }
        if (maskReg) {
            maskReg.classList.remove("is-open");
        }
        if (maskLog) {
            maskLog.classList.remove("is-open");
        }
        document.body.style.overflow = "";
    }

    function openRegisterModal() {
        closeAllModals();
        setMessage(pTag, "", "");
        if (maskReg) {
            maskReg.classList.add("is-open");
            document.body.style.overflow = "hidden";
        }
        if (usernameInput) {
            usernameInput.focus();
        }
    }

    function switchLoginTab(mode) {
        var isCommon = mode !== "shortcut";
        if (commonTab && shortcutTab) {
            commonTab.classList.toggle("is-active", isCommon);
            commonTab.setAttribute("aria-selected", String(isCommon));
            shortcutTab.classList.toggle("is-active", !isCommon);
            shortcutTab.setAttribute("aria-selected", String(!isCommon));
        }
        if (commonLogForm && shortcutLogForm) {
            commonLogForm.hidden = !isCommon;
            shortcutLogForm.hidden = isCommon;
        }
        setMessage(comlogTag, "", "");
        setMessage(shortlogTag, "", "");
        if (isCommon && comlogUname) {
            comlogUname.focus();
        } else if (!isCommon && shortlogUname) {
            shortlogUname.focus();
        }
    }

    function openLoginModal(mode, prefillUser) {
        closeAllModals();
        if (maskLog) {
            maskLog.classList.add("is-open");
            document.body.style.overflow = "hidden";
        }
        switchLoginTab(mode || "common");
        if (prefillUser && comlogUname) {
            comlogUname.value = prefillUser;
            if (comlogPwd) {
                comlogPwd.focus();
            }
        }
    }

    // 触发打开/关闭弹窗事件
    if (registerBtn) {
        registerBtn.addEventListener("click", function (e) {
            e.preventDefault();
            openRegisterModal();
        });
    }
    if (loginBtn) {
        loginBtn.addEventListener("click", function (e) {
            e.preventDefault();
            openLoginModal("common");
        });
    }
    if (comRegisterLink) {
        comRegisterLink.addEventListener("click", function (e) {
            e.preventDefault();
            openRegisterModal();
        });
    }
    if (shortRegisterLink) {
        shortRegisterLink.addEventListener("click", function (e) {
            e.preventDefault();
            openRegisterModal();
        });
    }
    if (regToLoginLink) {
        regToLoginLink.addEventListener("click", function (e) {
            e.preventDefault();
            openLoginModal("common");
        });
    }
    if (closeRegBtn) {
        closeRegBtn.addEventListener("click", closeAllModals);
    }
    if (closeLogBtn) {
        closeLogBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            closeAllModals();
        });
    }

    // 点击遮罩关闭弹窗
    if (maskReg) {
        maskReg.addEventListener("click", function (e) {
            if (e.target === maskReg) {
                closeAllModals();
            }
        });
    }
    if (maskLog) {
        maskLog.addEventListener("click", function (e) {
            if (e.target === maskLog) {
                closeAllModals();
            }
        });
    }

    // Esc 键关闭弹窗
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            if ((maskReg && maskReg.classList.contains("is-open")) || (maskLog && maskLog.classList.contains("is-open"))) {
                closeAllModals();
            }
        }
    });

    // 登录 Tab 切换
    if (commonTab) {
        commonTab.addEventListener("click", function () {
            switchLoginTab("common");
        });
    }
    if (shortcutTab) {
        shortcutTab.addEventListener("click", function () {
            switchLoginTab("shortcut");
        });
    }

    // 切换注册图形验证码
    function nextCaptcha() {
        captchaIndex = (captchaIndex + 1) % captchaImages.length;
        if (captchaPic) {
            captchaPic.src = "images/" + captchaImages[captchaIndex];
        }
    }

    if (changeCaptchaBtn) {
        changeCaptchaBtn.addEventListener("click", nextCaptcha);
    }
    if (captchaPic) {
        captchaPic.addEventListener("click", nextCaptcha);
    }

    // 更新顶栏登录态（不再覆盖 #yi.innerHTML，完整保留 #hide 下拉菜单）
    function applyLoggedInUI(uname) {
        if (userNameEl) {
            userNameEl.textContent = "你好，" + uname;
        }
        if (yi) {
            yi.hidden = false;
        }
        if (er) {
            er.hidden = true;
        }
        if (san) {
            san.hidden = true;
        }
    }

    function applyLoggedOutUI() {
        if (userNameEl) {
            userNameEl.textContent = "";
        }
        if (yi) {
            yi.hidden = true;
            yi.classList.remove("is-open");
        }
        if (er) {
            er.hidden = false;
        }
        if (san) {
            san.hidden = false;
        }
    }

    // 顶栏已登录用户下拉菜单（150ms 延迟关闭 + 点击切换 + 真实退出登录）
    if (yi) {
        var userMenuTimer = null;

        yi.addEventListener("mouseenter", function () {
            if (userMenuTimer) {
                clearTimeout(userMenuTimer);
                userMenuTimer = null;
            }
            yi.classList.add("is-open");
            if (userNameEl) {
                userNameEl.setAttribute("aria-expanded", "true");
            }
        });

        yi.addEventListener("mouseleave", function () {
            userMenuTimer = setTimeout(function () {
                yi.classList.remove("is-open");
                if (userNameEl) {
                    userNameEl.setAttribute("aria-expanded", "false");
                }
            }, 150);
        });

        if (userNameEl) {
            userNameEl.addEventListener("click", function (e) {
                e.preventDefault();
                var open = yi.classList.toggle("is-open");
                userNameEl.setAttribute("aria-expanded", String(open));
            });
        }
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (e) {
            e.preventDefault();
            clearSession();
            applyLoggedOutUI();
        });
    }

    // 页面加载时恢复登录会话
    var savedUser = loadSession();
    if (savedUser) {
        applyLoggedInUI(savedUser);
    }

    function finishLogin(uname, msgEl, remember) {
        saveSession(uname, remember);
        applyLoggedInUI(uname);
        setMessage(msgEl, "登录成功，正在返回商城...", "success");
        redirectTimer = setTimeout(function () {
            closeAllModals();
        }, 1200);
    }

    // 1. 注册提交逻辑（修复全局 ishaving 永不重置 Bug）
    if (regForm) {
        regForm.addEventListener("submit", function (e) {
            e.preventDefault();

            var uname = usernameInput ? usernameInput.value.trim() : "";
            var pwd = passwordInput ? passwordInput.value : "";
            var repwd = repasswordInput ? repasswordInput.value : "";
            var captchaVal = checkInput ? checkInput.value.trim().toLowerCase() : "";

            if (!uname || !pwd || !repwd) {
                setMessage(pTag, "请完整填写账号与密码", "error");
                return;
            }

            if (getStoredUserPassword(uname) !== null) {
                setMessage(pTag, "该账号已注册，请更换账号或直接登录", "error");
                return;
            }

            if (pwd.length < 6) {
                setMessage(pTag, "密码长度至少为 6 位", "error");
                return;
            }

            if (pwd !== repwd) {
                setMessage(pTag, "两次输入的密码不一致", "error");
                return;
            }

            if (captchaVal !== captchaAnswers[captchaIndex].toLowerCase()) {
                setMessage(pTag, "验证码错误，请重新输入", "error");
                return;
            }

            if (!checkBox || !checkBox.checked) {
                setMessage(pTag, "请先阅读并同意联想的使用条款和隐私权政策", "error");
                return;
            }

            if (!saveStoredUser(uname, pwd)) {
                setMessage(pTag, "浏览器本地存储不可用，无法保存注册信息", "error");
                return;
            }

            setMessage(pTag, "注册成功，即将跳转至登录界面...", "success");
            regForm.reset();
            nextCaptcha();

            redirectTimer = setTimeout(function () {
                openLoginModal("common", uname);
            }, 1200);
        });
    }

    // 2. 普通登录提交逻辑
    if (commonLogForm) {
        commonLogForm.addEventListener("submit", function (e) {
            e.preventDefault();

            var uname = comlogUname ? comlogUname.value.trim() : "";
            var pwd = comlogPwd ? comlogPwd.value : "";

            if (!uname || !pwd) {
                setMessage(comlogTag, "请输入账号和密码", "error");
                return;
            }

            var storedPwd = getStoredUserPassword(uname);
            if (storedPwd === null) {
                setMessage(comlogTag, "账号不存在，请先点击下方“立即注册”", "error");
                return;
            }

            if (storedPwd !== pwd) {
                setMessage(comlogTag, "密码错误，请核对后重试", "error");
                return;
            }

            finishLogin(uname, comlogTag, Boolean(comlogCheck && comlogCheck.checked));
        });
    }

    // 3. 手机快捷登录与验证码倒计时（放宽号段 + 防连点叠加 + 真实校验动态码）
    function isValidPhone(num) {
        return /^1[3-9]\d{9}$/.test(num);
    }

    if (changepwdBtn) {
        changepwdBtn.addEventListener("click", function () {
            if (countdownTimer) {
                return;
            }

            var phone = shortlogUname ? shortlogUname.value.trim() : "";
            if (!isValidPhone(phone)) {
                setMessage(shortlogTag, "请输入正确的 11 位手机号码", "error");
                return;
            }

            activeDynamicCode = String(Math.floor(100000 + Math.random() * 900000));
            activeDynamicPhone = phone;
            setMessage(shortlogTag, "动态密码已发送（演示验证码：" + activeDynamicCode + "）", "success");

            var remain = 10;
            changepwdBtn.disabled = true;
            if (changenumText) {
                changenumText.textContent = String(remain);
            }
            if (changepwdText) {
                changepwdText.textContent = "秒后重新获取";
            }

            countdownTimer = setInterval(function () {
                remain -= 1;
                if (remain <= 0) {
                    clearInterval(countdownTimer);
                    countdownTimer = null;
                    changepwdBtn.disabled = false;
                    if (changenumText) {
                        changenumText.textContent = "";
                    }
                    if (changepwdText) {
                        changepwdText.textContent = "获取动态密码";
                    }
                    return;
                }
                if (changenumText) {
                    changenumText.textContent = String(remain);
                }
            }, 1000);
        });
    }

    if (shortcutLogForm) {
        shortcutLogForm.addEventListener("submit", function (e) {
            e.preventDefault();

            var phone = shortlogUname ? shortlogUname.value.trim() : "";
            var code = shortlogCode ? shortlogCode.value.trim() : "";

            if (!isValidPhone(phone)) {
                setMessage(shortlogTag, "请输入正确的 11 位手机号码", "error");
                return;
            }

            if (!code) {
                setMessage(shortlogTag, "请输入 6 位动态密码", "error");
                return;
            }

            if (!activeDynamicCode || activeDynamicPhone !== phone || code !== activeDynamicCode) {
                setMessage(shortlogTag, "动态密码错误或已失效，请重新获取", "error");
                return;
            }

            if (getStoredUserPassword(phone) === null) {
                setMessage(shortlogTag, "该手机号尚未注册，请先点击“立即注册”", "error");
                return;
            }

            activeDynamicCode = "";
            finishLogin(phone, shortlogTag, Boolean(shortlogCheck && shortlogCheck.checked));
        });
    }
})();
