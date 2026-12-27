(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const storageKey = "chat-plus-demo-v1";
  const defaults = {
    name: "آراد", username: "arad_n", coins: 18000, premiumUntil: 0, ownedStickers: [], avatarData: "",
    nameColor: "#342a1c", stories: [], saved: [], messages: [],
    conversations: [
      { id: "sara", name: "سارا محمدی", letter: "س", color: "", preview: "حتماً! توی گروه هم به بقیه می‌گم.", time: "۱۰:۲۷", unread: 2, online: true },
      { id: "friends", name: "رفقای قدیمی", letter: "ر", color: "avatar-blue", preview: "مانی: جمعه همگی آزادین؟", time: "دیروز", unread: 4, group: true },
      { id: "negar", name: "نگار احمدی", letter: "ن", color: "avatar-purple", preview: "عکس‌ها رو فرستادم 🌿", time: "دیروز", unread: 0 },
      { id: "design", name: "باشگاه طراحی", letter: "ب", color: "avatar-green", preview: "کیان: ایده‌ی خوبیه!", time: "سه‌شنبه", unread: 0, group: true },
      { id: "kian", name: "کیان رضایی", letter: "ک", color: "avatar-green", preview: "مرسی از پیشنهادت", time: "دوشنبه", unread: 0 }
    ],
    groups: [
      { id: "friends", name: "رفقای قدیمی", letter: "ر", color: "avatar-blue", preview: "مانی: جمعه همگی آزادین؟", members: 12, joined: true },
      { id: "design", name: "باشگاه طراحی", letter: "ب", color: "avatar-green", preview: "گپ درباره‌ی طرح‌های تازه", members: 86, joined: true },
      { id: "bookclub", name: "کتاب‌خون‌ها", letter: "ک", color: "avatar-purple", preview: "هر ماه یک کتاب، کلی گپ", members: 248, joined: false },
      { id: "travel", name: "سفر و ماجراجویی", letter: "س", color: "", preview: "تجربه‌ها و برنامه‌های سفر", members: 531, joined: false }
    ],
    visitors: [{ name: "سارا محمدی", letter: "س", color: "", when: "امروز، ۱۰:۲۰" }, { name: "مانی کریمی", letter: "م", color: "avatar-blue", when: "امروز، ۰۹:۴۵" }, { name: "نگار احمدی", letter: "ن", color: "avatar-purple", when: "دیروز" }]
  };
  let state = readState();
  let currentSection = "chats";
  let selectedConversation = "sara";
  let replyTo = "";

  function readState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (!saved || typeof saved !== "object") return structuredClone(defaults);
      return { ...structuredClone(defaults), ...saved,
        nameColor: typeof saved.nameColor === "string" && /^#[\da-f]{6}$/i.test(saved.nameColor) && saved.nameColor.toLowerCase() !== "#eef4f7" ? saved.nameColor : defaults.nameColor,
        conversations: Array.isArray(saved.conversations) ? saved.conversations : structuredClone(defaults.conversations),
        groups: Array.isArray(saved.groups) ? saved.groups : structuredClone(defaults.groups),
        visitors: Array.isArray(saved.visitors) ? saved.visitors : structuredClone(defaults.visitors),
        stories: Array.isArray(saved.stories) ? saved.stories : [],
        messages: Array.isArray(saved.messages) ? saved.messages : [],
        saved: Array.isArray(saved.saved) ? saved.saved : [],
        ownedStickers: Array.isArray(saved.ownedStickers) ? saved.ownedStickers : []
      };
    } catch { return structuredClone(defaults); }
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { toast("ذخیره‌سازی در این مرورگر در دسترس نیست.", "error"); }
  }
  function faNumber(value) { return Number(value).toLocaleString("fa-IR"); }
  function escapeHTML(value) { return String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]); }
  function toast(message, type = "") {
    const node = document.createElement("div");
    node.className = `toast ${type}`; node.textContent = message;
    $("#toast-region").append(node); window.setTimeout(() => node.remove(), 3200);
  }
  function updateHeader() {
    $("#coin-count").textContent = faNumber(state.coins);
    $("#coin-count-top").textContent = faNumber(state.coins);
    $("#coin-count-hero").textContent = faNumber(state.coins);
    $("#conversation-count").textContent = faNumber(state.conversations.length);
    const decorations = `${state.ownedStickers.join(" ")}${Date.now() < state.premiumUntil ? " 🔵" : ""}`;
    $("#account-name").innerHTML = `${escapeHTML(state.name)} ${escapeHTML(decorations)}`;
    $("#top-user").innerHTML = `${escapeHTML(state.name)} ${escapeHTML(decorations)}`;
    $("#account-name").style.color = /^#[\da-f]{6}$/i.test(state.nameColor) ? state.nameColor : defaults.nameColor;
    $$(".avatar-me").forEach(avatar => {
      avatar.innerHTML = state.avatarData ? `<img src="${escapeHTML(state.avatarData)}" alt="">` : escapeHTML(state.name[0] || "آ");
    });
  }
  function avatarMarkup(item, extra = "") {
    const content = item.avatarData ? `<img src="${escapeHTML(item.avatarData)}" alt="">` : escapeHTML(item.letter || item.name?.[0] || "?");
    return `<span class="avatar ${item.color || ""} ${extra}">${content}</span>`;
  }
  function renderConversationList() {
    const list = $("#conversation-list");
    const query = $("#search-input").value.trim().toLocaleLowerCase("fa");
    let rows = [];
    if (currentSection === "chats" || currentSection === "private") {
      rows = state.conversations.filter(item => (currentSection !== "private" || !item.group) && `${item.name} ${item.preview}`.toLocaleLowerCase("fa").includes(query));
      $("#list-title").textContent = currentSection === "private" ? "پیام‌های خصوصی" : "گفت‌وگوهای من";
      $("#section-tools").innerHTML = "";
      list.innerHTML = rows.length ? rows.map(item => `<button class="conversation ${item.id === selectedConversation ? "selected" : ""}" data-conversation="${escapeHTML(item.id)}">${avatarMarkup(item)}<span class="conversation-copy"><span class="conversation-top"><strong>${escapeHTML(item.name)}</strong><time>${escapeHTML(item.time)}</time></span><span class="conversation-bottom"><span>${escapeHTML(item.preview)}</span>${item.unread ? `<b class="unread">${faNumber(item.unread)}</b>` : ""}</span></span></button>`).join("") : `<div class="list-empty"><strong>چتی پیدا نشد</strong>عبارت دیگری را جست‌وجو کن.</div>`;
      $$(".conversation", list).forEach(button => button.addEventListener("click", () => selectConversation(button.dataset.conversation)));
    } else if (currentSection === "groups" || currentSection === "discover") {
      const joinedOnly = currentSection === "groups";
      rows = state.groups.filter(item => (joinedOnly ? item.joined : !item.joined) && `${item.name} ${item.preview}`.toLocaleLowerCase("fa").includes(query));
      $("#list-title").textContent = joinedOnly ? "گروه‌های من" : "گپ‌های تازه";
      $("#section-tools").innerHTML = `<button class="tool-chip" data-action="create-room">＋ ساخت گفت‌وگو · ۱۵۰٬۰۰۰ سکه</button><button class="tool-chip" data-action="create-channel">▤ ساخت کانال · ۲۰٬۰۰۰ سکه</button>`;
      list.innerHTML = rows.length ? rows.map(item => `<button class="conversation" data-group="${escapeHTML(item.id)}">${avatarMarkup(item)}<span class="conversation-copy"><span class="conversation-top"><strong>${escapeHTML(item.name)}</strong><time>${faNumber(item.members)} عضو</time></span><span class="conversation-bottom"><span>${escapeHTML(item.preview)}</span>${joinedOnly ? "" : '<b class="unread">پیوستن</b>'}</span></span></button>`).join("") : `<div class="list-empty"><strong>${joinedOnly ? "هنوز عضو گروهی نیستی" : "پیشنهاد تازه‌ای نداریم"}</strong>${joinedOnly ? "از بخش پیشنهادی یک گپ پیدا کن." : "بعداً دوباره سر بزن."}</div>`;
      $$("[data-group]", list).forEach(button => button.addEventListener("click", () => openGroup(button.dataset.group)));
      $$("[data-action]", $("#section-tools")).forEach(button => button.addEventListener("click", () => showCreateDialog(button.dataset.action)));
    } else {
      $("#list-title").textContent = "بازدیدهای اخیر";
      $("#section-tools").innerHTML = `<span class="tool-chip">بازدید پروفایل‌ها</span>`;
      rows = state.visitors.filter(item => `${item.name} ${item.when}`.toLocaleLowerCase("fa").includes(query));
      list.innerHTML = rows.length ? rows.map(item => `<button class="conversation" data-visitor="${escapeHTML(item.name)}">${avatarMarkup(item)}<span class="conversation-copy"><span class="conversation-top"><strong>${escapeHTML(item.name)}</strong><time>پروفایل</time></span><span class="conversation-bottom"><span>${escapeHTML(item.when)}</span></span></span></button>`).join("") : `<div class="list-empty"><strong>بازدیدی ثبت نشده</strong>این فهرست در نسخه‌ی نمایشی نمونه است.</div>`;
      $$("[data-visitor]", list).forEach(button => button.addEventListener("click", () => showProfile(button.dataset.visitor)));
    }
    $$(".nav-item[data-section], .mobile-nav [data-section]").forEach(button => button.classList.toggle("active", button.dataset.section === currentSection));
    $$(".mobile-nav button").forEach(button => button.classList.toggle("active", button.dataset.section === currentSection));
  }
  function renderMessages() {
    const conversation = state.conversations.find(item => item.id === selectedConversation);
    if (conversation) {
      $("#chat-title").textContent = conversation.name;
      $("#chat-avatar").textContent = conversation.letter;
      $("#chat-avatar").className = `avatar avatar-chat ${conversation.color || ""}`;
      $("#chat-status").innerHTML = conversation.online ? '<span class="online-dot"></span>آنلاین' : "گفت‌وگوی نمایشی";
    }
    const messages = state.messages.filter(item => item.conversationId === selectedConversation);
    const target = $("#messages");
    if (selectedConversation === "sara" && !messages.length) {
      target.innerHTML = `<div class="day-divider"><span>امروز</span></div>
        <div class="message-row"><span class="message-avatar">س</span><div class="message received"><p>سلام! بالاخره چت پلاس رو پیدا کردی 😊</p><time>۱۰:۲۴</time><button class="reply-button" title="پاسخ">↩</button></div></div>
        <div class="message-row mine"><div class="message sent"><p>آره، ظاهرش خیلی قشنگه! ✨</p><time>۱۰:۲۵ <b>✓✓</b></time><button class="reply-button" title="پاسخ">↩</button></div></div>
        <div class="message-row"><span class="message-avatar">س</span><div class="message received"><p>بیا برای آخر هفته یه برنامه بچینیم.</p><time>۱۰:۲۶</time><button class="reply-button" title="پاسخ">↩</button></div></div>
        <div class="message-row mine"><div class="message sent"><p>حتماً! توی گروه هم به بقیه می‌گم.</p><time>۱۰:۲۷ <b>✓✓</b></time><button class="reply-button" title="پاسخ">↩</button></div></div>`;
    } else {
      target.innerHTML = `<div class="day-divider"><span>امروز</span></div>${messages.map(item => `<div class="message-row ${item.mine ? "mine" : ""}">${item.mine ? "" : `<span class="message-avatar">${escapeHTML(conversation?.letter || "گ")}</span>`}<div class="message ${item.mine ? "sent" : "received"}">${item.reply ? `<small class="form-note">↪ ${escapeHTML(item.reply)}</small>` : ""}<p>${escapeHTML(item.text)}</p><time>${escapeHTML(item.time)} ${item.mine ? "<b>✓✓</b>" : ""}</time><button class="reply-button" title="پاسخ">↩</button></div></div>`).join("") || `<div class="list-empty">هنوز پیامی نیست؛ شروع‌کننده‌ی گفت‌وگو باش.</div>`}`;
    }
    $$(".reply-button", target).forEach(button => button.addEventListener("click", () => {
      const text = button.closest(".message").querySelector("p")?.textContent || "";
      replyTo = text; $("#reply-preview span").textContent = `پاسخ به: ${text.slice(0, 70)}`; $("#reply-preview").hidden = false; $("#message-input").focus();
    }));
    target.scrollTop = target.scrollHeight;
  }
  function renderStories() {
    const latest = state.stories.at(-1);
    const empty = $("#story-empty");
    const preview = $("#story-latest");
    const addButton = $("#add-story");
    addButton.innerHTML = `<span class="story-plus">${latest ? "✓" : "+"}</span><span>${latest ? `استوری من (${faNumber(state.stories.length)})` : "استوری من"}</span>`;
    if (!latest) {
      empty.hidden = false;
      preview.hidden = true;
      preview.replaceChildren();
      return;
    }
    empty.hidden = true;
    preview.hidden = false;
    if (latest.media && latest.mediaType?.startsWith("video/")) {
      preview.innerHTML = `<video controls playsinline src="${escapeHTML(latest.media)}"></video><p>${escapeHTML(latest.text || "")}</p>`;
    } else if (latest.media) {
      preview.innerHTML = `<img src="${escapeHTML(latest.media)}" alt="آخرین استوری"><p>${escapeHTML(latest.text || "")}</p>`;
    } else {
      preview.textContent = latest.text;
    }
  }
  function selectConversation(id) {
    selectedConversation = id;
    const row = state.conversations.find(item => item.id === id);
    if (row) row.unread = 0;
    $(".content-grid").classList.add("show-chat");
    save(); renderConversationList(); renderMessages();
    if (window.innerWidth < 720) $("#chat-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function setSection(section) {
    currentSection = section;
    const titles = { chats: "گفت‌وگوهای من", private: "پیام‌های خصوصی", groups: "گروه‌های من", discover: "گپ‌های پیشنهادی", visitors: "بازدیدهای پروفایل" };
    $("#page-title").textContent = "چت پلاس";
    $("#page-subtitle").textContent = "پیام‌رسان سکه‌ای";
    $("#list-title").textContent = titles[section] || titles.chats;
    $(".content-grid").classList.remove("show-chat");
    renderConversationList();
  }
  function openDialog(content) {
    $("#dialog-content").innerHTML = `<div class="dialog-content">${content}</div>`;
    $("#app-dialog").showModal();
  }
  function closeDialog() { $("#app-dialog").close(); }
  function spend(amount, successMessage) {
    if (state.coins < amount) { toast("سکه‌ی کافی نداری؛ از بازی‌ها سکه جمع کن.", "error"); return false; }
    state.coins -= amount; save(); updateHeader(); toast(successMessage, "success"); return true;
  }
  function openWallet() {
    openDialog(`<h2>کیف پول سکه</h2><p>موجودی نمایشی تو: <b>${faNumber(state.coins)} سکه</b>. خرید واقعی در این نسخه فعال نیست.</p>
      <div class="dialog-card game-card"><span>سکه‌ی بیشتر می‌خوای؟<small>از بخش بازی‌ها سکه‌ی آزمایشی بگیر.</small></span><button class="primary-button" data-dialog-action="games">رفتن به بازی‌ها</button></div>
      <p class="form-note">هزینه‌های گفت‌وگو و امکانات فقط در همین مرورگر شبیه‌سازی می‌شوند؛ هیچ پرداختی انجام نمی‌شود.</p>`);
  }
  function showPremium() {
    const plans = [["یک‌ماهه", "۵٬۰۰۰", 5000, 30], ["سه‌ماهه", "۷٬۰۰۰", 7000, 90], ["دوازده‌ماهه", "۱۰٬۰۰۰", 10000, 365]];
    openDialog(`<h2>چت پلاس پرمیوم ✦</h2><p>امکانات بیشتر برای پروفایل و استوری‌ها؛ خرید در این پیش‌نمایش با سکه‌ی آزمایشی انجام می‌شود.</p>
      ${plans.map(([name, label, cost, days]) => `<div class="dialog-card plan-row"><span class="coin-icon">✦</span><div><strong>پرمیوم ${name}</strong><small>تیک آبی، استوری بیشتر و رنگ نام · ساخت GIF</small></div><button class="primary-button" data-premium="${cost}" data-days="${days}">خرید · ${label}</button></div>`).join("")}
      <p class="form-note">موجودی فعلی: ${faNumber(state.coins)} سکه. امکانات پرمیوم نمایشی‌اند.</p>`);
    $$("[data-premium]").forEach(button => button.addEventListener("click", () => {
      const cost = Number(button.dataset.premium);
      if (spend(cost, "پرمیوم آزمایشی فعال شد.")) { state.premiumUntil = Math.max(Date.now(), state.premiumUntil) + Number(button.dataset.days) * 86400000; save(); updateHeader(); closeDialog(); }
    }));
  }
  function openProfileEditor() {
    openDialog(`<h2>پروفایل من</h2><p>نمایش و تنظیمات نمایشی حساب</p>
      <div class="dialog-card profile-preview">${avatarMarkup({ letter: state.name[0] || "آ", color: "avatar-me" })}<div><strong style="color:${escapeHTML(state.nameColor)}">${escapeHTML(state.name)} ${Date.now() < state.premiumUntil ? "✓" : ""}</strong><small>@${escapeHTML(state.username)}</small></div></div>
      <label class="form-field">عکس پروفایل<input id="edit-avatar" type="file" accept="image/*"></label>
      <label class="form-field">نام نمایشی<input id="edit-name" maxlength="24" value="${escapeHTML(state.name)}"></label>
      <label class="form-field">نام کاربری<input id="edit-username" maxlength="24" value="${escapeHTML(state.username)}" dir="ltr"></label>
      <label class="form-field setting-row"><span>رنگ نام ${Date.now() < state.premiumUntil ? "" : "(ویژه‌ی پرمیوم)"}</span><input id="edit-color" type="color" value="${escapeHTML(state.nameColor)}" ${Date.now() < state.premiumUntil ? "" : "disabled"}></label>
      <div class="dialog-actions"><button class="primary-button" data-dialog-action="save-profile">ذخیره تغییرات</button><button class="secondary-button" data-dialog-action="stickers">استیکر نام</button><button class="secondary-button" data-dialog-action="premium">خرید پرمیوم</button><button class="secondary-button" data-dialog-action="password">تغییر رمز عبور</button></div>
      <p class="form-note">برای ورود امن و تغییر رمز واقعی، سرویس احراز هویت سمت‌سرور لازم است؛ این نمونه رمز ذخیره نمی‌کند.</p>`);
    $("#edit-avatar").addEventListener("change", event => {
      const file = event.target.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/") || file.size > 700 * 1024) { toast("عکس باید تصویر و کوچک‌تر از ۷۰۰ کیلوبایت باشد.", "error"); event.target.value = ""; return; }
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        if (typeof reader.result !== "string") { toast("خواندن عکس انجام نشد.", "error"); return; }
        state.avatarData = reader.result; save(); updateHeader(); closeDialog(); openProfileEditor(); toast("عکس پروفایل در همین مرورگر ذخیره شد.", "success");
      });
      reader.addEventListener("error", () => toast("خواندن عکس انجام نشد.", "error"));
      reader.readAsDataURL(file);
    });
  }
  function showStickerShop() {
    const stickers = [["👹", "۲٬۰۰۰", 2000], ["☠️", "۳٬۰۰۰", 3000]];
    openDialog(`<h2>استیکر کنار نام</h2><p>استیکر خریداری‌شده کنار نام نمایشی‌ات نشان داده می‌شود. پرداخت فقط با سکه‌ی آزمایشی است.</p>
      ${stickers.map(([emoji, costLabel, cost]) => `<div class="dialog-card plan-row"><strong class="name-sticker">${emoji}</strong><div><strong>استیکر ویژه</strong><small>${state.ownedStickers.includes(emoji) ? "خریداری‌شده" : `${costLabel} سکه`}</small></div><button class="primary-button" data-sticker="${emoji}" data-cost="${cost}" ${state.ownedStickers.includes(emoji) ? "disabled" : ""}>${state.ownedStickers.includes(emoji) ? "خریداری شد" : "خرید"}</button></div>`).join("")}`);
    $$("[data-sticker]").forEach(button => button.addEventListener("click", () => {
      if (spend(Number(button.dataset.cost), "استیکر به نامت اضافه شد.")) {
        state.ownedStickers.push(button.dataset.sticker); save(); updateHeader(); showStickerShop();
      }
    }));
  }
  function showProfile(name = state.name) {
    const isMe = name === state.name;
    openDialog(`<h2>پروفایل ${isMe ? "من" : escapeHTML(name)}</h2><p>پروفایل نمونه‌ی چت پلاس</p><div class="dialog-card profile-preview">${avatarMarkup({ name, letter: name[0], color: isMe ? "avatar-me" : "", avatarData: isMe ? state.avatarData : "" })}<div><strong>${escapeHTML(name)} ${isMe ? escapeHTML(state.ownedStickers.join(" ")) : ""} ${isMe && Date.now() < state.premiumUntil ? "🔵" : ""}</strong><small>${isMe ? `@${escapeHTML(state.username)}` : "عضو چت پلاس"}</small></div></div>
      <div class="dialog-actions">${isMe ? '<button class="primary-button" data-dialog-action="edit-profile">ویرایش پروفایل</button>' : '<button class="primary-button" data-dialog-action="start-chat">ارسال پیام</button>'}<button class="secondary-button" data-dialog-action="stories">افزودن استوری</button>${isMe ? '<button class="secondary-button" data-dialog-action="stickers">استیکر نام</button>' : ""}</div>
      ${isMe ? '<p class="form-note">داستان‌ها، عکس پروفایل و تنظیمات خصوصی در این نسخه نمایشی هستند.</p>' : ""}`);
  }
  function showSaved() {
    const saved = state.saved;
    openDialog(`<h2>پیام‌های ذخیره‌شده</h2><p>یادداشت‌های شخصی تو، فقط در همین مرورگر</p>${saved.length ? saved.map((text, index) => `<div class="dialog-card plan-row"><div><strong>${escapeHTML(text)}</strong><small>ذخیره‌شده در این دستگاه</small></div><button class="secondary-button" data-remove-saved="${index}">حذف</button></div>`).join("") : '<div class="list-empty">هنوز پیامی ذخیره نکردی. از منوی پیام‌ها ذخیره کن.</div>'}`);
    $$("[data-remove-saved]").forEach(button => button.addEventListener("click", () => { state.saved.splice(Number(button.dataset.removeSaved), 1); save(); showSaved(); }));
  }
  function showGames() {
    openDialog(`<h2>بازی کن، سکه بگیر 🎮</h2><p>بازی‌های سبک نمایشی؛ پاداش هر بازی فقط یک‌بار در هر روز به کیف پول اضافه می‌شود.</p>
      ${[["quiz", "چیستان روز", "۴۰۰ سکه"], ["memory", "حافظه‌ی تصویری", "۳۰۰ سکه"], ["lucky", "گردونه‌ی شانس", "۲۰۰ سکه"]].map(([id, name, reward]) => `<div class="dialog-card game-card"><span>${name}<small>پاداش: ${reward}</small></span><button class="primary-button" data-game="${id}">بازی</button></div>`).join("")}
      <p class="form-note">پاداش‌ها برای سرگرمی در نمونه هستند و ارزش مالی ندارند.</p>`);
    $$("[data-game]").forEach(button => button.addEventListener("click", () => {
      const id = button.dataset.game; const dailyKey = `chat-plus-game-${id}-${new Date().toISOString().slice(0, 10)}`;
      if (localStorage.getItem(dailyKey)) { toast("این بازی را امروز انجام داده‌ای.", "error"); return; }
      if (id === "quiz" && !window.confirm("چیستان: هرچه بیشتر از آن برداری، بزرگ‌تر می‌شود. چیست؟\n\nپاسخ: چاله")) { toast("جواب درست نبود؛ دوباره فردا امتحان کن."); return; }
      localStorage.setItem(dailyKey, "1"); const rewards = { quiz: 400, memory: 300, lucky: 200 };
      if (id !== "quiz") window.alert(id === "memory" ? "سه شکل مشابه را پیدا کردی! آفرین." : "گردونه ایستاد؛ جایزه‌ی امروزت آماده‌ست!");
      state.coins += rewards[id]; save(); updateHeader(); toast(`${faNumber(rewards[id])} سکه گرفتی!`, "success");
    }));
  }
  function showCreateDialog(kind) {
    const channel = kind === "create-channel";
    const cost = channel ? 20000 : 150000;
    openDialog(`<h2>${channel ? "ساخت کانال" : "ساخت گفت‌وگوی جدید"}</h2><p>هزینه‌ی نمایشی: <b>${faNumber(cost)} سکه</b>. برای ایجاد، نام و توضیح را وارد کن.</p>
      <label class="form-field">نام<input id="new-group-name" maxlength="36" placeholder="${channel ? "مثلاً خبرهای روز" : "مثلاً دورهمی دوستان"}"></label>
      <label class="form-field">توضیح<input id="new-group-desc" maxlength="80" placeholder="موضوع این فضا چیه؟"></label>
      ${Date.now() < state.premiumUntil ? '<label class="form-field setting-row"><span>رنگ کانال</span><input id="channel-color" type="color" value="#59d6b1"></label>' : ""}
      <div class="dialog-actions"><button class="primary-button" data-create-submit="${kind}">ایجاد با ${faNumber(cost)} سکه</button></div>
      <p class="form-note">پرداخت واقعی یا ایجاد فضای عمومی در سرور در نسخه‌ی نمایشی انجام نمی‌شود.</p>`);
    $("[data-create-submit]")?.addEventListener("click", () => {
      const name = $("#new-group-name").value.trim();
      if (name.length < 3) { toast("نام باید دست‌کم ۳ نویسه داشته باشد.", "error"); return; }
      if (!spend(cost, channel ? "کانال نمایشی ساخته شد." : "گفت‌وگوی نمایشی ساخته شد.")) return;
      const id = `custom-${Date.now()}`;
      state.groups.unshift({ id, name, letter: name[0], color: "avatar-blue", preview: $("#new-group-desc").value.trim() || "فضای گفت‌وگوی تازه", members: 1, joined: true });
      state.conversations.unshift({ id, name, letter: name[0], color: "avatar-blue", preview: "فضا آماده‌ی گفت‌وگوست", time: "همین الان", unread: 0, group: true });
      save(); closeDialog(); setSection("groups"); toast("در نسخه‌ی نمایشی فقط به فهرست همین مرورگر اضافه شد.");
    });
  }
  function openGroup(id) {
    const item = state.groups.find(group => group.id === id);
    if (!item) return;
    if (!item.joined) {
      openDialog(`<h2>${escapeHTML(item.name)}</h2><p>${escapeHTML(item.preview)}</p><div class="dialog-card plan-row">${avatarMarkup(item)}<div><strong>${faNumber(item.members)} عضو</strong><small>گروه پیشنهادی برای تو</small></div></div><div class="dialog-actions"><button class="primary-button" data-join="${escapeHTML(id)}">پیوستن به گپ</button></div><p class="form-note">پیوستن در این نسخه محلی و آزمایشی است.</p>`);
      $("[data-join]")?.addEventListener("click", () => {
        item.joined = true;
        if (!state.conversations.some(conversation => conversation.id === id)) state.conversations.unshift({ id, name: item.name, letter: item.letter, color: item.color, preview: item.preview, time: "همین الان", unread: 0, group: true });
        save(); selectedConversation = id; closeDialog(); setSection("groups"); renderMessages(); toast("به گپ پیوستی.", "success");
      });
      return;
    }
    selectedConversation = id;
    setSection("chats");
    $(".content-grid").classList.add("show-chat");
    renderMessages();
    if (window.innerWidth < 720) $("#chat-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function submitMessage(text) {
    const content = text.trim();
    if (!content) return;
    const conversation = state.conversations.find(item => item.id === selectedConversation);
    if (!conversation) { toast("اول یک گفت‌وگو را انتخاب کن.", "error"); return; }
    state.messages.push({ id: Date.now(), conversationId: selectedConversation, text: content, mine: true, time: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }), reply: replyTo });
    conversation.preview = content; conversation.time = "همین الان"; replyTo = ""; $("#reply-preview").hidden = true; save(); renderConversationList(); renderMessages();
  }
  function startNewChat() {
    openDialog(`<h2>گفت‌وگوی تازه</h2><p>برای نسخه‌ی نمایشی، یک دوست از فهرست انتخاب کن.</p>${["سارا محمدی", "مانی کریمی", "نگار احمدی", "کیان رضایی"].map((name, index) => `<div class="dialog-card plan-row"><span class="avatar ${["","avatar-blue","avatar-purple","avatar-green"][index]}">${name[0]}</span><div><strong>${name}</strong><small>عضو چت پلاس</small></div><button class="primary-button" data-start-chat="${index}">پیام</button></div>`).join("")}`);
    $$("[data-start-chat]").forEach(button => button.addEventListener("click", () => {
      const names = ["سارا محمدی", "مانی کریمی", "نگار احمدی", "کیان رضایی"];
      const ids = ["sara", "mani", "negar", "kian"];
      const colors = ["", "avatar-blue", "avatar-purple", "avatar-green"];
      const index = Number(button.dataset.startChat); let row = state.conversations.find(item => item.id === ids[index]);
      if (!row) { row = { id: ids[index], name: names[index], letter: names[index][0], color: colors[index], preview: "گفت‌وگوی تازه", time: "همین الان", unread: 0 }; state.conversations.unshift(row); }
      selectedConversation = row.id; save(); closeDialog(); setSection("chats"); renderMessages();
    }));
  }
  function addStory() {
    const max = Date.now() < state.premiumUntil ? 10 : 2;
    if (state.stories.length >= max) { toast(Date.now() < state.premiumUntil ? "به سقف استوری‌های نمایشی رسیدی." : "برای بیشتر از ۲ استوری، پرمیوم بگیر.", "error"); openDialog(`<h2>استوری بیشتر می‌خوای؟</h2><p>با پرمیوم می‌توانی سقف استوری‌های نمونه را افزایش بدهی.</p><button class="primary-button" data-dialog-action="premium">دیدن پلن‌ها</button>`); return; }
    openDialog(`<h2>استوری تازه</h2><p>برای این نسخه، استوری متنی یا عکس/ویدیو انتخاب کن.</p><label class="form-field">متن استوری<input id="story-text" maxlength="120" placeholder="امروزت چطور می‌گذره؟"></label><label class="form-field">عکس یا ویدیو<input id="story-file" type="file" accept="image/*,video/*"></label><button class="primary-button" data-story-submit>انتشار استوری</button>`);
    $("[data-story-submit]")?.addEventListener("click", () => {
      const text = $("#story-text").value.trim(); const file = $("#story-file").files[0];
      if (!text && !file) { toast("متن یا یک عکس/ویدیو انتخاب کن.", "error"); return; }
      if (file && (!file.type.startsWith("image/") && !file.type.startsWith("video/") || file.size > 700 * 1024)) {
        toast("فقط عکس یا ویدیوی کوچک‌تر از ۷۰۰ کیلوبایت پذیرفته می‌شود.", "error"); return;
      }
      const publish = media => {
        state.stories.push({ text: text || "", media, mediaType: file?.type || "", at: Date.now() });
        save(); closeDialog(); renderStories(); toast("استوری روی همین دستگاه ذخیره شد.", "success");
      };
      if (!file) { publish(""); return; }
      const reader = new FileReader();
      reader.addEventListener("load", () => typeof reader.result === "string" ? publish(reader.result) : toast("خواندن فایل انجام نشد.", "error"));
      reader.addEventListener("error", () => toast("خواندن فایل انجام نشد.", "error"));
      reader.readAsDataURL(file);
    });
  }
  function handleDialogAction(action) {
    if (action === "premium") showPremium();
    if (action === "games") showGames();
    if (action === "stickers") showStickerShop();
    if (action === "edit-profile") openProfileEditor();
    if (action === "save-profile") {
      const name = $("#edit-name").value.trim(), username = $("#edit-username").value.trim();
      if (name.length < 2) { toast("نام باید دست‌کم ۲ نویسه داشته باشد.", "error"); return; }
      if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) { toast("نام کاربری باید ۳ تا ۲۴ نویسه و فقط شامل حروف انگلیسی، عدد یا _ باشد.", "error"); return; }
      const names = JSON.parse(localStorage.getItem("chat-plus-usernames") || "[]");
      if (username !== state.username && names.includes(username.toLowerCase())) { toast("این نام کاربری قبلاً استفاده شده است.", "error"); return; }
      if (username !== state.username) { names.push(username.toLowerCase()); localStorage.setItem("chat-plus-usernames", JSON.stringify(names)); }
      state.name = name; state.username = username;
      if (Date.now() < state.premiumUntil && $("#edit-color")) state.nameColor = $("#edit-color").value;
      save(); updateHeader(); closeDialog(); toast("پروفایل نمایشی ذخیره شد.", "success");
    }
    if (action === "password") { openDialog(`<h2>تغییر رمز عبور</h2><p>در نسخه‌ی آنلاین واقعی این کار باید از مسیر احراز هویت امن انجام شود. برای جلوگیری از ذخیره‌ی ناامن، تغییر رمز در پیش‌نمایش فعال نیست.</p>`); }
    if (action === "stories") { closeDialog(); addStory(); }
    if (action === "start-chat") { closeDialog(); startNewChat(); }
  }
  function initialize() {
    updateHeader(); renderConversationList(); renderMessages(); renderStories();
    $$(".nav-item[data-section], .mobile-nav [data-section]").forEach(button => button.addEventListener("click", () => setSection(button.dataset.section)));
    $$("[data-action='profile']").forEach(button => button.addEventListener("click", openProfileEditor));
    $$("[data-action='games']").forEach(button => button.addEventListener("click", showGames));
    $$("[data-action='premium']").forEach(button => button.addEventListener("click", showPremium));
    $$("[data-open='wallet']").forEach(button => button.addEventListener("click", openWallet));
    $$("[data-open='profile']").forEach(button => button.addEventListener("click", () => openProfileEditor()));
    $("#search-input").addEventListener("input", renderConversationList);
    $("#message-form").addEventListener("submit", event => { event.preventDefault(); submitMessage($("#message-input").value); $("#message-input").value = ""; });
    $("#reply-preview button").addEventListener("click", () => { replyTo = ""; $("#reply-preview").hidden = true; });
    $("#new-chat").addEventListener("click", startNewChat);
    $("#add-story").addEventListener("click", addStory);
    $$("[data-story]").forEach(button => button.addEventListener("click", () => toast(`استوری نمونه‌ی ${button.dataset.story} · نمایش عمومی در نسخه‌ی واقعی نیاز به سرور دارد.`)));
    $("#attach-button").addEventListener("click", () => $("#file-input").click());
    $("#file-input").addEventListener("change", event => { const file = event.target.files[0]; if (file) toast(`«${file.name}» انتخاب شد؛ ارسال رسانه در این نمونه فعال نیست.`); event.target.value = ""; });
    $("#voice-button").addEventListener("click", () => toast("ارسال ویس به سرور نیاز دارد و در این پیش‌نمایش فعال نیست."));
    $("#saved-button").addEventListener("click", showSaved);
    $("#chat-more").addEventListener("click", () => openDialog(`<h2>گزینه‌های گفت‌وگو</h2><p>ابزارهای نمایشی برای همین دستگاه</p><div class="dialog-actions"><button class="primary-button" data-dialog-action="saved">پیام‌های ذخیره‌شده</button><button class="secondary-button" data-dialog-action="profile">مشاهده‌ی پروفایل</button><button class="secondary-button" data-dialog-action="password">تغییر رمز عبور</button></div>`));
    $("#logout").addEventListener("click", () => openDialog(`<h2>خروج از حساب؟</h2><p>این نسخه حساب امن سمت‌سرور ندارد؛ با خروج، نمایشی از ورود دوباره نشان داده می‌شود.</p><div class="dialog-actions"><button class="primary-button" data-dialog-action="logout">خروج</button><button class="secondary-button" onclick="document.getElementById('app-dialog').close()">ماندن</button></div>`));
    $("#account-menu").addEventListener("click", () => showProfile());
    $("#app-dialog").addEventListener("click", event => { if (event.target === $("#app-dialog")) closeDialog(); });
    $("#dialog-content").addEventListener("click", event => {
      const action = event.target.closest("[data-dialog-action]")?.dataset.dialogAction;
      if (action === "saved") showSaved();
      else if (action === "profile") showProfile();
      else if (action === "logout") { closeDialog(); openDialog(`<h2>برای ورود دوباره آماده‌ای؟</h2><p>حساب نمایشی همین مرورگر فعال می‌شود. رمز یا کد ورود واقعی اینجا ذخیره نمی‌شود.</p><button class="primary-button" data-dialog-action="login">ورود دوباره</button>`); }
      else if (action === "login") { closeDialog(); toast("خوش برگشتی!", "success"); }
      else if (action) handleDialogAction(action);
    });
  }
  initialize();
})();
