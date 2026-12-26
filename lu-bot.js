(() => {
  if (document.getElementById("luBotLauncher")) return;

  const launcher = document.createElement("button");
  launcher.id = "luBotLauncher";
  launcher.type = "button";
  launcher.setAttribute("aria-label", "افتح مساعد LEVEL UP");
  launcher.innerHTML = '<img class="lu-support-image" src="lu-support-panel.png?v=2" alt="LU-BOT">';

  const chat = document.createElement("section");
  chat.id = "luBotChat";
  chat.setAttribute("aria-label", "محادثة LU-BOT");

  chat.innerHTML = `
    <header class="lu-head">
      <button class="lu-close" type="button" aria-label="إغلاق">×</button>
      <div class="lu-head-info">
        <strong>LU-BOT | LEVEL UP</strong>
        <small><i class="lu-online"></i> مساعد المتجر الذكي</small>
      </div>
      <div class="lu-avatar lu-hero-avatar">
        <img src="lu-support-panel.png?v=2" alt="LU-BOT">
      </div>
    </header>

    <div class="lu-messages" id="luMessages" aria-live="polite">
      <div class="lu-welcome">
        <div class="lu-welcome-avatar">
          <img src="lu-support-panel.png?v=2" alt="LU-BOT">
        </div>
        <div class="lu-message bot">
          💜 مرحباً بك في LEVEL UP
          <br>أنا LU-BOT، مساعدك في المتجر.
          <br>كيف أقدر أساعدك اليوم؟
        </div>
      </div>
    </div>

    <div class="lu-quick">
      <button type="button" data-question="بدي أشوف الألعاب">
        <span class="lu-card-icon">🎮</span>
        <strong>الألعاب</strong>
        <small>استعرض الألعاب</small>
      </button>
      <button type="button" data-question="بدي الاشتراكات">
        <span class="lu-card-icon">🎟️</span>
        <strong>الاشتراكات</strong>
        <small>Game Pass / PS Plus</small>
      </button>
      <button type="button" data-question="كيف أطلب؟">
        <span class="lu-card-icon">🛒</span>
        <strong>طريقة الطلب</strong>
        <small>خطوات الشراء</small>
      </button>
      <button type="button" data-question="بدي الدعم">
        <span class="lu-card-icon">🎧</span>
        <strong>الدعم</strong>
        <small>تواصل معنا</small>
      </button>
    </div>

    <form class="lu-input-area" id="luForm">
      <input id="luInput" placeholder="اكتب سؤالك هنا..." autocomplete="off">
      <button class="lu-send" type="submit" aria-label="إرسال">➤</button>
    </form>
  `;

  document.body.append(launcher, chat);

  const messages = chat.querySelector("#luMessages");
  const input = chat.querySelector("#luInput");

  function addMessage(text, type) {
    const item = document.createElement("div");
    item.className = "lu-message " + type;
    item.textContent = text;
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
  }


  async function send(value) {
    const question = value.trim();
    if (!question) return;

    addMessage(question, "user");
    input.value = "";

    const needsHuman = /موظف|الدعم|دعم|خدمة العملاء|التحدث مع شخص|احكي مع حدا|بدي أحكي مع/i.test(question);

    if (needsHuman) {
      addMessage("أكيد! 💜 رح أحوّلك مباشرة لفريق دعم LEVEL UP على واتساب.", "bot");

      const waMessage = "مرحباً LEVEL UP 💜، بدي مساعدة من فريق الدعم.\nرسالة العميل: " + question;
      const waUrl = "https://wa.me/962790984231?text=" + encodeURIComponent(waMessage);

      setTimeout(() => {
        window.location.href = waUrl;
      }, 700);

      return;
    }

    const sendButton = chat.querySelector(".lu-send");
    sendButton.disabled = true;
    sendButton.textContent = "...";

    const loading = document.createElement("div");
    loading.className = "lu-message bot";
    loading.textContent = "LU-BOT بجهزلك الإجابة... 💜";
    messages.appendChild(loading);
    messages.scrollTop = messages.scrollHeight;

    try {
      const response = await fetch(
        "https://miiuhfafabjwtiirirpk.supabase.co/functions/v1/lu-bot",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": "sb_publishable_bhRWwfsgSTnU0YB7xUWywA_6LiL5qPh"
          },
          body: JSON.stringify({
            message: question,
            context: ""
          })
        }
      );

      const data = await response.json();
      loading.remove();

      if (!response.ok || !data.reply) {
        throw new Error(data.error || "تعذر الحصول على رد من المساعد.");
      }

      addMessage(data.reply, "bot");

    } catch (error) {
      loading.remove();
      console.error("LU-BOT:", error);

      addMessage(
        "عذراً، صار عندي مشكلة بالاتصال حالياً. حاول مرة ثانية بعد شوي 💜",
        "bot"
      );

    } finally {
      sendButton.disabled = false;
      sendButton.textContent = "➤";
      input.focus();
    }
  }

  function openChat() {
    chat.classList.add("lu-open");
    launcher.classList.add("lu-hidden");
  }

  function closeChat() {
    chat.classList.remove("lu-open");
    launcher.classList.remove("lu-hidden");
  }

  launcher.addEventListener("click", openChat);
  chat.querySelector(".lu-close").addEventListener("click", closeChat);

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeChat();
  });

  chat.querySelector("#luForm").addEventListener("submit", e => {
    e.preventDefault();
    send(input.value);
  });

  chat.querySelectorAll("[data-question]").forEach(button => {
    button.addEventListener("click", () => send(button.dataset.question));
  });
})();
