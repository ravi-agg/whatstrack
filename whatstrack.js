/**
 * WhatsTrack — Client-Side Click-to-WhatsApp Link, QR & Attribution Engine
 */

(function () {
  "use strict";

  const waPhone = document.getElementById("waPhone");
  const waBrand = document.getElementById("waBrand");
  const waBaseMsg = document.getElementById("waBaseMsg");
  const channelsBox = document.getElementById("channelsBox");
  const genUniversalBtn = document.getElementById("genUniversalBtn");
  const universalOutput = document.getElementById("universalOutput");
  const generateBtn = document.getElementById("generateBtn");
  const linksOutput = document.getElementById("linksOutput");

  const leadsInput = document.getElementById("leadsInput");
  const totalSpend = document.getElementById("totalSpend");
  const totalRevenue = document.getElementById("totalRevenue");
  const parseLeadsBtn = document.getElementById("parseLeadsBtn");
  const sampleDemoBtn = document.getElementById("sampleDemoBtn");
  const exportCsvBtn = document.getElementById("exportCsvBtn");
  const attributionResult = document.getElementById("attributionResult");

  const starPicker = document.getElementById("starPicker");
  const ratingSummary = document.getElementById("ratingSummary");
  const reviewerName = document.getElementById("reviewerName");
  const reviewComment = document.getElementById("reviewComment");
  const submitReviewBtn = document.getElementById("submitReviewBtn");
  const reviewsList = document.getElementById("reviewsList");

  const waitlistBtn = document.getElementById("waitlistBtn");
  const waitlistMsg = document.getElementById("waitlistMsg");

  const STORAGE_KEY = "whatstrack_reviews_v1";
  let selectedRating = 5;
  let lastParsedCounts = {};

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sanitizePhone(raw) {
    return String(raw || "").replace(/[^\d]/g, "");
  }

  function buildWhatsAppUrl(phone, baseMsg, brand, channelCode) {
    const cleanPhone = sanitizePhone(phone);
    const offer = brand.trim() ? ` ${brand.trim()}` : "";
    const msg = `${baseMsg.trim()}${offer} [Ref: ${channelCode}]`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  }

  function buildUniversalUrl(phone, baseMsg, brand) {
    const cleanPhone = sanitizePhone(phone);
    const offer = brand.trim() ? ` ${brand.trim()}` : "";
    const msg = `${baseMsg.trim()}${offer}`;
    return `https://ravi-agg.github.io/whatstrack/go.html?n=${cleanPhone}&m=${encodeURIComponent(msg)}`;
  }

  genUniversalBtn.addEventListener("click", () => {
    const phone = sanitizePhone(waPhone.value);
    if (phone.length < 8) {
      alert("Please enter a valid WhatsApp number with country code (e.g. 919876543210).");
      waPhone.focus();
      return;
    }

    const url = buildUniversalUrl(phone, waBaseMsg.value, waBrand.value);
    const qrId = `qr-universal-${Date.now()}`;
    universalOutput.innerHTML = `
      <div class="link-card" style="border-color: var(--wa);">
        <h3>1 Universal Smart Link &amp; QR (Auto-Detects IG / FB / YT / Google / QR)</h3>
        <p style="font-size:0.84rem;color:var(--muted);margin-bottom:10px;">
          <strong>Link:</strong> Paste in Instagram Bio, Facebook, YouTube &amp; Ads · <strong>QR Code:</strong> Print on Posters, Visiting Cards &amp; Shop Counter.<br/>
          Auto-tags <code>[Ref: IG-AUTO]</code>, <code>[Ref: FB-AUTO]</code>, <code>[Ref: YT-AUTO]</code>, <code>[Ref: GOOGLE-AUTO]</code>, or <code>[Ref: DIRECT-QR]</code>.
        </p>
        <div class="qr-wrap" id="${qrId}"></div>
        <div class="link-url">${escapeHtml(url)}</div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button type="button" class="btn copy-uni-btn">Copy Universal Link</button>
          <a class="btn btn-outline" href="${escapeHtml(url)}" target="_blank" rel="noopener">Test Redirect</a>
          <button type="button" class="btn btn-outline dl-uni-qr-btn">Download QR</button>
          <button type="button" class="btn btn-blue dl-poster-btn">Download Printable Shop Poster</button>
        </div>
      </div>
    `;

    const qrContainer = document.getElementById(qrId);
    if (typeof window.QRCode === "function") {
      new window.QRCode(qrContainer, {
        text: url,
        width: 144,
        height: 144,
        colorDark: "#07111a",
        colorLight: "#ffffff",
      });
    }

    universalOutput.querySelector(".copy-uni-btn").addEventListener("click", async (e) => {
      try {
        await navigator.clipboard.writeText(url);
        e.target.textContent = "Copied!";
        setTimeout(() => (e.target.textContent = "Copy Universal Link"), 1500);
      } catch {
        prompt("Copy your universal link:", url);
      }
    });

    universalOutput.querySelector(".dl-uni-qr-btn").addEventListener("click", () => {
      const canvas = qrContainer.querySelector("canvas");
      const img = qrContainer.querySelector("img");
      const src = canvas ? canvas.toDataURL("image/png") : img ? img.src : null;
      if (!src) return;
      const a = document.createElement("a");
      a.href = src;
      a.download = "whatstrack-universal-qr.png";
      a.click();
    });

    universalOutput.querySelector(".dl-poster-btn").addEventListener("click", () => {
      const qrCanvas = qrContainer.querySelector("canvas");
      const qrImg = qrContainer.querySelector("img");
      const sourceEl = qrCanvas || qrImg;
      if (!sourceEl) return;

      const poster = document.createElement("canvas");
      poster.width = 600;
      poster.height = 820;
      const ctx = poster.getContext("2d");

      // Background
      ctx.fillStyle = "#07111a";
      ctx.fillRect(0, 0, 600, 820);

      // Top green banner
      ctx.fillStyle = "#25d366";
      ctx.fillRect(0, 0, 600, 120);
      ctx.fillStyle = "#052e16";
      ctx.font = "bold 30px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("SCAN TO CHAT ON WHATSAPP", 300, 72);

      // Business / Offer title
      const titleText = (waBrand.value || "Instant Inquiry & Support").trim().slice(0, 34);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 32px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(titleText, 300, 190);

      // White QR Card
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(120, 230, 360, 360);
      ctx.drawImage(sourceEl, 150, 260, 300, 300);

      // Instructions & Footer
      ctx.fillStyle = "#94a3b8";
      ctx.font = "22px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("Open Phone Camera & Point at QR Code", 300, 645);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 18px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("Powered by WhatsTrack (ravi-agg.github.io/whatstrack)", 300, 765);

      const a = document.createElement("a");
      a.href = poster.toDataURL("image/png");
      a.download = "whatstrack-shop-poster.png";
      a.click();
    });
  });

  generateBtn.addEventListener("click", () => {
    const phone = sanitizePhone(waPhone.value);
    if (phone.length < 8) {
      alert("Please enter a valid WhatsApp number with country code (e.g. 919876543210).");
      waPhone.focus();
      return;
    }

    const selected = Array.from(channelsBox.querySelectorAll("input:checked")).map((cb) => cb.value);
    if (selected.length === 0) {
      alert("Please select at least one marketing channel.");
      return;
    }

    linksOutput.innerHTML = "";
    selected.forEach((channel, idx) => {
      const url = buildWhatsAppUrl(phone, waBaseMsg.value, waBrand.value, channel);
      const card = document.createElement("div");
      card.className = "link-card";
      const qrId = `qr-${idx}-${Date.now()}`;

      card.innerHTML = `
        <h3>${escapeHtml(channel)}</h3>
        <div class="qr-wrap" id="${qrId}"></div>
        <div class="link-url">${escapeHtml(url)}</div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button type="button" class="btn btn-blue copy-btn">Copy Link</button>
          <a class="btn btn-outline" href="${escapeHtml(url)}" target="_blank" rel="noopener">Test Link</a>
          <button type="button" class="btn btn-outline dl-qr-btn">Download QR</button>
        </div>
      `;
      linksOutput.appendChild(card);

      const qrContainer = document.getElementById(qrId);
      if (typeof window.QRCode === "function") {
        new window.QRCode(qrContainer, {
          text: url,
          width: 128,
          height: 128,
          colorDark: "#07111a",
          colorLight: "#ffffff",
        });
      } else {
        qrContainer.innerHTML = `<span style="color:#07111a;font-size:12px;">QR ready online</span>`;
      }

      card.querySelector(".copy-btn").addEventListener("click", async (e) => {
        try {
          await navigator.clipboard.writeText(url);
          e.target.textContent = "Copied!";
          setTimeout(() => (e.target.textContent = "Copy Link"), 1500);
        } catch {
          prompt("Copy your tracking link:", url);
        }
      });

      card.querySelector(".dl-qr-btn").addEventListener("click", () => {
        const canvas = qrContainer.querySelector("canvas");
        const img = qrContainer.querySelector("img");
        const src = canvas ? canvas.toDataURL("image/png") : img ? img.src : null;
        if (!src) {
          alert("QR image is not available offline.");
          return;
        }
        const a = document.createElement("a");
        a.href = src;
        a.download = `whatstrack-${channel.toLowerCase()}.png`;
        a.click();
      });
    });
  });

  sampleDemoBtn.addEventListener("click", () => {
    totalSpend.value = "4000";
    totalRevenue.value = "22000";
    leadsInput.value = [
      "Hi, I want Consultation [Ref: IG-AUTO]",
      "Hi, I want Consultation [Ref: IG-AUTO]",
      "Hi, I want Consultation [Ref: IG-AUTO]",
      "Hi, I want Consultation [Ref: FB-AUTO]",
      "Hi, I want Consultation [Ref: FB-AUTO]",
      "Hi, I want Consultation [Ref: GOOGLE-AUTO]",
      "Hi, I want Consultation [Ref: DIRECT-QR]",
      "Hi, hello please share price",
    ].join("\n");
    parseLeadsBtn.click();
  });

  parseLeadsBtn.addEventListener("click", () => {
    const raw = leadsInput.value.trim();
    if (!raw) {
      attributionResult.innerHTML = `<p style="color:#fda4af;margin-top:10px;">Please paste at least one WhatsApp inquiry line containing [Ref: CHANNEL].</p>`;
      exportCsvBtn.style.display = "none";
      return;
    }

    const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const counts = {};
    const refRegex = /\[Ref:\s*([A-Za-z0-9_-]+)\s*\]/i;

    lines.forEach((line) => {
      const match = line.match(refRegex);
      const key = match ? match[1].toUpperCase() : "UNTRACKED (Direct)";
      counts[key] = (counts[key] || 0) + 1;
    });

    lastParsedCounts = counts;
    const total = lines.length;
    const rows = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([ch, count]) => {
        const share = ((count * 100) / total).toFixed(1);
        return `<tr><td><strong>${escapeHtml(ch)}</strong></td><td>${count}</td><td>${share}%</td></tr>`;
      })
      .join("");

    const spend = Number(totalSpend.value || 0);
    const revenue = Number(totalRevenue.value || 0);
    let roiHtml = "";
    if (spend > 0) {
      const cpl = (spend / total).toFixed(2);
      const roas = (revenue / spend).toFixed(2);
      const roiPct = (((revenue - spend) * 100) / spend).toFixed(1);
      roiHtml = `<p style="margin-top:6px;color:#86efac;font-size:0.88rem;">Cost per Lead: <strong>${cpl}</strong> · ROAS: <strong>${roas}x</strong> · ROI: <strong>${roiPct}%</strong></p>`;
    }

    attributionResult.innerHTML = `
      <table>
        <thead><tr><th>Channel / Ref Tag</th><th>Leads</th><th>Share</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="margin-top:8px;color:var(--muted);font-size:0.85rem;">Total Inquiries Analyzed: <strong>${total}</strong></p>
      ${roiHtml}
    `;
    exportCsvBtn.style.display = "inline-block";
  });

  exportCsvBtn.addEventListener("click", () => {
    const entries = Object.entries(lastParsedCounts);
    if (entries.length === 0) return;
    const csv = ["Channel,Leads", ...entries.map(([k, v]) => `"${k}",${v}`)].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "whatstrack-attribution.csv";
    a.click();
    URL.revokeObjectURL(url);
  });

  function loadReviews() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function renderReviews() {
    const reviews = loadReviews();
    if (reviews.length === 0) {
      ratingSummary.textContent = "No ratings submitted in this browser yet — be the first to leave feedback.";
      reviewsList.innerHTML = "";
      return;
    }
    const avg = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);
    ratingSummary.innerHTML = `Average Rating: <strong>${avg} / 5</strong> (${reviews.length} local review${reviews.length > 1 ? "s" : ""})`;
    reviewsList.innerHTML = reviews
      .slice()
      .reverse()
      .map(
        (r) => `
      <div class="review-item">
        <div style="color:var(--gold);font-weight:700;">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}
          <span style="color:var(--text);margin-left:8px;">${escapeHtml(r.name || "Anonymous")}</span>
        </div>
        <div style="color:var(--muted);margin-top:4px;">${escapeHtml(r.comment || "Rated WhatsTrack")}</div>
      </div>`
      )
      .join("");
  }

  function paintStars(val) {
    starPicker.querySelectorAll(".star-btn").forEach((btn) => {
      const n = Number(btn.dataset.val);
      btn.classList.toggle("active", n <= val);
    });
  }

  starPicker.querySelectorAll(".star-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedRating = Number(btn.dataset.val);
      paintStars(selectedRating);
    });
  });

  submitReviewBtn.addEventListener("click", () => {
    const reviews = loadReviews();
    reviews.push({
      rating: selectedRating,
      name: reviewerName.value.trim(),
      comment: reviewComment.value.trim(),
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    reviewerName.value = "";
    reviewComment.value = "";
    renderReviews();
  });

  waitlistBtn.addEventListener("click", () => {
    waitlistMsg.textContent = "Early Access noted! Pro ($1/mo) will launch with Razorpay/Stripe cloud sync soon.";
  });

  paintStars(selectedRating);
  renderReviews();
})();
