/* Metier Leads Tracker — prospecção com dados reais (Google Places ou OpenStreetMap). */
(() => {
  "use strict";

  /* ============ ÍCONES ============ */
  const ICON_PATHS = {
    salao: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
    barbearia: '<path d="M12 12c-1.6-2.8-4.4-3.5-6.2-2.2C3.9 11.2 4.3 14 6 15s4.3.4 5.4-1.8c.2-.4.4-.9.6-1.4.2.5.4 1 .6 1.4 1.1 2.2 3.7 2.8 5.4 1.8 1.7-1 2.1-3.8.2-5.2C16.4 8.5 13.6 9.2 12 12Z"/>',
    petshop: '<circle cx="6" cy="9" r="2"/><circle cx="10" cy="5.5" r="2"/><circle cx="14" cy="5.5" r="2"/><circle cx="18" cy="9" r="2"/><path d="M8 15.5c0-2.2 1.8-4 4-4s4 1.8 4 4c0 2.5-2 4.5-4 4.5s-4-2-4-4.5Z"/>',
    restaurante: '<path d="M3 2v7c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    padaria: '<path d="M4 10c0-3.5 2.5-7 8-7s8 3.5 8 7c0 2-1 3.2-2 4.2-.6.6-.8 1.4-1 2.4l-.2 1.4a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8l-.2-1.4c-.2-1-.4-1.8-1-2.4-1-1-2-2.2-2-4.2Z"/><path d="M9 8v6M12.5 7.5v7.5M16 8.5v5.5"/>',
    cafeteria: '<path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8Z"/><path d="M6 2v2M10 2v2M14 2v2"/>',
    academia: '<path d="m6.5 17.5 11-11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/>',
    odontologia: '<path d="M12 5.5c-1.8-1.8-4.6-2-6.5-.3C3 7 3.4 9.8 4.5 12.4c.8 1.9 1.3 4.2 2.1 5.6.8 1.5 2.4.9 2.6-1 .1-1.2.4-2.2 1.8-2.2s1.7 1 1.8 2.2c.2 1.9 1.8 2.5 2.6 1 .8-1.4 1.3-3.7 2.1-5.6 1.1-2.6 1.5-5.4-.9-7.2-1.9-1.7-4.7-1.5-6.5.3Z"/>',
    estetica: '<path d="m12 3-1.9 4.6a2 2 0 0 1-1.5 1.5L4 11l4.6 1.9a2 2 0 0 1 1.5 1.5L12 19l1.9-4.6a2 2 0 0 1 1.5-1.5L19 11l-4.6-1.9a2 2 0 0 1-1.5-1.5L12 3Z"/><path d="M5 3v4M3 5h4M19 17v4M17 19h4"/>',
    moda: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    oficina: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-9.8 7.4l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.4-9.8l-3.8 3.8Z"/>',
    tattoo: '<path d="m12 19 7-7 3 3-7 7-3-3Z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5Z"/><path d="m2 2 7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
    pin: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.2"/>',
    phone: '<path d="M20 16.9v2.6a1.8 1.8 0 0 1-2 1.8 18.5 18.5 0 0 1-8-2.9 18 18 0 0 1-5.5-5.5 18.5 18.5 0 0 1-2.9-8A1.8 1.8 0 0 1 3.4 3h2.7a1.8 1.8 0 0 1 1.8 1.5c.1 1 .4 1.9.7 2.8a1.8 1.8 0 0 1-.4 1.9L7 10.4a14.5 14.5 0 0 0 5.5 5.5l1.2-1.2a1.8 1.8 0 0 1 1.9-.4c.9.3 1.8.6 2.8.7a1.8 1.8 0 0 1 1.6 1.9Z"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2L7 14.2 2 9.3l6.9-1L12 2Z"/>',
    bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/>',
    zap: '<path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.7a8.6 8.6 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5Z"/><path d="M8.8 8.4c.2-.5.4-.5.7-.5h.4c.1 0 .3 0 .5.4.2.4.6 1.5.7 1.6.1.1.1.3 0 .5-.1.2-.2.3-.4.5-.1.2-.3.3-.1.6.2.3.7 1.1 1.5 1.8 1 .9 1.8 1.2 2 1.3.2.1.4.1.6-.1.2-.2.7-.8.9-1.1.2-.3.4-.2.6-.1.2.1 1.6.7 1.9.9.3.1.5.2.5.4 0 .2 0 .9-.3 1.5-.3.6-1.5 1.2-2 1.2-.5.1-1.1.1-1.8-.1-.4-.1-.9-.3-1.6-.6-2.4-1-4-3.4-4.1-3.6-.1-.2-1-1.3-1-2.5 0-1.2.6-1.8.9-2.1Z"/>',
    spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    check: '<path d="m4 12.5 5 5L20 6.5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    arrow: '<path d="M7 17 17 7M7 7h10v10"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>',
  };

  const icon = (name, cls = "") =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;

  const starIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2L7 14.2 2 9.3l6.9-1L12 2Z"/></svg>';
  const googleIcon = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5Z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7Z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44Z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.5l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.3-.4-3.5Z"/></svg>';

  /* ============ UTILIDADES ============ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const norm = (value) =>
    String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const digits = (value) => String(value ?? "").replace(/\D/g, "");
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const IS_LOCAL_HOST = ["127.0.0.1", "localhost", "::1", "0.0.0.0"].includes(
    location.hostname.replace(/^\[|\]$/g, ""),
  );

  function localPhone(raw) {
    let d = digits(raw);
    if ((d.length === 12 || d.length === 13) && d.startsWith("55")) d = d.slice(2);
    return d;
  }

  function isBrazilianMobile(raw) {
    const d = localPhone(raw);
    return d.length === 11 && d[2] === "9";
  }

  function formatPhone(raw) {
    const str = String(raw || "").trim();
    if (!str) return "";
    if (str.startsWith("+")) return str;
    const d = localPhone(str);
    if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return str;
  }

  function isMobilePhone(raw) {
    const str = String(raw || "").trim();
    const d = digits(str);
    if (!d) return false;
    if (str.startsWith("+")) {
      if (d.startsWith("55")) return isBrazilianMobile(d);
      return d.length >= 10 && d.length <= 15;
    }
    return isBrazilianMobile(d);
  }

  function waNumber(raw, country = "") {
    const str = String(raw || "").trim();
    const d = digits(str);
    if (!d) return "";
    if (str.startsWith("+")) return d.length >= 8 && d.length <= 15 ? d : "";
    const iso = String(country || "").trim().toUpperCase();
    if (iso === "BR" && (d.length === 10 || d.length === 11)) return `55${d}`;
    if (!iso && isBrazilianMobile(d)) return `55${d}`;
    return "";
  }

  function waLink(raw, message, country = "") {
    const number = waNumber(raw, country);
    if (!number) return "";
    return `https://wa.me/${number}?text=${encodeURIComponent(message || "")}`;
  }

  function sitePresence(url) {
    const value = String(url || "").trim();
    if (!value) return { hasWebsite: false, webPresence: "none" };
    const lowered = value.toLowerCase();
    if (lowered.includes("instagram.com")) return { hasWebsite: false, webPresence: "instagram" };
    if (lowered.includes("facebook.com") || lowered.includes("fb.com")) return { hasWebsite: false, webPresence: "facebook" };
    return { hasWebsite: true, webPresence: "site" };
  }

  const SOURCE_LABELS = {
    google: "Google Places",
    openstreetmap: "OpenStreetMap",
    none: "sem fonte",
  };

  function sourceLabel(source) {
    return SOURCE_LABELS[source] || SOURCE_LABELS.none;
  }

  const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  const OFFER_MAP = Object.fromEntries(OFFERS.map((o) => [o.id, o]));
  const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.id, s]));

  function categoryOf(id) {
    return CATEGORY_MAP[id] || { id, label: "Negócio local", singular: "negócio local", plural: "negócios locais", value: "divulgar informações e contato" };
  }

  function hydrateLead(raw) {
    const site = sitePresence(raw.website);
    const hasWebsite = typeof raw.hasWebsite === "boolean" ? raw.hasWebsite : site.hasWebsite;
    const webPresence = raw.webPresence
      || (hasWebsite ? "site" : site.webPresence !== "none" ? site.webPresence : raw.presence === "instagram" ? "instagram" : "none");
    const phone = raw.phone || "";
    return {
      ...raw,
      phone,
      hasWebsite,
      webPresence,
      whatsapp: typeof raw.whatsapp === "boolean" ? raw.whatsapp : isMobilePhone(phone),
      rating: Number(raw.rating) || 0,
      reviews: Number(raw.reviews) || 0,
      source: raw.source === "google" ? "google" : raw.source === "openstreetmap" ? "openstreetmap" : "openstreetmap",
      sourceUrl: raw.sourceUrl || "",
    };
  }

  function scoreLead(lead) {
    let score = 25;
    if (!lead.hasWebsite) score += 30;
    if (!lead.hasWebsite && lead.webPresence === "instagram") score += 5;
    if (lead.whatsapp) score += 15;
    else if (lead.phone) score += 5;
    if (lead.rating >= 4.6) score += 10;
    else if (lead.rating >= 4.2) score += 6;
    if (lead.reviews >= 150) score += 15;
    else if (lead.reviews >= 60) score += 10;
    else if (lead.reviews >= 20) score += 5;
    return clamp(score, 0, 97);
  }

  function scoreLabel(lead) {
    const score = scoreLead(lead);
    return { score, text: score >= 80 ? "Alta oportunidade" : score >= 65 ? "Boa oportunidade" : "Oportunidade" };
  }

  function ratingText(lead) {
    return lead.rating ? lead.rating.toFixed(1).replace(".", ",") : "—";
  }

  function mapsLink(lead) {
    if (lead.mapsUrl) return lead.mapsUrl;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lead.name} ${lead.address || ""} ${lead.city || ""}`)}`;
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* modo privado/quota: a interface segue funcionando */
    }
  }

  /* ============ ESTADO ============ */
  const SAVED_KEY = "garimpa_saved_v2";
  const PREFS_KEY = "garimpa_prefs_v2";
  const CUSTOM_MESSAGE_KEY = "metier_custom_message_v1";
  const PENDING_CLAIM_KEY = "metier_pending_claim_v1";
  const DEFAULT_CITY = "São Paulo";
  const DEFAULT_CATEGORIES = ["salao", "petshop"];
  const MAX_CATEGORIES = 5;
  const CUSTOM_MESSAGE_MODEL = "Oi, {primeiro_nome}! Tudo bem? Encontrei {nome} em {cidade} e queria conversar sobre {servico} para {categoria}. Posso te mostrar uma ideia?";
  const MESSAGE_TOKENS = [
    ["nome", "nome do negócio"],
    ["primeiro_nome", "primeiro nome"],
    ["cidade", "cidade"],
    ["categoria", "tipo de negócio"],
    ["servico", "seu serviço"],
  ];

  function loadSaved() {
    const raw = loadJSON(SAVED_KEY, {});
    if (!raw || typeof raw !== "object") return {};
    const clean = {};
    Object.entries(raw).forEach(([id, entry]) => {
      if (!entry || !entry.lead || !entry.lead.name) return;
      const source = entry.lead.source;
      if (source !== "google" && source !== "openstreetmap") return;
      const status = STATUS_MAP[entry.status] ? entry.status : "novo";
      clean[id] = {
        lead: hydrateLead(entry.lead),
        status,
        note: typeof entry.note === "string" ? entry.note : "",
        savedAt: Number(entry.savedAt) || Date.now(),
      };
    });
    return clean;
  }

  function loadPrefs() {
    const raw = loadJSON(PREFS_KEY, {}) || {};
    const categories = Array.isArray(raw.categories)
      ? raw.categories.filter((c) => CATEGORY_MAP[c]).slice(0, MAX_CATEGORIES)
      : DEFAULT_CATEGORIES;
    return {
      offer: OFFER_MAP[raw.offer] ? raw.offer : "site",
      categories: categories.length ? categories : DEFAULT_CATEGORIES.slice(),
      city: typeof raw.city === "string" ? raw.city : DEFAULT_CITY,
      neighborhood: typeof raw.neighborhood === "string" ? raw.neighborhood : "",
      onlyNoSite: raw.onlyNoSite !== false,
    };
  }

  const prefs = loadPrefs();
  const initialCustomMessage = loadJSON(CUSTOM_MESSAGE_KEY, "");
  const state = {
    mode: "checking",
    serverReady: false,
    googleReady: false,
    allowKeySave: true,
    osmReady: true,
    data: [],
    offer: prefs.offer,
    categories: prefs.categories,
    city: prefs.city,
    neighborhood: prefs.neighborhood,
    onlyNoSite: prefs.onlyNoSite,
    q: "",
    filters: { whatsapp: false, rating: false, high: false, instagram: false, saved: false },
    sort: "opportunity",
    visible: 8,
    view: "search",
    savedFilter: "all",
    saved: loadSaved(),
    activeLead: null,
    drafts: {},
    pitchVariant: {},
    customMessage: typeof initialCustomMessage === "string" ? initialCustomMessage : "",
    messageMode: typeof initialCustomMessage === "string" && initialCustomMessage.trim() ? "custom" : "generated",
    authConfigured: false,
    authReady: false,
    session: null,
    user: null,
    claims: [],
    claimedIds: new Set(),
    claiming: new Set(),
    claimsLoading: false,
    loading: false,
    token: 0,
    baseCount: 0,
    hasSearched: false,
    lastSource: "",
    lastError: "",
    claimedFiltered: 0,
    coverage: null,
    abort: null,
  };

  let prefsTimer = null;
  let customMessageTimer = null;
  let supabaseClient = null;
  let lastFocus = null;
  let cityTimer = null;
  let cityAbort = null;
  let cityToken = 0;
  let cityOptions = [];
  let cityActive = -1;

  function persistPrefs() {
    clearTimeout(prefsTimer);
    prefsTimer = setTimeout(() => {
      saveJSON(PREFS_KEY, {
        offer: state.offer,
        categories: state.categories,
        city: state.city,
        neighborhood: state.neighborhood,
        onlyNoSite: state.onlyNoSite,
      });
    }, 180);
  }

  function persistSaved() {
    saveJSON(SAVED_KEY, state.saved);
  }

  function persistCustomMessage({ immediate = false } = {}) {
    clearTimeout(customMessageTimer);
    const write = () => saveJSON(CUSTOM_MESSAGE_KEY, state.customMessage);
    if (immediate) write();
    else customMessageTimer = setTimeout(write, 350);
  }

  function hasCustomMessage() {
    return state.customMessage.trim().length > 0;
  }

  function fillTemplate(template, lead) {
    const cat = categoryOf(lead.category);
    const offer = OFFER_MAP[state.offer] || OFFERS[0];
    const values = {
      nome: lead.name || "",
      primeiro_nome: (lead.name || "").trim().split(/\s+/)[0] || "",
      cidade: lead.city || state.city || "",
      bairro: lead.neighborhood || "",
      categoria: cat.plural,
      servico: offer.short || offer.label,
    };
    return String(template || "")
      .replace(/\{(\w+)\}/g, (match, key) => {
        const slug = key.toLowerCase();
        return Object.prototype.hasOwnProperty.call(values, slug) ? values[slug] : match;
      })
      .replace(/[ \t]{2,}/g, " ")
      .trim();
  }

  /* ============ BUSCA ============ */
  function computeBase() {
    const selected = state.categories;
    const nq = norm(state.neighborhood);
    return state.data.filter((lead) => {
      if (state.claimedIds.has(lead.id)) return false;
      if (selected.length && !selected.includes(lead.category)) return false;
      if (nq && !(norm(lead.neighborhood).includes(nq) || norm(lead.address).includes(nq))) return false;
      if (state.onlyNoSite && lead.hasWebsite) return false;
      return true;
    });
  }

  function computeResults() {
    const q = norm(state.q);
    const base = computeBase();
    state.baseCount = base.length;
    const list = base.filter((lead) => {
      if (state.filters.whatsapp && !lead.whatsapp) return false;
      if (state.filters.rating && lead.rating < 4.5) return false;
      if (state.filters.high && scoreLead(lead) < 80) return false;
      if (state.filters.instagram && lead.webPresence !== "instagram") return false;
      if (state.filters.saved && !state.saved[lead.id]) return false;
      if (q) {
        const haystack = [lead.name, lead.neighborhood, lead.address, categoryOf(lead.category).label, lead.city]
          .map(norm)
          .join(" ");
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    return sortList(list);
  }

  function sortList(list) {
    const arr = list.slice();
    if (state.sort === "name") {
      arr.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    } else if (state.sort === "rating") {
      arr.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    } else if (state.sort === "reviews") {
      arr.sort((a, b) => b.reviews - a.reviews || b.rating - a.rating);
    } else {
      arr.sort((a, b) => scoreLead(b) - scoreLead(a) || b.reviews - a.reviews);
    }
    return arr;
  }

  function hasFilters() {
    return Object.values(state.filters).some(Boolean) || !!state.q;
  }

  function usingGoogle() {
    return state.lastSource ? state.lastSource === "google" : state.googleReady;
  }

  function renderSortOptions() {
    const google = usingGoogle();
    if (!google && (state.sort === "rating" || state.sort === "reviews")) {
      state.sort = "opportunity";
    }
    $$("#sortSelect option").forEach((option) => {
      option.hidden = !google && (option.value === "rating" || option.value === "reviews");
    });
    const select = $("#sortSelect");
    if (select && select.value !== state.sort) select.value = state.sort;
  }

  function updateSearchCount() {
    const label = $(".btn-search-label");
    if (!label || state.loading) return;
    if (!state.serverReady) {
      label.textContent = state.mode === "checking"
        ? "Conectando..."
        : IS_LOCAL_HOST
          ? "Servidor offline"
          : "Serviço indisponível";
      return;
    }
    label.textContent = state.googleReady ? "Buscar no Google" : "Buscar no OpenStreetMap";
  }

  function setLoading(loading) {
    state.loading = loading;
    const btn = $("#searchBtn");
    const label = $(".btn-search-label");
    btn.classList.toggle("is-loading", loading);
    if (label) label.textContent = loading ? "Buscando negócios reais..." : "";
    if (!loading) updateSearchCount();
  }

  function scrollToResults() {
    const target = $("#resultsView");
    if (!target) return;
    const header = $("#siteHeader");
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    const offset = (header ? header.offsetHeight : 74) + 4;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior });
  }

  function renderSkeletons() {
    const grid = $("#resultsGrid");
    grid.innerHTML = Array.from({ length: 6 }, () => `
      <div class="skeleton-card" aria-hidden="true">
        <div class="sk-top"><span class="sk-block"></span><div><span class="sk-line w60"></span><span class="sk-line w40"></span></div></div>
        <span class="sk-line w80"></span><span class="sk-line w60"></span><span class="sk-line w40"></span>
        <span class="sk-line w80" style="margin-top:auto"></span>
      </div>`).join("");
    $("#resultsEmpty").hidden = true;
    $("#loadMoreWrap").hidden = true;
    $("#resultsStatus").textContent = state.googleReady
      ? "Consultando o Google Places…"
      : "Consultando o OpenStreetMap…";
  }

  function runSearch({ scroll = true } = {}) {
    fetchSearch({ scroll });
  }

  async function fetchSearch({ scroll = true } = {}) {
    if (!state.serverReady) {
      toast(IS_LOCAL_HOST
        ? "O servidor local está offline. Rode `python server.py` dentro da pasta garimpa e recarregue a página."
        : "O serviço público ainda não respondeu. Aguarde alguns segundos e recarregue a página.", { tone: "warn", duration: 7000 });
      return;
    }
    if (!state.categories.length) {
      toast("Escolha de 1 a 5 tipos de negócio para buscar.", { tone: "warn" });
      return;
    }
    if (state.categories.length > MAX_CATEGORIES) {
      toast(`Escolha até ${MAX_CATEGORIES} tipos de negócio por busca.`, { tone: "warn" });
      return;
    }
    if (!state.city.trim()) {
      toast("Informe a cidade. Vale incluir o país quando o nome for comum: “Springfield, Illinois”.", { tone: "warn" });
      return;
    }

    state.token += 1;
    const token = state.token;
    state.hasSearched = true;
    state.lastError = "";
    state.coverage = null;
    if (state.abort) state.abort.abort();
    const controller = new AbortController();
    state.abort = controller;
    const timeout = setTimeout(() => controller.abort(), 95000);
    setLoading(true);
    renderSkeletons();
    if (scroll) setTimeout(scrollToResults, 40);

    try {
      const params = new URLSearchParams({
        city: state.city.trim(),
        categories: state.categories.join(","),
        neighborhood: state.neighborhood.trim(),
        source: "auto",
      });
      const claimsPromise = loadClaimedIds();
      const res = await fetch(`/api/search?${params.toString()}`, { cache: "no-store", signal: controller.signal });
      const data = await res.json().catch(() => ({}));
      if (token !== state.token) return;
      if (!res.ok) throw new Error(data.error || `erro ${res.status}`);
      await claimsPromise;

      if (data.googleReady === false) state.googleReady = false;
      if (data.googleReady === true) state.googleReady = true;
      state.data = Array.isArray(data.leads) ? data.leads.map(hydrateLead) : [];
      state.data = state.data.filter((lead) => !state.claimedIds.has(lead.id));
      state.claimedFiltered = Number(data.claimedFiltered) || 0;
      state.lastSource = data.source || "openstreetmap";
      state.mode = state.lastSource;
      state.coverage = data.coverage || null;
      if (state.lastSource !== "google") {
        state.filters.rating = false;
        state.filters.high = false;
      }
      state.visible = 8;
      setLoading(false);
      updateSourceUI();
      renderResults();
      renderNeighborhoodList();
      persistPrefs();
      if (Array.isArray(data.warnings) && data.warnings.length) {
        toast(data.warnings[0], { tone: "warn", duration: 6500 });
      }
      if (!state.data.length) {
        toast("Nenhum negócio encontrado. Tente outra cidade, bairro ou tipo de comércio.", { tone: "warn", duration: 6000 });
      }
    } catch (error) {
      if (token !== state.token) return;
      state.data = [];
      state.hasSearched = true;
      state.lastError = error.name === "AbortError"
        ? "A busca demorou mais de 95 segundos e foi cancelada. Tente novamente ou reduza a área (informe um bairro)."
        : error.message || "Não foi possível consultar os dados reais.";
      setLoading(false);
      renderResults();
      toast(state.lastError, { tone: "warn", duration: 7000 });
    } finally {
      clearTimeout(timeout);
      if (state.abort === controller) state.abort = null;
    }
  }

  function renderResults() {
    renderSortOptions();
    const list = computeResults();
    const base = state.baseCount;
    const shown = Math.min(state.visible, list.length);
    const visibleList = list.slice(0, shown);
    const place = state.city.trim() || "sua cidade";
    const neighborhoodPhrase = state.neighborhood.trim() ? ` · ${state.neighborhood.trim()}` : "";
    const source = sourceLabel(state.lastSource);
    const resolved = state.lastSource === "openstreetmap" && state.coverage?.place
      ? ` · ${state.coverage.place}`
      : "";

    $("#resultsTitle").innerHTML = list.length
      ? `${list.length} negócio${list.length === 1 ? "" : "s"}${state.onlyNoSite ? " sem site" : ""} <span>em ${esc(place)}</span>`
      : state.hasSearched
        ? `Nenhum negócio${state.onlyNoSite ? " sem site" : ""} <span>em ${esc(place)}</span>`
        : `Busque negócios reais <span>em qualquer cidade do mundo</span>`;

    const sortLabel = { opportunity: "maior potencial de abordagem", rating: "melhor nota", reviews: "mais avaliações", name: "ordem alfabética" }[state.sort];
    $("#resultsSub").textContent = state.lastSource
      ? `Fonte: ${source}${resolved}. Ordenado por ${sortLabel}. Confirme os dados antes de abordar.`
      : `Fonte: Google Places ou OpenStreetMap. Escolha o recorte e faça a primeira busca.`;

    updateSourceUI();
    renderFilterChips();

    const whats = list.filter((l) => l.whatsapp).length;
    const insta = list.filter((l) => !l.hasWebsite && l.webPresence === "instagram").length;
    $("#resultsStatus").textContent = state.lastError
      ? state.lastError
      : !state.hasSearched
        ? "Os resultados são reais. A fonte aparece no topo desta seção."
        : list.length
          ? `${plural(list.length, "negócio no filtro atual", "negócios no filtro atual")} · ${whats} com WhatsApp · ${insta} só no Instagram${qSuffix()}${neighborhoodPhrase}${state.claimedFiltered ? ` · ${plural(state.claimedFiltered, "já procurado oculto", "já procurados ocultos")}` : ""}`
          : "Nenhum negócio encontrado com o recorte atual.";

    $("#resultsGrid").innerHTML = visibleList.map(renderCard).join("");
    $("#resultsGrid").hidden = list.length === 0;

    renderEmpty(list, base);

    const more = list.length > shown;
    $("#loadMoreWrap").hidden = !more;
    $("#showingCount").textContent = list.length ? `${shown} de ${list.length}` : "";

    $$("[data-save]").forEach(updateSaveButton);
  }

  function qSuffix() {
    return state.q ? ` · busca “${state.q}”` : "";
  }

  function renderEmpty(list, base) {
    const empty = $("#resultsEmpty");
    const show = list.length === 0 && !state.loading;
    empty.hidden = !show;
    if (!show) return;
    const title = $("h3", empty);
    const text = $("#emptyText");
    const reset = $("#emptyReset");
    const widen = $("#emptyWiden");
    const note = $("#emptyNote");

    if (!state.hasSearched) {
      title.textContent = "Comece seu garimpo";
      text.textContent = "Escolha o que você vende, de 1 a 5 tipos de negócio e a cidade. Vamos consultar dados reais e mostrar quem ainda não tem site.";
      reset.hidden = true;
      widen.hidden = true;
      note.hidden = false;
      note.textContent = state.googleReady
        ? "Google Places conectado: nota, avaliações, site e telefone vêm do Google."
        : "Sem chave do Google, a busca usa o OpenStreetMap — também são dados reais, mas a cobertura de telefone e site varia.";
      return;
    }

    reset.hidden = false;
    if (state.lastError) {
      title.textContent = "Não foi possível buscar";
      text.textContent = state.lastError;
      reset.textContent = "Tentar de novo";
      widen.hidden = true;
      note.hidden = true;
      return;
    }

    if (base === 0) {
      title.textContent = "Nenhum negócio nesse recorte";
      text.textContent = "Tente remover o bairro, trocar a cidade ou escolher outros tipos de negócio. Em cidades com nomes repetidos, inclua o país/estado: “Springfield, Illinois” ou “Lisboa, Portugal”.";
      reset.textContent = "Ajustar busca";
      widen.hidden = !state.neighborhood.trim();
      widen.textContent = "Remover bairro";
      note.hidden = false;
      note.textContent = state.lastSource === "google"
        ? "O Google Places pode não ter retornado resultados para essa combinação."
        : "O OpenStreetMap é colaborativo: nem todo negócio está mapeado, e alguns não têm telefone ou site.";
    } else {
      title.textContent = "Nenhum lead com esses filtros";
      text.textContent = "Os filtros ficaram muito específicos. Remova um deles para ver mais oportunidades do recorte.";
      reset.textContent = "Limpar filtros";
      widen.hidden = true;
      note.hidden = true;
    }
  }

  function renderFilterChips() {
    const base = computeBase();
    const google = usingGoogle();
    const labels = {
      whatsapp: `Com WhatsApp (${base.filter((l) => l.whatsapp).length})`,
      rating: `Nota 4,5+ (${base.filter((l) => l.rating >= 4.5).length})`,
      high: `Alta oportunidade (${base.filter((l) => scoreLead(l) >= 80).length})`,
      instagram: `Só Instagram (${base.filter((l) => !l.hasWebsite && l.webPresence === "instagram").length})`,
      saved: `Salvos (${base.filter((l) => !!state.saved[l.id]).length})`,
    };
    $$("#filterRow [data-filter]").forEach((btn) => {
      const key = btn.dataset.filter;
      const hide = !google && (key === "rating" || key === "high");
      btn.hidden = hide;
      btn.classList.toggle("is-active", !!state.filters[key]);
      btn.textContent = labels[key];
      btn.setAttribute("aria-pressed", state.filters[key] ? "true" : "false");
    });
    $("#clearFilters").hidden = !hasFilters();
  }

  function updateSourceUI() {
    const badge = $("#sourceBadge");
    const pill = $("#modePill");
    const label = $("#modeLabel");
    const hint = $("#cityHint");
    const stripText = $("#sourceText");
    const dot = $("#sourceDot");
    const connect = $("#connectGoogleBtn");

    const google = state.lastSource === "google" || (!state.lastSource && state.googleReady);
    const osm = state.lastSource === "openstreetmap" || (!state.lastSource && !state.googleReady && state.serverReady);
    const offline = !state.serverReady && state.mode !== "checking";
    const checking = state.mode === "checking";
    const offlineLabel = IS_LOCAL_HOST ? "Servidor offline" : "Serviço indisponível";
    const offlineHint = IS_LOCAL_HOST
      ? "Servidor local offline · veja o README"
      : "Serviço público indisponível · recarregue";
    const offlineStrip = IS_LOCAL_HOST
      ? "Servidor local offline. Rode `python server.py` dentro de garimpa/ e recarregue."
      : "O serviço público não respondeu. Recarregue a página em alguns segundos.";

    badge.textContent = google ? "Google Places" : osm ? "OpenStreetMap" : checking ? "verificando" : "aguardando busca";
    badge.classList.toggle("is-live", google);
    badge.classList.toggle("is-osm", osm);

    pill.classList.toggle("is-live", google);
    pill.classList.toggle("is-osm", osm);
    pill.classList.toggle("is-offline", offline);
    label.textContent = google
      ? "Google Places"
      : osm
        ? "OpenStreetMap"
        : offline
          ? offlineLabel
          : checking
            ? "Conectando..."
            : "Dados reais";

    if (hint) hint.textContent = checking
      ? "Digite e escolha · verificando a fonte"
      : offline
        ? offlineHint
        : google
          ? "Digite e escolha · fonte Google Places"
          : "Digite e escolha · fonte OpenStreetMap";

    if (stripText) {
      stripText.textContent = checking
        ? "Verificando as fontes de dados..."
        : offline
          ? offlineStrip
          : google
            ? "Google Places conectado. Nota, avaliações, site e telefone vêm do Google."
            : "OpenStreetMap ativo. Dados reais e abertos; o Google Places ainda não está conectado.";
    }
    if (dot) {
      dot.className = `source-dot${google ? " is-google" : osm ? " is-osm" : offline ? " is-offline" : " is-checking"}`;
    }
    if (connect) {
      connect.hidden = state.allowKeySave === false;
      connect.textContent = state.googleReady ? "Trocar chave do Google" : "Conectar Google Places";
    }
  }

  /* ============ RENDER: OFERTAS E CATEGORIAS ============ */
  function renderOffers() {
    $("#offerGrid").innerHTML = OFFERS.map((offer) => `
      <button class="offer${offer.id === state.offer ? " is-active" : ""}" type="button" data-offer="${offer.id}" role="radio" aria-checked="${offer.id === state.offer}">
        <span class="offer-radio" aria-hidden="true"></span>
        <span>${esc(offer.label)}</span>
      </button>`).join("");
  }

  function renderCategories() {
    $("#categoryGrid").innerHTML = CATEGORIES.map((cat) => {
      const active = state.categories.includes(cat.id);
      return `<button class="category${active ? " is-active" : ""}" type="button" data-category="${cat.id}" aria-pressed="${active}">
        <span class="cat-icon tone-${cat.id}">${icon(cat.id)}</span>
        <span>${esc(cat.label)}</span>
      </button>`;
    }).join("");
    const note = $("#categoryNote");
    note.textContent = state.categories.length
      ? `${state.categories.length} de ${MAX_CATEGORIES} selecionados`
      : `escolha de 1 a ${MAX_CATEGORIES}`;
    note.disabled = true;
  }

  function renderNeighborhoodList() {
    const list = Array.from(new Set(
      state.data
        .map((lead) => lead.neighborhood)
        .filter(Boolean)
    )).sort((a, b) => a.localeCompare(b, "pt-BR"));
    $("#neighborhoodList").innerHTML = list.slice(0, 80).map((n) => `<option value="${esc(n)}"></option>`).join("");
  }

  /* ============ CARD DE LEAD ============ */
  function renderCard(lead) {
    const cat = categoryOf(lead.category);
    const saved = !!state.saved[lead.id];
    const phone = lead.phone ? formatPhone(lead.phone) : "";
    const hasWhats = !!lead.whatsapp;
    const score = scoreLabel(lead);
    const badges = [
      lead.hasWebsite ? '<span class="badge badge-site">Tem site</span>' : '<span class="badge badge-warn">Sem site</span>',
      !lead.hasWebsite && lead.webPresence === "instagram" ? '<span class="badge badge-ig">Só Instagram</span>' : "",
      !lead.hasWebsite && lead.webPresence === "facebook" ? '<span class="badge badge-muted">Só Facebook</span>' : "",
      hasWhats ? '<span class="badge badge-zap">WhatsApp</span>' : phone ? '<span class="badge badge-muted">Telefone</span>' : '<span class="badge badge-muted">Sem telefone</span>',
    ].join("");
    const rating = lead.rating > 0
      ? `<span class="lead-rating">${starIcon} ${ratingText(lead)} <span>(${lead.reviews})</span></span>`
      : '<span class="lead-rating is-empty">sem nota na fonte</span>';
    return `<article class="lead-card" data-lead="${esc(lead.id)}">
      <div class="lead-top">
        <span class="cat-tile tone-${esc(lead.category)}">${icon(lead.category)}</span>
        <div class="lead-id">
          <h3 title="${esc(lead.name)}">${esc(lead.name)}</h3>
          <p>${esc(cat.label)} · ${esc(lead.neighborhood || lead.city)}</p>
        </div>
        <button class="save-btn${saved ? " is-saved" : ""}" type="button" data-save="${esc(lead.id)}" aria-pressed="${saved}" aria-label="${saved ? "Remover" : "Salvar"} ${esc(lead.name)}">${icon("bookmark")}</button>
      </div>
      <div class="lead-badges">
        ${badges}
        ${rating}
      </div>
      <p class="lead-line">${icon("pin")}<span>${esc(lead.address || "Endereço não informado")}${lead.neighborhood ? ` — ${esc(lead.neighborhood)}` : ""}</span></p>
      <p class="lead-line${phone ? "" : " is-muted"}">${icon("phone")}<span>${phone ? esc(phone) + (hasWhats ? " · provável WhatsApp" : "") : "Telefone não informado"}</span></p>
      <div class="lead-foot">
        <span class="score ${score.score >= 80 ? "score-high" : "score-mid"}" title="Potencial calculado a partir de site, WhatsApp, nota e avaliações.">${icon("spark")} ${score.text}</span>
        <div class="lead-actions">
          <button class="btn-detail" type="button" data-open-lead="${esc(lead.id)}">Detalhes</button>
          <button class="btn-zap" type="button" data-zap="${esc(lead.id)}"${phone ? "" : ' disabled title="Sem telefone cadastrado"'}>${icon("zap")} Chamar no Zap</button>
        </div>
      </div>
    </article>`;
  }

  function updateSaveButton(btn) {
    const lead = findLead(btn.dataset.save);
    if (!lead) return;
    const saved = !!state.saved[lead.id];
    btn.classList.toggle("is-saved", saved);
    btn.setAttribute("aria-pressed", saved ? "true" : "false");
    btn.setAttribute("aria-label", `${saved ? "Remover" : "Salvar"} ${lead.name}`);
  }

  function findLead(id) {
    const own = state.claims.find((entry) => entry.lead && entry.lead.id === id);
    return state.data.find((l) => l.id === id)
      || (state.saved[id] && state.saved[id].lead)
      || (own && own.lead)
      || null;
  }

  function isOwnClaim(id) {
    return state.claims.some((entry) => entry.lead && entry.lead.id === id);
  }

  /* ============ LOGIN E PROCURADOS ============ */
  let pendingProcessing = false;
  let claimsWarned = false;
  let claimsTimer = null;

  function authMeta() {
    return state.user?.user_metadata || {};
  }

  function authName() {
    const meta = authMeta();
    return String(meta.full_name || meta.name || meta.user_name || state.user?.email || "").trim();
  }

  function authFirstName() {
    return authName().split(/\s+/)[0] || "";
  }

  function authAvatar() {
    const meta = authMeta();
    return String(meta.avatar_url || meta.picture || "").trim();
  }

  function authInitial() {
    return (authName() || state.user?.email || "?").trim().charAt(0).toUpperCase() || "?";
  }

  function setSession(session) {
    state.session = session || null;
    state.user = session?.user || null;
  }

  function renderAuthButton() {
    const btn = $("#authBtn");
    const avatar = $("#authAvatar");
    const label = $("#authLabel");
    if (!btn || !avatar || !label) return;
    const user = state.user;
    btn.classList.toggle("is-logged-in", !!user);
    if (user) {
      const name = authFirstName() || "Conta";
      const picture = authAvatar();
      label.textContent = name;
      btn.title = authName() || user.email || "Sua conta";
      btn.setAttribute("aria-label", `Sua conta: ${authName() || user.email || "Google"}`);
      avatar.innerHTML = picture
        ? `<img src="${esc(picture)}" alt="${esc(authInitial())}" referrerpolicy="no-referrer">`
        : esc(authInitial());
    } else {
      label.textContent = "Entrar";
      btn.title = state.authConfigured ? "Entrar com Google" : "Login em ativação";
      btn.setAttribute("aria-label", state.authConfigured ? "Entrar com Google" : "Login em ativação");
      avatar.textContent = "?";
    }
  }

  function renderAuthModal(reason = "") {
    const body = $("#authBody");
    const title = $("#authTitle");
    if (!body) return;
    if (title) title.textContent = state.user ? "Sua conta" : "Entrar no Metier";
    if (state.user) {
      const name = authName() || "Sua conta";
      const email = state.user.email || "";
      const picture = authAvatar();
      const n = state.claims.length;
      body.innerHTML = `
        <div class="auth-account">
          <span class="auth-avatar">${picture ? `<img src="${esc(picture)}" alt="${esc(authInitial())}" referrerpolicy="no-referrer">` : esc(authInitial())}</span>
          <div><strong>${esc(name)}</strong><span>${esc(email)}</span></div>
        </div>
        <p class="auth-note">${n
          ? `${plural(n, "lead reservado", "leads reservados")} em Procurados.`
          : "Nenhum lead reservado ainda. Ao chamar alguém no WhatsApp, ele fica em Procurados."}</p>
        <div class="auth-actions">
          <button class="btn btn-primary" type="button" data-view="claimed">Ver Procurados${n ? ` (${n})` : ""}</button>
          <button class="btn btn-ghost" type="button" id="authSignOut">Sair da conta</button>
        </div>
        <p class="auth-note">A conta identifica quem chamou cada lead. Meus leads e a mensagem salva continuam neste navegador.</p>`;
      return;
    }

    if (!state.authConfigured) {
      body.innerHTML = `
        <div class="auth-provider">${googleIcon}<div><strong>Login com Google</strong><span>Ativação pendente neste servidor</span></div></div>
        <p class="auth-note">O login e os leads reservados precisam de um projeto Supabase com o provedor Google ativado.${IS_LOCAL_HOST ? " As instruções estão em <code>SUPABASE.md</code>." : " O administrador do site precisa concluir essa configuração."}</p>
        ${IS_LOCAL_HOST ? '<div class="auth-setup">No arquivo <code>.env</code> (ou no Render), preencha <code>SUPABASE_URL</code> e <code>SUPABASE_ANON_KEY</code>. Depois rode o SQL de <code>SUPABASE.md</code> e ative o Google no Supabase.</div>' : ""}
        <p class="auth-note">Enquanto isso, a busca e o WhatsApp continuam funcionando. Os leads ainda não são reservados entre contas.</p>`;
      return;
    }

    if (!supabaseClient) {
      body.innerHTML = '<p class="auth-note">Não foi possível carregar o componente de login. Verifique a conexão e recarregue a página.</p>';
      return;
    }

    body.innerHTML = `
      <div class="auth-provider">${googleIcon}<div><strong>Login com Google</strong><span>Use sua conta Gmail para reservar os leads que chamar.</span></div></div>
      ${reason ? `<p class="auth-note">${esc(reason)}</p>` : ""}
      <button class="btn btn-primary auth-google" type="button" id="googleSignIn">${googleIcon}<span>Continuar com Google</span></button>
      <p class="auth-note">Ao chamar um lead, ele sai da busca de todos e fica em <strong>Procurados</strong>, só na sua conta. É assim que duas pessoas não abordam o mesmo negócio.</p>
      <p class="auth-note">A conta é usada apenas para identificar quem reservou cada lead; nada é enviado ao negócio automaticamente.</p>`;
  }

  function openAuth(reason = "") {
    renderAuthModal(reason);
    openLayer($("#authLayer"));
  }

  function closeAuth() {
    closeLayer($("#authLayer"));
  }

  async function signInWithGoogle() {
    if (!supabaseClient) {
      toast("O componente de login não carregou. Recarregue a página.", { tone: "warn" });
      return;
    }
    const button = $("#googleSignIn");
    if (button) {
      button.disabled = true;
      button.textContent = "Abrindo o Google...";
    }
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}${location.pathname}`,
      },
    });
    if (error) {
      if (button) {
        button.disabled = false;
        button.innerHTML = `${googleIcon}<span>Continuar com Google</span>`;
      }
      toast(`Não foi possível abrir o login: ${error.message || "erro desconhecido"}.`, { tone: "warn", duration: 8000 });
    }
  }

  async function signOut() {
    if (!supabaseClient) return;
    const button = $("#authSignOut");
    if (button) {
      button.disabled = true;
      button.textContent = "Saindo...";
    }
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      if (button) {
        button.disabled = false;
        button.textContent = "Sair da conta";
      }
      toast("Não foi possível sair agora. Tente novamente.", { tone: "warn" });
      return;
    }
    setSession(null);
    state.claims = [];
    state.claimsLoading = false;
    updateClaimedCount();
    updateSavedCount();
    renderAuthButton();
    renderAuthModal();
    if (state.view === "claimed") renderClaimed();
    if (state.view === "saved") renderSaved();
    toast("Você saiu da conta. Os leads que você chamou continuam reservados.");
  }

  async function initAuth() {
    let configLoaded = false;
    try {
      const res = await fetch("/api/config", { cache: "no-store" });
      if (!res.ok) throw new Error(`config ${res.status}`);
      const config = await res.json();
      configLoaded = true;
      state.authConfigured = !!config.authConfigured;
      if (state.authConfigured) {
        if (!window.supabase || typeof window.supabase.createClient !== "function") {
          throw new Error("supabase-js não carregou");
        }
        supabaseClient = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            flowType: "pkce",
          },
        });
      }
    } catch (error) {
      if (!configLoaded) state.authConfigured = false;
      supabaseClient = null;
      console.warn("Login indisponível:", error.message || error);
    }

    state.authReady = true;
    renderAuthButton();
    renderClaimed();

    if (!supabaseClient) return;

    try {
      const { data } = await supabaseClient.auth.getSession();
      setSession(data ? data.session : null);
      renderAuthButton();
      supabaseClient.auth.onAuthStateChange((_event, session) => {
        // O callback do Supabase não deve rodar consultas assíncronas diretamente.
        setTimeout(() => { handleAuthChange(session); }, 0);
      });
      await loadClaimedIds();
      if (state.user) {
        await loadClaims();
        await processPendingClaim();
      }
      scheduleClaimsRefresh();
    } catch (error) {
      console.warn("Sessão indisponível:", error.message || error);
    }
    renderClaimed();
  }

  async function handleAuthChange(session) {
    const previous = state.user?.id || "";
    setSession(session);
    renderAuthButton();
    if (state.user) {
      await loadClaims();
      await loadClaimedIds();
      await processPendingClaim();
      scheduleClaimsRefresh();
    } else {
      state.claims = [];
      state.claimsLoading = false;
      updateClaimedCount();
      updateSavedCount();
      if (state.view === "saved") renderSaved();
      if (state.view === "claimed") renderClaimed();
    }
    if (previous !== (state.user?.id || "") && $("#authLayer").classList.contains("is-open")) {
      renderAuthModal();
    }
  }

  function scheduleClaimsRefresh() {
    clearInterval(claimsTimer);
    claimsTimer = setInterval(() => {
      if (document.hidden || !supabaseClient) return;
      loadClaimedIds();
      if (state.user) loadClaims();
    }, 60000);
  }

  async function loadClaimedIds() {
    if (!supabaseClient) return;
    try {
      const { data, error } = await supabaseClient.from("claimed_lead_ids").select("lead_id");
      if (error) throw error;
      const next = new Set((data || []).map((row) => row.lead_id).filter(Boolean));
      state.claims.forEach((entry) => next.add(entry.lead.id));
      state.claimedIds = next;
      applyClaimsToData();
      updateSavedCount();
      if (state.view === "saved") renderSaved();
      if (state.view === "claimed") renderClaimed();
    } catch (error) {
      if (!claimsWarned) {
        claimsWarned = true;
        console.warn("Não foi possível carregar os leads procurados:", error.message || error);
      }
    }
  }

  function applyClaimsToData() {
    if (!state.claimedIds.size) return;
    const before = state.data.length;
    state.data = state.data.filter((lead) => !state.claimedIds.has(lead.id));
    if (before !== state.data.length) {
      renderResults();
      renderNeighborhoodList();
    }
  }

  async function loadClaims() {
    if (!supabaseClient || !state.user) return;
    state.claimsLoading = true;
    try {
      const { data, error } = await supabaseClient
        .from("lead_claims")
        .select("lead_id, lead, claimed_at")
        .order("claimed_at", { ascending: false });
      if (error) throw error;
      state.claims = (data || [])
        .map((row) => {
          const raw = row.lead && typeof row.lead === "object" ? row.lead : {};
          return {
            lead: hydrateLead({ ...raw, id: row.lead_id || raw.id }),
            claimedAt: row.claimed_at,
          };
        })
        .filter((entry) => entry.lead && entry.lead.name);
      state.claims.forEach((entry) => state.claimedIds.add(entry.lead.id));
    } catch (error) {
      console.warn("Não foi possível carregar seus procurados:", error.message || error);
      if (!claimsWarned) {
        claimsWarned = true;
        toast("Não foi possível carregar Procurados agora.", { tone: "warn" });
      }
    } finally {
      state.claimsLoading = false;
      updateClaimedCount();
      updateSavedCount();
      if (state.view === "saved") renderSaved();
      if (state.view === "claimed") renderClaimed();
      renderAuthButton();
    }
  }

  async function claimLead(lead, { silent = false } = {}) {
    if (!supabaseClient || !state.user) return { ok: false, needLogin: true };
    const { error } = await supabaseClient.from("lead_claims").insert({
      lead_id: lead.id,
      user_id: state.user.id,
      lead: { ...lead },
    });
    if (error) {
      if (error.code === "23505") {
        markLeadClaimed(lead.id, null);
        if (!silent) {
          toast("Este lead já foi chamado por outra pessoa. Ele saiu da busca.", { tone: "warn", duration: 7500 });
        }
        return { ok: false, taken: true };
      }
      console.warn("Falha ao reservar lead:", error);
      if (!silent) toast(claimErrorText(error), { tone: "warn", duration: 8500 });
      return { ok: false, error };
    }
    markLeadClaimed(lead.id, { lead: hydrateLead(lead), claimedAt: new Date().toISOString() });
    if (!silent) {
      toast(`${lead.name} reservado em Procurados. Outras pessoas não veem mais este lead.`, { duration: 7000 });
    }
    return { ok: true };
  }

  function claimErrorText(error) {
    const code = String(error?.code || "");
    const message = String(error?.message || "");
    if (code === "42P01" || /does not exist|schema cache/i.test(message)) {
      return IS_LOCAL_HOST
        ? "A tabela de Procurados ainda não existe. Rode o SQL de SUPABASE.md no Supabase."
        : "A reserva de leads ainda não está ativa. Avise o administrador do site.";
    }
    if (code === "42501" || /row-level security|permission denied/i.test(message)) {
      return IS_LOCAL_HOST
        ? "As políticas de acesso não permitem reservar. Confira o SQL de SUPABASE.md."
        : "Não foi possível reservar este lead agora. Tente novamente.";
    }
    return "Não foi possível reservar este lead agora. Verifique a conexão e tente novamente.";
  }

  function markLeadClaimed(id, entry) {
    state.claimedIds.add(id);
    state.data = state.data.filter((lead) => lead.id !== id);
    if (entry && !state.claims.some((claim) => claim.lead.id === id)) {
      state.claims.unshift(entry);
    }
    if (state.saved[id]) {
      delete state.saved[id];
      persistSaved();
      updateSavedCount();
      refreshSaveButtons(id);
      if (state.view === "saved") renderSaved();
    }
    updateClaimedCount();
    renderResults();
    renderNeighborhoodList();
    if (state.view === "claimed") renderClaimed();
    if (state.activeLead && state.activeLead.id === id) refreshDrawerSaveState();
  }

  async function releaseClaim(id) {
    if (!supabaseClient || !state.user) return;
    const entry = state.claims.find((claim) => claim.lead.id === id);
    if (!entry) return;
    if (!window.confirm(`Devolver ${entry.lead.name} para a busca de todos? Outra pessoa poderá chamar este lead.`)) return;
    const { error } = await supabaseClient.from("lead_claims").delete().eq("lead_id", id);
    if (error) {
      console.warn("Falha ao devolver lead:", error);
      toast("Não foi possível devolver o lead agora. Tente novamente.", { tone: "warn" });
      return;
    }
    state.claims = state.claims.filter((claim) => claim.lead.id !== id);
    state.claimedIds.delete(id);
    updateClaimedCount();
    updateSavedCount();
    renderClaimed();
    if (state.view === "saved") renderSaved();
    toast(`${entry.lead.name} voltou para a busca. Faça uma nova busca para vê-lo novamente.`);
  }

  function queuePendingClaim(lead, message) {
    saveJSON(PENDING_CLAIM_KEY, { lead: { ...lead }, message: message || "", at: Date.now() });
  }

  async function processPendingClaim() {
    if (pendingProcessing || !supabaseClient || !state.user) return;
    const pending = loadJSON(PENDING_CLAIM_KEY, null);
    if (!pending || !pending.lead || !pending.lead.id) return;
    if (pending.at && Date.now() - Number(pending.at) > 30 * 60 * 1000) {
      localStorage.removeItem(PENDING_CLAIM_KEY);
      return;
    }
    pendingProcessing = true;
    try {
      const lead = hydrateLead(pending.lead);
      const result = await claimLead(lead, { silent: true });
      if (result.ok || result.taken) localStorage.removeItem(PENDING_CLAIM_KEY);
      if (result.ok) {
        toast(`${lead.name} reservado em Procurados.`);
        closeAuth();
        openZap(lead, pending.message || buildPitch(lead, state.offer, state.pitchVariant[lead.id] || 0), { claimed: true });
      } else if (result.taken) {
        toast("Este lead já foi chamado por outra pessoa. Ele saiu da busca.", { tone: "warn", duration: 7500 });
      }
    } finally {
      pendingProcessing = false;
    }
  }

  function updateClaimedCount() {
    const n = state.claims.length;
    const badge = $("#claimedCount");
    if (!badge) return;
    badge.textContent = n > 99 ? "99+" : String(n);
    badge.hidden = n === 0;
  }

  function renderClaimed() {
    updateClaimedCount();
    const stats = $("#claimedStats");
    if (!stats) return;
    const all = state.claims;
    const whats = all.filter((entry) => entry.lead.whatsapp).length;
    const cities = new Set(all.map((entry) => String(entry.lead.city || "").trim()).filter(Boolean)).size;
    stats.innerHTML = [
      ["Procurados", all.length, true],
      ["Com WhatsApp", whats, false],
      ["Cidades", cities, false],
    ].map(([label, value, accent]) => `<div class="stat-card"><span>${label}</span><strong class="${accent ? "accent" : ""}">${value}</strong></div>`).join("");

    const empty = $("#claimedEmpty");
    const grid = $("#claimedGrid");
    const loginBtn = $("#claimedLoginBtn");
    const title = $("#claimedEmptyTitle");
    const text = $("#claimedEmptyText");
    if (!empty || !grid || !loginBtn || !title || !text) return;

    if (!state.authReady) {
      grid.innerHTML = "";
      empty.hidden = false;
      title.textContent = "Verificando a sua conta...";
      text.textContent = "Aguarde um instante enquanto conferimos o login e os leads reservados.";
      loginBtn.hidden = true;
      return;
    }

    if (!state.user) {
      grid.innerHTML = "";
      empty.hidden = false;
      loginBtn.hidden = false;
      title.textContent = state.authConfigured ? "Entre para ver seus Procurados" : "Login ainda não ativado";
      text.textContent = state.authConfigured
        ? "Os leads que você chamar ficam reservados na sua conta. Entre com Google para ver a sua lista."
        : "O login com Google e a reserva de leads precisam ser configurados no servidor. Enquanto isso, a busca e o WhatsApp continuam funcionando.";
      loginBtn.textContent = state.authConfigured ? "Entrar com Google" : "Entenda o login";
      return;
    }

    loginBtn.hidden = true;
    if (!all.length) {
      grid.innerHTML = "";
      empty.hidden = false;
      title.textContent = state.claimsLoading ? "Carregando seus Procurados..." : "Nenhum lead procurado ainda";
      text.textContent = state.claimsLoading
        ? "Buscando os leads reservados na sua conta."
        : "Ao chamar um lead no WhatsApp, ele sai da busca de todos e aparece aqui, só na sua conta.";
      return;
    }

    empty.hidden = true;
    grid.innerHTML = all.map(renderClaimedCard).join("");
  }

  function renderClaimedCard(entry) {
    const lead = entry.lead;
    const cat = categoryOf(lead.category);
    const claimedDate = new Date(entry.claimedAt || Date.now());
    const date = `${String(claimedDate.getDate()).padStart(2, "0")}/${String(claimedDate.getMonth() + 1).padStart(2, "0")}`;
    const phone = lead.phone ? formatPhone(lead.phone) : "";
    return `<article class="saved-card claimed-card">
      <div class="saved-card-head">
        <span class="cat-tile tone-${esc(lead.category)}">${icon(lead.category)}</span>
        <div class="saved-card-title">
          <button type="button" data-open-lead="${esc(lead.id)}" title="Abrir detalhes de ${esc(lead.name)}">${esc(lead.name)}</button>
          <p>${esc(cat.label)} · ${esc(lead.city)}${lead.neighborhood ? `, ${esc(lead.neighborhood)}` : ""}</p>
        </div>
        <span class="badge badge-claimed">Procurado</span>
      </div>
      <div class="saved-card-meta">
        ${lead.whatsapp ? '<span class="badge badge-zap">WhatsApp</span>' : phone ? '<span class="badge badge-muted">Telefone</span>' : '<span class="badge badge-muted">Sem telefone</span>'}
        <span class="badge badge-muted">${esc(sourceLabel(lead.source))}</span>
        ${phone ? `<span class="mono" style="font-size:8px;text-transform:none;letter-spacing:0">${esc(phone)}</span>` : ""}
      </div>
      <div class="saved-card-foot">
        <span class="saved-date">chamado ${date}</span>
        <div class="saved-actions">
          <button class="link-mini" type="button" data-release-claim="${esc(lead.id)}">Devolver à busca</button>
          <button class="btn-zap" type="button" data-claimed-zap="${esc(lead.id)}"${phone ? "" : ' disabled title="Sem telefone cadastrado"'}>${icon("zap")} WhatsApp</button>
        </div>
      </div>
    </article>`;
  }

  /* ============ SUGESTÕES DE CIDADE ============ */
  function positionCitySuggest() {
    const box = $("#citySuggest");
    const input = $("#cityInput");
    if (!box || !input || box.hidden) return;
    const rect = input.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 280), window.innerWidth - 24);
    const left = Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - width - 8));
    let top = rect.bottom + 6;
    let maxHeight = Math.min(320, window.innerHeight - top - 12);
    if (maxHeight < 150) {
      maxHeight = Math.min(320, rect.top - 12);
      top = Math.max(8, rect.top - maxHeight - 6);
    }
    box.style.width = `${width}px`;
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;
    box.style.maxHeight = `${Math.max(120, maxHeight)}px`;
  }

  function hideCitySuggest() {
    const box = $("#citySuggest");
    const input = $("#cityInput");
    if (box) {
      box.hidden = true;
      box.innerHTML = "";
    }
    if (input) {
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }
    cityOptions = [];
    cityActive = -1;
  }

  function closeCitySuggest() {
    clearTimeout(cityTimer);
    cityTimer = null;
    if (cityAbort) {
      cityAbort.abort();
      cityAbort = null;
    }
    cityToken += 1;
    hideCitySuggest();
  }

  function setCityActive(index) {
    if (!cityOptions.length) return;
    cityActive = (index + cityOptions.length) % cityOptions.length;
    const box = $("#citySuggest");
    if (!box) return;
    $$(".city-option", box).forEach((option, optionIndex) => {
      const active = optionIndex === cityActive;
      option.classList.toggle("is-active", active);
      option.setAttribute("aria-selected", active ? "true" : "false");
    });
    $("#cityInput").setAttribute("aria-activedescendant", `cityOption${cityActive}`);
    const active = box.querySelector(`#cityOption${cityActive}`);
    if (active) active.scrollIntoView({ block: "nearest" });
  }

  function renderCitySuggest(message = "") {
    const box = $("#citySuggest");
    const input = $("#cityInput");
    if (!box || !input) return;
    if (message) {
      box.innerHTML = `<div class="city-suggest-status" role="status">${esc(message)}</div>`;
    } else {
      box.innerHTML = cityOptions.map((place, index) => `
        <button class="city-option${index === cityActive ? " is-active" : ""}" type="button" role="option" id="cityOption${index}" tabindex="-1" data-city-index="${index}" aria-selected="${index === cityActive ? "true" : "false"}">
          <span class="city-option-name">${esc(place.name)}</span>
          <span class="city-option-context">${esc(place.context || place.label)}</span>
        </button>`).join("") + '<div class="city-suggest-note" aria-hidden="true">Sugestões · © OpenStreetMap</div>';
    }
    box.hidden = false;
    input.setAttribute("aria-expanded", "true");
    positionCitySuggest();
  }

  async function fetchCitySuggestions(query) {
    cityToken += 1;
    const token = cityToken;
    if (cityAbort) cityAbort.abort();
    const controller = new AbortController();
    cityAbort = controller;
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const res = await fetch(`/api/cities?q=${encodeURIComponent(query)}`, { cache: "no-store", signal: controller.signal });
      const data = await res.json().catch(() => ({}));
      if (token !== cityToken) return;
      if (!res.ok) throw new Error(data.error || `erro ${res.status}`);
      cityOptions = Array.isArray(data.places) ? data.places : [];
      cityActive = -1;
      renderCitySuggest(cityOptions.length ? "" : "Nenhuma cidade encontrada. Inclua o país ou o estado.");
    } catch (error) {
      if (token !== cityToken) return;
      cityOptions = [];
      if (error.name === "AbortError") {
        renderCitySuggest("As sugestões demoraram demais. Digite a cidade e busque.");
      } else {
        renderCitySuggest("Sugestões indisponíveis agora. Digite a cidade e busque.");
      }
    } finally {
      clearTimeout(timer);
      if (cityAbort === controller) cityAbort = null;
    }
  }

  function scheduleCitySuggestions(value) {
    closeCitySuggest();
    const query = String(value || "").trim();
    if (query.length < 2) return;
    cityTimer = setTimeout(() => {
      renderCitySuggest("Buscando cidades...");
      fetchCitySuggestions(query);
    }, 350);
  }

  function selectCity(place) {
    if (!place || !place.label) return;
    const input = $("#cityInput");
    input.value = place.label;
    state.city = place.label;
    state.neighborhood = "";
    $("#neighborhoodInput").value = "";
    closeCitySuggest();
    renderNeighborhoodList();
    updateSearchCount();
    persistPrefs();
    input.focus({ preventScroll: true });
  }

  /* ============ INIT ============ */
  function init() {
    $("#cityInput").value = state.city;
    $("#neighborhoodInput").value = state.neighborhood;
    $("#siteOnlyToggle").setAttribute("aria-checked", state.onlyNoSite ? "true" : "false");
    renderOffers();
    renderCategories();
    renderNeighborhoodList();
    updateSavedCount();
    updateSourceUI();
    updateSearchCount();
    bindEvents();
    reportAuthRedirectError();

    const initialView = viewFromHash();
    setView(initialView, { scroll: false, updateHash: false });
    renderResults();
    renderClaimed();
    if (initialView !== "search") {
      requestAnimationFrame(() => scrollToView(initialView, { instant: true }));
    }

    initAuth();
    checkServer();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden || !supabaseClient) return;
      loadClaimedIds();
      if (state.user) loadClaims();
    });
  }

  function viewFromHash() {
    if (location.hash === "#meus-leads") return "saved";
    if (location.hash === "#procurados") return "claimed";
    return "search";
  }

  function viewTarget(view) {
    if (view === "saved") return $("#savedView");
    if (view === "claimed") return $("#claimedView");
    return $("#searchConsole");
  }

  function scrollToView(view, { instant = false } = {}) {
    const target = viewTarget(view);
    if (!target) return;
    const header = $("#siteHeader");
    const behavior = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    const offset = (header ? header.offsetHeight : 74) + 8;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior });
  }

  function reportAuthRedirectError() {
    const hashParams = new URLSearchParams(location.hash.replace(/^#/, ""));
    const searchParams = new URLSearchParams(location.search);
    const description = hashParams.get("error_description") || searchParams.get("error_description");
    if (!description) return;
    toast(`Login não concluído: ${description}`, { tone: "warn", duration: 10000 });
    if (hashParams.has("error")) {
      history.replaceState(null, "", `${location.pathname}${location.search}#buscar`);
    }
  }

  async function checkServer() {
    const timeoutMs = IS_LOCAL_HOST ? 4500 : 70000;
    let timer = null;
    let wakeTimer = null;
    if (!IS_LOCAL_HOST) {
      wakeTimer = setTimeout(() => {
        if (state.mode !== "checking") return;
        const stripText = $("#sourceText");
        const hint = $("#cityHint");
        if (stripText) stripText.textContent = "Acordando o serviço público... isso pode levar até um minuto.";
        if (hint) hint.textContent = "Aguarde · acordando o serviço";
      }, 5000);
    }
    try {
      const controller = new AbortController();
      timer = setTimeout(() => controller.abort(), timeoutMs);
      const res = await fetch("/api/health", { cache: "no-store", signal: controller.signal });
      if (!res.ok) throw new Error(`servidor respondeu ${res.status}`);
      const data = await res.json();
      state.serverReady = true;
      state.googleReady = !!data.google;
      state.allowKeySave = data.allowKeySave !== false;
      state.osmReady = data.osm !== false;
      state.mode = state.googleReady ? "google" : "osm";
      updateSourceUI();
      updateSearchCount();
      renderResults();
    } catch {
      state.serverReady = false;
      state.mode = "offline";
      state.hasSearched = true;
      state.lastError = IS_LOCAL_HOST
        ? "O servidor local está offline. Abra o terminal dentro da pasta garimpa e rode `python server.py`; depois recarregue esta página."
        : "O serviço público demorou para responder. Recarregue a página em alguns segundos.";
      updateSourceUI();
      updateSearchCount();
      renderResults();
      toast(IS_LOCAL_HOST
        ? "Servidor local offline. Sem ele, não é possível consultar lugares reais."
        : "Serviço público indisponível agora. Recarregue a página em alguns segundos.", { tone: "warn", duration: 8000 });
    } finally {
      if (timer) clearTimeout(timer);
      if (wakeTimer) clearTimeout(wakeTimer);
    }
  }

  function onScroll() {
    $("#siteHeader").classList.toggle("is-scrolled", window.scrollY > 8);
  }

  /* ============ MEUS LEADS ============ */
  function savedEntries() {
    return Object.values(state.saved)
      .filter((entry) => entry.lead && !state.claimedIds.has(entry.lead.id))
      .sort((a, b) => b.savedAt - a.savedAt);
  }

  function filteredSaved() {
    const all = savedEntries();
    return state.savedFilter === "all" ? all : all.filter((entry) => entry.status === state.savedFilter);
  }

  function updateSavedCount() {
    const n = savedEntries().length;
    const badge = $("#savedCount");
    if (!badge) return;
    badge.textContent = n > 99 ? "99+" : String(n);
    badge.hidden = n === 0;
    const exportLabel = $("#exportLabel");
    if (exportLabel) exportLabel.textContent = n ? `Exportar CSV (${n})` : "Exportar CSV";
  }

  function renderSaved() {
    const all = savedEntries();
    const list = filteredSaved();
    updateSavedCount();

    const semSite = all.filter((e) => !e.lead.hasWebsite).length;
    const whats = all.filter((e) => e.lead.whatsapp).length;
    const fechados = all.filter((e) => e.status === "fechado").length;
    $("#savedStats").innerHTML = [
      ["Salvos", all.length, true],
      ["Sem site", semSite, false],
      ["Com WhatsApp", whats, false],
      ["Fechados", fechados, false],
    ].map(([label, value, accent]) => `<div class="stat-card"><span>${label}</span><strong class="${accent ? "accent" : ""}">${value}</strong></div>`).join("");

    const tabs = [{ id: "all", label: "Todos" }, ...STATUSES].map((status) => {
      const count = status.id === "all" ? all.length : all.filter((e) => e.status === status.id).length;
      return `<button class="status-tab${state.savedFilter === status.id ? " is-active" : ""}" type="button" role="tab" aria-selected="${state.savedFilter === status.id}" data-status-tab="${status.id}">
        ${status.id === "all" ? "" : `<span class="status-dot tone-${STATUS_MAP[status.id].tone}"></span>`}${status.label}<span class="tab-count">${count}</span>
      </button>`;
    }).join("");
    $("#statusTabs").innerHTML = tabs;

    if (!all.length) {
      $("#savedGrid").innerHTML = "";
      $("#savedEmpty").hidden = false;
      return;
    }

    $("#savedEmpty").hidden = true;
    if (!list.length) {
      $("#savedGrid").innerHTML = '<div class="inline-empty">Nenhum lead com este status. Troque a aba para ver o restante da sua lista.</div>';
      return;
    }
    $("#savedGrid").innerHTML = list.map(renderSavedCard).join("");
  }

  function renderSavedCard(entry) {
    const lead = entry.lead;
    const cat = categoryOf(lead.category);
    const status = STATUS_MAP[entry.status] || STATUSES[0];
    const savedDate = new Date(entry.savedAt);
    const date = `${String(savedDate.getDate()).padStart(2, "0")}/${String(savedDate.getMonth() + 1).padStart(2, "0")}`;
    const zip = lead.phone ? formatPhone(lead.phone) : "";
    return `<article class="saved-card">
      <div class="saved-card-head">
        <span class="cat-tile tone-${esc(lead.category)}">${icon(lead.category)}</span>
        <div class="saved-card-title">
          <button type="button" data-open-lead="${esc(lead.id)}" title="Abrir detalhes de ${esc(lead.name)}">${esc(lead.name)}</button>
          <p>${esc(cat.label)} · ${esc(lead.city)}${lead.neighborhood ? `, ${esc(lead.neighborhood)}` : ""}</p>
        </div>
        <button class="remove-btn" type="button" data-remove-saved="${esc(lead.id)}" aria-label="Remover ${esc(lead.name)} da lista">${icon("trash")}</button>
      </div>
      <div class="saved-card-meta">
        ${lead.hasWebsite ? '<span class="badge badge-site">Tem site</span>' : '<span class="badge badge-warn">Sem site</span>'}
        ${lead.whatsapp ? '<span class="badge badge-zap">WhatsApp</span>' : zip ? '<span class="badge badge-muted">Telefone</span>' : '<span class="badge badge-muted">Sem telefone</span>'}
        <span class="badge badge-muted">${esc(sourceLabel(lead.source))}</span>
        ${zip ? `<span class="mono" style="font-size:8px;text-transform:none;letter-spacing:0">${esc(zip)}</span>` : ""}
      </div>
      ${entry.note ? `<p class="saved-note">${esc(entry.note)}</p>` : ""}
      <div class="saved-card-foot">
        <span class="saved-status">
          <span class="status-dot tone-${status.tone}" aria-hidden="true"></span>
          <select data-status-for="${esc(lead.id)}" aria-label="Status de ${esc(lead.name)}">
            ${STATUSES.map((s) => `<option value="${s.id}"${s.id === entry.status ? " selected" : ""}>${s.label}</option>`).join("")}
          </select>
          ${icon("chevron")}
        </span>
        <span class="saved-date">salvo ${date}</span>
        <div class="saved-actions">
          <button class="btn-zap" type="button" data-zap="${esc(lead.id)}"${zip ? "" : ' disabled title="Sem telefone cadastrado"'}>${icon("zap")} Chamar</button>
        </div>
      </div>
    </article>`;
  }

  function saveLead(lead, { status, silent = false, message } = {}) {
    const existing = state.saved[lead.id];
    state.saved[lead.id] = {
      lead: hydrateLead(lead),
      status: STATUS_MAP[status] ? status : existing ? existing.status : "novo",
      note: existing ? existing.note : "",
      savedAt: existing ? existing.savedAt : Date.now(),
    };
    persistSaved();
    updateSavedCount();
    refreshSaveButtons(lead.id);
    if (state.view === "saved") renderSaved();
    refreshDrawerSaveState();
    if (!silent) toast(message || `${lead.name} salvo em Meus leads.`);
    return state.saved[lead.id];
  }

  function removeSaved(id, { undo = true, silent = false } = {}) {
    const entry = state.saved[id];
    if (!entry) return;
    delete state.saved[id];
    persistSaved();
    updateSavedCount();
    refreshSaveButtons(id);
    if (state.activeLead && state.activeLead.id === id) refreshDrawerSaveState();
    if (state.view === "saved") renderSaved();
    if (!silent) {
      toast(`${entry.lead.name} saiu da sua lista.`, {
        action: undo ? {
          label: "Desfazer",
          onClick: () => {
            state.saved[id] = entry;
            persistSaved();
            updateSavedCount();
            refreshSaveButtons(id);
            if (state.view === "saved") renderSaved();
            toast("Lead restaurado.");
          },
        } : undefined,
      });
    }
  }

  function toggleSave(lead) {
    if (!lead) return;
    if (state.claimedIds.has(lead.id)) {
      toast("Este lead já foi chamado e está em Procurados.", { tone: "warn" });
      return;
    }
    if (state.saved[lead.id]) removeSaved(lead.id);
    else saveLead(lead);
  }

  function refreshSaveButtons(id) {
    $$("[data-save]").forEach((btn) => {
      if (btn.dataset.save === id) updateSaveButton(btn);
    });
  }

  function refreshDrawerSaveState() {
    if (!state.activeLead) return;
    const id = state.activeLead.id;
    const entry = state.saved[id];
    const claimed = state.claimedIds.has(id);
    const btn = $("#drawerSave");
    if (btn) {
      btn.classList.toggle("is-saved", !!entry || claimed);
      btn.innerHTML = `${icon(claimed ? "check" : "bookmark")} ${claimed ? "Em Procurados" : entry ? "Salvo" : "Salvar lead"}`;
      btn.setAttribute("aria-pressed", entry || claimed ? "true" : "false");
      btn.disabled = claimed;
      btn.title = claimed ? "Este lead está em Procurados" : "";
    }
    const select = $("#drawerStatus");
    if (select && entry) select.value = entry.status;
  }

  function setSavedStatus(id, status) {
    const entry = state.saved[id];
    if (!entry || !STATUS_MAP[status]) return;
    entry.status = status;
    persistSaved();
    if (state.activeLead && state.activeLead.id === id) refreshDrawerSaveState();
    if (state.view === "saved") renderSaved();
  }

  function setSavedNote(id, note) {
    const entry = state.saved[id];
    if (!entry) return;
    entry.note = String(note || "").trim();
    persistSaved();
    if (state.view === "saved") renderSaved();
  }

  function exportCSV() {
    const list = filteredSaved();
    if (!list.length) {
      toast("Nenhum lead para exportar. Salve um lead primeiro.", { tone: "warn" });
      return;
    }
    const cell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const rows = [[
      "Fonte", "Nome", "Categoria", "Cidade", "Bairro", "Endereço", "Telefone", "WhatsApp",
      "Site", "Nota", "Avaliações", "Status", "Anotações", "Salvo em",
    ]];
    list.forEach((entry) => {
      const l = entry.lead;
      rows.push([
        sourceLabel(l.source),
        l.name,
        categoryOf(l.category).label,
        l.city,
        l.neighborhood,
        l.address,
        formatPhone(l.phone),
        l.whatsapp ? "sim" : "não",
        l.hasWebsite ? "sim" : "não",
        l.rating ? String(l.rating).replace(".", ",") : "",
        l.reviews,
        (STATUS_MAP[entry.status] || STATUSES[0]).label,
        entry.note,
        new Date(entry.savedAt).toLocaleDateString("pt-BR"),
      ]);
    });
    const csv = "\uFEFF" + rows.map((row) => row.map(cell).join(";")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `metier-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast(`${plural(list.length, "lead exportado", "leads exportados")} em CSV.`);
  }

  /* ============ ABORDAGEM ============ */
  function buildPitch(lead, offerId = state.offer, variant = 0) {
    const cat = categoryOf(lead.category);
    const city = lead.city || state.city || "sua cidade";
    const hello = variant % 2 ? "Olá! Tudo bem?" : "Oi! Tudo bem?";
    const insta = !lead.hasWebsite && lead.webPresence === "instagram";
    const reviews = Number(lead.reviews) || 0;
    const hasSite = lead.hasWebsite;
    const reviewBit = lead.rating >= 4.5 && reviews >= 20
      ? ` ${lead.name} tem ${reviews} avaliações e nota ${ratingText(lead)} no perfil público, o que mostra movimento.`
      : reviews > 0 ? ` São ${reviews} avaliações no perfil público até agora.` : "";

    switch (offerId) {
      case "site":
        if (hasSite) {
          return `${hello} Dei uma olhada no site de vocês e queria mostrar duas melhorias rápidas, principalmente no celular. Trabalho com sites para ${cat.plural} e posso te enviar uma ideia de versão mais rápida, com ${cat.value} e o WhatsApp em destaque. Faz sentido eu te mostrar?`;
        }
        return variant % 2
          ? `${hello} Achei ${lead.name} ${insta ? "no Instagram" : "no mapa"} e senti falta de um lugar com as informações completas de vocês: ${cat.value}, horários e contato. Eu crio sites para ${cat.plural} em ${city}. Quer que eu te mande uma prévia sem compromisso?`
          : `${hello} Encontrei ${lead.name} no mapa e vi que vocês ainda não têm um site. Eu crio sites para ${cat.plural} em ${city}, com ${cat.value}, além de um botão direto para o WhatsApp. Posso te mostrar um modelo pronto para o seu segmento?`;
      case "social":
        return variant % 2
          ? `${hello} Encontrei ${lead.name} no mapa${insta ? " e vi que o Instagram de vocês é a principal vitrine" : ""}. Eu cuido de redes sociais para ${cat.plural}: conteúdo, bio, destaques e uma rotina que leva mais gente para o WhatsApp. Quer ver uma proposta?`
          : `${hello} ${lead.name} aparece na busca local, mas muita gente ainda não encontra o perfil de vocês.${reviewBit} Eu ajudo ${cat.plural} a transformar essa procura em conversas: planejo conteúdo, bio e publicações que chamam para o WhatsApp. Posso te mostrar como funcionaria?`;
      case "ads":
        return variant % 2
          ? `${hello} Pesquisei ${cat.plural} em ${city} e não vi ${lead.name} entre os anúncios. Eu trabalho com tráfego pago local e posso montar uma campanha simples para trazer mais conversas no WhatsApp. Quer que eu te mostre um cenário?`
          : `${hello} ${lead.name} aparece na busca local, mas quem procura ${cat.plural} em ${city} nem sempre encontra vocês.${reviewBit} Eu trabalho com anúncios locais e posso ajudar a aparecer para quem está pronto para comprar. Vamos conversar?`;
      case "sistema":
        return variant % 2
          ? `${hello} Vi que ${lead.name} tem ${reviews || "várias"} avaliações e imagino que a agenda e o atendimento no WhatsApp tomem um bom tempo. Eu implanto um sistema simples de agendamento para ${cat.plural}, com confirmação automática e lembrete. Quer que eu te mostre como funcionaria?`
          : `${hello} Encontrei ${lead.name} no mapa e fiquei pensando na rotina de vocês: agendamentos, confirmações e mensagens no WhatsApp. Eu monto um sistema de agendamento para ${cat.plural} que organiza isso e reduz faltas. Posso te enviar uma demonstração?`;
      case "identidade":
        return variant % 2
          ? `${hello} Encontrei ${lead.name} no mapa e queria conversar sobre a identidade visual de vocês. Eu crio logo, cores e materiais para ${cat.plural} usarem no Instagram, no WhatsApp e na fachada. Posso te mostrar alguns exemplos?`
          : `${hello} ${lead.name} tem presença local${insta ? " e um Instagram ativo" : ""}, mas uma marca consistente ajuda a ser lembrada. Eu trabalho com identidade visual para ${cat.plural}: logo, paleta e aplicações. Quer que eu te mande uma ideia?`;
      case "manutencao":
        if (!hasSite) {
          return `${hello} Encontrei ${lead.name} no mapa e vi que vocês ainda não têm site. Se a ideia é começar, eu cuido da criação e da manutenção para ${cat.plural} — site rápido, atualizado e com o WhatsApp em destaque. Posso te mostrar como ficaria?`;
        }
        return variant % 2
          ? `${hello} Dei uma olhada no site de vocês e queria mostrar alguns ajustes rápidos de manutenção: velocidade, fotos, textos e segurança. Eu cuido disso para ${cat.plural} sem você precisar entender de tecnologia. Quer que eu faça uma análise?`
          : `${hello} Passei pelo site de vocês e senti que ele poderia estar mais atualizado. Eu faço manutenção e pequenas melhorias para ${cat.plural} — conteúdo, fotos, velocidade e segurança. Posso te mandar um diagnóstico rápido, sem compromisso?`;
      default:
        return `${hello} Encontrei ${lead.name} no mapa e queria conversar sobre a presença digital de vocês. Eu trabalho com ${cat.value} para ${cat.plural}. Posso te mostrar uma ideia?`;
    }
  }

  function whyPoints(lead) {
    const points = [];
    const src = sourceLabel(lead.source);
    if (lead.hasWebsite) points.push("Já tem site — a conversa pode focar em melhoria, performance e manutenção.");
    else points.push(`Sem site na fonte (${src}) — a lacuna que o seu serviço resolve.`);

    if (lead.whatsapp) points.push("Celular na fonte — provável WhatsApp para uma abordagem direta.");
    else if (lead.phone) points.push("Telefone na fonte — confirme se o número também atende no WhatsApp.");
    else points.push("Sem telefone na fonte — vale procurar o Instagram ou visitar o negócio.");

    if (lead.reviews >= 40 && lead.rating >= 4.4) {
      points.push(`${ratingText(lead)}★ em ${lead.reviews} avaliações — negócio ativo e com demanda.`);
    } else if (lead.reviews > 0) {
      points.push(`${lead.reviews} avaliações na fonte — confira o contexto antes de abordar.`);
    } else {
      points.push("Ainda sem nota na fonte — confira o perfil público antes de abordar.");
    }

    if (!lead.hasWebsite && lead.webPresence === "instagram") {
      points.push("Presença só no Instagram — dá para centralizar informações, portfólio e contato em um site.");
    } else if (!lead.hasWebsite && lead.webPresence === "facebook") {
      points.push("Presença só no Facebook — boa abertura para uma presença digital própria.");
    }
    return points.slice(0, 4);
  }

  function signalCard(label, value, sub, tone) {
    return `<div class="signal"><span>${label}</span><strong class="${tone || ""}">${esc(value)}</strong><small>${esc(sub)}</small></div>`;
  }

  function presenceInfo(lead) {
    if (lead.webPresence === "instagram") return { value: "Só Instagram", sub: "sem site próprio", tone: "warn" };
    if (lead.webPresence === "facebook") return { value: "Só Facebook", sub: "sem site próprio", tone: "warn" };
    if (lead.webPresence === "site" || lead.hasWebsite) return { value: "Site próprio", sub: "presença encontrada", tone: "neutral" };
    return { value: "Sem presença", sub: "nem site nem rede", tone: "warn" };
  }

  /* ============ DRAWER ============ */
  function openLead(id) {
    const lead = findLead(id);
    if (!lead) return;
    state.activeLead = lead;
    if (!state.drafts[lead.id]) {
      state.drafts[lead.id] = buildPitch(lead, state.offer, state.pitchVariant[lead.id] || 0);
    }
    renderDrawer(lead);
    openDrawer();
  }

  function renderDrawer(lead) {
    const cat = categoryOf(lead.category);
    const entry = state.saved[lead.id];
    const claimed = state.claimedIds.has(lead.id);
    const status = entry ? entry.status : "novo";
    const presence = presenceInfo(lead);
    const phone = lead.phone ? formatPhone(lead.phone) : "";
    const pitch = state.drafts[lead.id] || buildPitch(lead, state.offer, state.pitchVariant[lead.id] || 0);
    const messageMode = state.messageMode === "custom" ? "custom" : "generated";
    const customPreview = hasCustomMessage() ? fillTemplate(state.customMessage, lead) : "";
    const canOpen = !!waNumber(lead.phone, lead.country);
    const whatsTone = lead.whatsapp ? "ok" : lead.phone ? "neutral" : "warn";
    const whatsValue = lead.whatsapp ? "Provável" : lead.phone ? "Telefone" : "Não informado";
    const whatsSub = !lead.phone
      ? "busque outro canal"
      : canOpen
        ? lead.whatsapp
          ? phone
          : "confirme se tem WhatsApp"
        : "sem DDI · confirme antes";
    const metaValue = lead.rating ? `${ratingText(lead)}★` : "Sem nota";
    const metaSub = lead.reviews
      ? plural(lead.reviews, "avaliação", "avaliações")
      : lead.source === "openstreetmap"
        ? "fonte aberta, sem notas"
        : "sem avaliações";
    const source = sourceLabel(lead.source);

    $("#drawerContent").innerHTML = `
      <div class="drawer-inner">
        <header class="drawer-head">
          <span class="cat-tile tone-${esc(lead.category)}">${icon(lead.category)}</span>
          <div class="drawer-title">
            <h2 id="drawerTitle">${esc(lead.name)}</h2>
            <p>${esc(cat.label)} · ${esc(lead.city)}${lead.neighborhood ? `, ${esc(lead.neighborhood)}` : ""} · ${esc(source)}</p>
          </div>
          <button class="icon-btn" type="button" id="drawerClose" aria-label="Fechar detalhes">${icon("close")}</button>
        </header>
        <div class="drawer-body">
          ${claimed ? `<p class="drawer-claim">${icon("check")}<span>Este lead está em <strong>Procurados</strong>, reservado para a sua conta.</span></p>` : ""}
          <div class="signal-grid">
            ${signalCard(lead.source === "google" ? "Google" : "OSM", metaValue, metaSub, lead.rating >= 4.5 ? "ok" : "neutral")}
            ${signalCard("Site", lead.hasWebsite ? "Site próprio" : "Não encontrado", lead.hasWebsite ? "presença encontrada" : "oportunidade para site", lead.hasWebsite ? "neutral" : "warn")}
            ${signalCard("WhatsApp", whatsValue, whatsSub, whatsTone)}
            ${signalCard("Presença", presence.value, presence.sub, presence.tone)}
          </div>

          <section class="drawer-block">
            <div class="drawer-block-head"><h3>Endereço</h3></div>
            <p class="address-line">${esc(lead.address || "Endereço não informado")}${lead.neighborhood ? ` — ${esc(lead.neighborhood)}` : ""}${lead.city ? `, ${esc(lead.city)}` : ""}</p>
            <a class="drawer-link" href="${esc(mapsLink(lead))}" target="_blank" rel="noopener noreferrer">Ver no Google Maps ${icon("arrow")}</a>
            ${lead.source === "openstreetmap" && lead.sourceUrl ? `<a class="drawer-link" href="${esc(lead.sourceUrl)}" target="_blank" rel="noopener noreferrer">Ver no OpenStreetMap ${icon("arrow")}</a>` : ""}
            ${phone && !waNumber(lead.phone, lead.country) ? '<p class="pitch-hint">O telefone veio sem código do país. Confira o número completo antes de abrir o WhatsApp.</p>' : ""}
          </section>

          <section class="drawer-block">
            <div class="drawer-block-head"><h3>Por que vale a abordagem</h3></div>
            <ul class="why-list">
              ${whyPoints(lead).map((point) => `<li>${icon("check")}<span>${esc(point)}</span></li>`).join("")}
            </ul>
          </section>

          <section class="drawer-block message-block">
            <div class="drawer-block-head">
              <h3>Mensagem</h3>
              <div class="message-tabs" role="tablist" aria-label="Escolha o tipo de mensagem">
                <button class="message-tab${messageMode === "generated" ? " is-active" : ""}" type="button" role="tab" aria-selected="${messageMode === "generated"}" data-message-tab="generated">Gerada</button>
                <button class="message-tab${messageMode === "custom" ? " is-active" : ""}" type="button" role="tab" aria-selected="${messageMode === "custom"}" data-message-tab="custom">Minha mensagem</button>
              </div>
            </div>
            <div class="message-pane" data-message-pane="generated"${messageMode === "custom" ? " hidden" : ""}>
              <textarea class="pitch-box" id="drawerPitch" aria-label="Mensagem gerada para este lead">${esc(pitch)}</textarea>
              <p class="pitch-hint">Gerada com o seu serviço e os sinais deste lead. Edite à vontade antes de enviar.</p>
            </div>
            <div class="message-pane" data-message-pane="custom"${messageMode === "custom" ? "" : " hidden"}>
              <textarea class="pitch-box" id="drawerCustom" aria-label="Minha mensagem salva" placeholder="Escreva a sua mensagem. Use os atalhos abaixo para personalizar por lead.">${esc(state.customMessage)}</textarea>
              <div class="token-row" id="customTokens" aria-label="Atalhos para personalizar a mensagem">
                ${MESSAGE_TOKENS.map(([id, label]) => `<button class="token-chip" type="button" data-token="${id}" title="Inserir ${esc(label)}">{${id}}</button>`).join("")}
              </div>
              <p class="pitch-hint">Fica salva neste navegador e é usada em todos os leads. Os atalhos são trocados pelos dados de cada negócio.</p>
              <div class="custom-preview">
                <span class="mono">PRÉVIA NESTE LEAD</span>
                <p id="customPreviewText"${customPreview ? "" : ' class="is-empty"'}>${esc(customPreview || "Escreva sua mensagem para ver a prévia com os dados deste lead.")}</p>
              </div>
            </div>
            <div class="message-foot">
              <button class="link-mini" type="button" id="drawerCopy">Copiar</button>
              <button class="link-mini" type="button" id="drawerRegen"${messageMode === "custom" ? " hidden" : ""}>Outra versão</button>
              <span class="message-foot-spacer"></span>
              <button class="link-mini" type="button" id="customModel"${messageMode === "custom" ? "" : " hidden"}>Usar modelo</button>
              <button class="link-mini" type="button" id="customClear"${messageMode === "custom" ? "" : " hidden"}>Limpar</button>
              <button class="link-mini link-mini-accent" type="button" id="customSave"${messageMode === "custom" ? "" : " hidden"}>Salvar mensagem</button>
            </div>
          </section>

          <section class="drawer-block">
            <div class="drawer-block-head"><h3>Seu acompanhamento</h3></div>
            <label class="field-inline">
              <span>Status</span>
              <span class="status-select-wrap">
                <select id="drawerStatus">
                  ${STATUSES.map((s) => `<option value="${s.id}"${s.id === status ? " selected" : ""}>${s.label}</option>`).join("")}
                </select>
                ${icon("chevron")}
              </span>
            </label>
            <label class="field-inline">
              <span>Anotações</span>
              <textarea class="note-box" id="drawerNote" placeholder="Ex.: falei no WhatsApp, pediu para retornar na terça...">${esc(entry ? entry.note : "")}</textarea>
            </label>
            <p class="pitch-hint">${claimed ? "Este lead está em Procurados. Use a aba Procurados para acompanhar os contatos já chamados." : entry ? "Este lead está em Meus leads. Suas alterações são salvas automaticamente." : "Ao mudar o status ou escrever uma nota, o lead entra em Meus leads."}</p>
          </section>
        </div>
        <footer class="drawer-foot">
          <button class="btn btn-ghost btn-save${entry || claimed ? " is-saved" : ""}" type="button" id="drawerSave" aria-pressed="${entry || claimed ? "true" : "false"}"${claimed ? " disabled title=\"Este lead está em Procurados\"" : ""}>${icon(claimed ? "check" : "bookmark")} ${claimed ? "Em Procurados" : entry ? "Salvo" : "Salvar lead"}</button>
          <button class="btn btn-primary" type="button" id="drawerZap"${phone ? "" : " disabled"}>${icon("zap")} ${phone ? "Chamar no Zap" : "Sem telefone"}</button>
        </footer>
      </div>`;

    $("#drawerClose").addEventListener("click", () => closeDrawer());
    $("#drawerSave").addEventListener("click", () => toggleSave(lead));
    $("#drawerZap").addEventListener("click", () => {
      const message = currentDrawerMessage(lead);
      if (state.messageMode === "custom" && !message) {
        toast("Escreva sua mensagem ou use o modelo antes de chamar no Zap.", { tone: "warn" });
        $("#drawerCustom").focus({ preventScroll: true });
        return;
      }
      startWhatsApp(lead, message);
    });
    $("#drawerCopy").addEventListener("click", async () => {
      const ok = await copyText(currentDrawerMessage(lead));
      toast(ok ? "Mensagem copiada. É só colar no WhatsApp." : "Não foi possível copiar automaticamente.", { tone: ok ? "ok" : "warn" });
    });
    $("#drawerRegen").addEventListener("click", () => {
      const next = ((state.pitchVariant[lead.id] || 0) + 1) % 2;
      state.pitchVariant[lead.id] = next;
      const text = buildPitch(lead, state.offer, next);
      state.drafts[lead.id] = text;
      $("#drawerPitch").value = text;
      toast("Outra versão da mensagem gerada.");
    });
    $("#drawerPitch").addEventListener("input", (e) => {
      state.drafts[lead.id] = e.target.value;
    });
    $$(".message-tab").forEach((tab) => {
      tab.addEventListener("click", () => setMessageMode(tab.dataset.messageTab));
    });
    $("#drawerCustom").addEventListener("input", (e) => {
      state.customMessage = e.target.value;
      persistCustomMessage();
      updateCustomPreview(lead);
    });
    $("#customTokens").addEventListener("click", (event) => {
      const chip = event.target.closest("[data-token]");
      if (!chip) return;
      insertMessageToken(chip.dataset.token);
    });
    $("#customModel").addEventListener("click", () => {
      const area = $("#drawerCustom");
      if (area.value.trim() && !window.confirm("Substituir a mensagem atual pelo modelo?")) return;
      area.value = CUSTOM_MESSAGE_MODEL;
      state.customMessage = area.value;
      persistCustomMessage({ immediate: true });
      updateCustomPreview(lead);
      area.focus({ preventScroll: true });
      toast("Modelo inserido. Edite com o seu jeito de falar.");
    });
    $("#customClear").addEventListener("click", () => {
      const area = $("#drawerCustom");
      if (area.value.trim() && !window.confirm("Limpar a sua mensagem salva?")) return;
      area.value = "";
      state.customMessage = "";
      persistCustomMessage({ immediate: true });
      updateCustomPreview(lead);
      area.focus({ preventScroll: true });
      toast("Mensagem limpa. A mensagem gerada continua disponível na outra aba.");
    });
    $("#customSave").addEventListener("click", () => {
      persistCustomMessage({ immediate: true });
      toast("Mensagem salva. Ela será usada nos próximos leads.", { duration: 6000 });
    });
    $("#drawerStatus").addEventListener("change", (e) => {
      const next = e.target.value;
      if (!state.saved[lead.id]) {
        saveLead(lead, { status: next, silent: true });
        toast("Lead salvo em Meus leads com o status escolhido.");
      } else {
        setSavedStatus(lead.id, next);
      }
      refreshDrawerSaveState();
    });
    $("#drawerNote").addEventListener("change", (e) => {
      const note = e.target.value.trim();
      if (!state.saved[lead.id]) {
        if (!note) return;
        saveLead(lead, { status: $("#drawerStatus").value, silent: true });
        toast("Lead salvo em Meus leads com a sua anotação.");
      }
      setSavedNote(lead.id, note);
    });
  }

  function currentDrawerMessage(lead) {
    if (state.messageMode === "custom") {
      const area = $("#drawerCustom");
      return fillTemplate(area ? area.value : state.customMessage, lead);
    }
    const area = $("#drawerPitch");
    const text = area ? area.value.trim() : "";
    return text || buildPitch(lead, state.offer, state.pitchVariant[lead.id] || 0);
  }

  function updateCustomPreview(lead) {
    if (!lead) return;
    const area = $("#drawerCustom");
    const raw = area ? area.value : state.customMessage;
    const preview = raw.trim() ? fillTemplate(raw, lead) : "";
    const el = $("#customPreviewText");
    if (!el) return;
    el.textContent = preview || "Escreva sua mensagem para ver a prévia com os dados deste lead.";
    el.classList.toggle("is-empty", !preview);
  }

  function setMessageMode(mode) {
    state.messageMode = mode === "custom" ? "custom" : "generated";
    $$(".message-tab").forEach((tab) => {
      const active = tab.dataset.messageTab === state.messageMode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    $$("[data-message-pane]").forEach((pane) => {
      pane.hidden = pane.dataset.messagePane !== state.messageMode;
    });
    ["drawerRegen", "customModel", "customClear", "customSave"].forEach((id) => {
      const el = $(`#${id}`);
      if (!el) return;
      el.hidden = id === "drawerRegen"
        ? state.messageMode !== "generated"
        : state.messageMode !== "custom";
    });
    if (state.activeLead) updateCustomPreview(state.activeLead);
  }

  function insertMessageToken(token) {
    const area = $("#drawerCustom");
    if (!area) return;
    const start = typeof area.selectionStart === "number" ? area.selectionStart : area.value.length;
    const end = typeof area.selectionEnd === "number" ? area.selectionEnd : area.value.length;
    const snippet = `{${token}}`;
    area.value = area.value.slice(0, start) + snippet + area.value.slice(end);
    area.focus({ preventScroll: true });
    area.selectionStart = area.selectionEnd = start + snippet.length;
    state.customMessage = area.value;
    persistCustomMessage();
    updateCustomPreview(state.activeLead);
  }

  function openDrawer() {
    lastFocus = document.activeElement;
    const drawer = $("#drawer");
    const scrim = $("#scrim");
    drawer.hidden = false;
    scrim.hidden = false;
    void drawer.offsetWidth;
    drawer.classList.add("is-open");
    scrim.classList.add("is-open");
    document.body.classList.add("is-locked");
    setTimeout(() => {
      const close = $("#drawerClose");
      if (close) close.focus({ preventScroll: true });
    }, 70);
  }

  function closeDrawer({ restoreFocus = true } = {}) {
    const drawer = $("#drawer");
    const scrim = $("#scrim");
    if (!drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    scrim.classList.remove("is-open");
    syncLock();
    if (customMessageTimer) persistCustomMessage({ immediate: true });
    state.activeLead = null;
    setTimeout(() => {
      if (!drawer.classList.contains("is-open")) drawer.hidden = true;
      if (!scrim.classList.contains("is-open")) scrim.hidden = true;
    }, 310);
    if (restoreFocus && lastFocus && document.contains(lastFocus)) {
      setTimeout(() => lastFocus.focus({ preventScroll: true }), 120);
    }
  }

  /* ============ WHATSAPP ============ */
  function openZapFor(id) {
    const lead = findLead(id);
    if (!lead) return;
    const custom = hasCustomMessage() ? fillTemplate(state.customMessage, lead) : "";
    const message = custom || state.drafts[lead.id] || buildPitch(lead, state.offer, state.pitchVariant[lead.id] || 0);
    startWhatsApp(lead, message);
  }

  async function startWhatsApp(lead, message) {
    if (!lead) return;
    const canOpen = !!waNumber(lead.phone, lead.country);
    if (!canOpen) {
      openZap(lead, message);
      return;
    }
    if (state.claimedIds.has(lead.id)) {
      if (isOwnClaim(lead.id)) openZap(lead, message, { claimed: true });
      else toast("Este lead já foi chamado por outra pessoa. Ele saiu da busca.", { tone: "warn", duration: 7000 });
      return;
    }
    // Sem Supabase configurado, o app segue funcionando como antes.
    if (!state.authConfigured) {
      openZap(lead, message);
      return;
    }
    if (!state.user) {
      queuePendingClaim(lead, message);
      openAuth("Entre com Google para reservar este lead. Assim que entrar, a conversa continua daqui.");
      toast("Entre com Google para reservar este lead antes de chamar.", { duration: 7000 });
      return;
    }
    if (state.claiming.has(lead.id)) return;
    state.claiming.add(lead.id);
    try {
      const result = await claimLead(lead);
      if (result.ok) openZap(lead, message, { claimed: true });
    } finally {
      state.claiming.delete(lead.id);
    }
  }

  function openZap(lead, message, { claimed = false } = {}) {
    const initial = (lead.name || "?").trim().charAt(0).toUpperCase();
    const phone = lead.phone ? formatPhone(lead.phone) : "";
    const source = sourceLabel(lead.source);
    const number = waNumber(lead.phone, lead.country);
    const canOpen = !!number;
    const reserved = claimed || isOwnClaim(lead.id);
    const note = !lead.phone
      ? `Sem telefone na fonte (${source}). Procure o negócio no Instagram ou no mapa e registre o contato manualmente.`
      : !canOpen
        ? `O telefone veio da fonte (${source}) sem código do país. Confirme o DDI e se o número tem WhatsApp antes de montar o link. A mensagem abaixo pode ser copiada.`
        : `O telefone veio da fonte (${source}). Confirme se este número tem WhatsApp antes de enviar. O link abre a conversa em uma nova aba.`;
    const primary = !lead.phone
      ? '<button class="btn btn-primary" type="button" disabled>Sem telefone</button>'
      : canOpen
        ? `<a class="btn btn-primary" href="${esc(waLink(lead.phone, message, lead.country))}" target="_blank" rel="noopener noreferrer" id="openZapLink">${icon("zap")} Abrir no WhatsApp</a>`
        : '<button class="btn btn-primary" type="button" disabled>Número sem DDI</button>';

    $("#zapContent").innerHTML = `
      <div class="zap-contact">
        <div class="zap-avatar">${esc(initial)}</div>
        <div class="zap-contact-info">
          <strong>${esc(lead.name)}</strong>
          <span>${esc(phone || "sem telefone")} · ${esc(source)} ${lead.whatsapp ? "· celular" : lead.phone ? "· confirme o WhatsApp" : ""}</span>
        </div>
        <span class="badge ${lead.whatsapp ? "badge-zap" : "badge-muted"}">${lead.whatsapp ? "WhatsApp provável" : "Telefone"}</span>
      </div>
      <div class="zap-preview">
        <div class="zap-top">
          <div class="zap-avatar">${esc(initial)}</div>
          <div><strong>${esc(lead.name)}</strong><span>${esc(phone || "sem telefone")}</span></div>
        </div>
        <div class="zap-chat"><div class="zap-bubble">${esc(message)}<time>Agora</time></div></div>
      </div>
      <p class="zap-note">${icon("info")}<span>${note}</span></p>
      ${reserved ? `<p class="zap-claim">${icon("check")}<span>Reservado em <strong>Procurados</strong> para a sua conta. Outras pessoas não veem mais este lead na busca.</span></p>` : ""}
      <div class="zap-actions">
        <button class="btn btn-ghost" type="button" id="copyZap">${icon("copy")} Copiar mensagem</button>
        ${primary}
      </div>
      ${lead.phone && !reserved ? `<button class="text-btn zap-mark" type="button" id="markContacted">Marcar como contatado</button>` : ""}`;

    openLayer($("#zapLayer"));
    $("#copyZap").addEventListener("click", async () => {
      const ok = await copyText(message);
      toast(ok ? "Mensagem copiada. É só colar no WhatsApp." : "Não foi possível copiar automaticamente.", { tone: ok ? "ok" : "warn" });
    });
    const mark = $("#markContacted");
    if (mark) {
      mark.addEventListener("click", () => {
        const entry = state.saved[lead.id];
        if (!entry) {
          saveLead(lead, { status: "contatado", silent: true });
          toast(`${lead.name} salvo e marcado como contatado.`);
        } else if (entry.status === "novo") {
          setSavedStatus(lead.id, "contatado");
          toast(`${lead.name} marcado como contatado.`);
        } else {
          toast(`Status mantido: ${(STATUS_MAP[entry.status] || STATUSES[0]).label}.`);
        }
        refreshDrawerSaveState();
        closeLayer($("#zapLayer"));
      });
    }
  }

  /* ============ MODAIS ============ */
  function syncLock() {
    const open = ["#drawer", "#zapLayer", "#howLayer", "#keyLayer", "#authLayer"].some((sel) => {
      const el = $(sel);
      return el && !el.hidden && el.classList.contains("is-open");
    });
    document.body.classList.toggle("is-locked", open);
  }

  function openLayer(layer) {
    lastFocus = document.activeElement;
    layer.hidden = false;
    void layer.offsetWidth;
    layer.classList.add("is-open");
    document.body.classList.add("is-locked");
    setTimeout(() => {
      const closer = layer.querySelector("[data-close-zap], [data-close-how], [data-close-key], [data-close-auth]");
      if (closer) closer.focus({ preventScroll: true });
    }, 70);
  }

  function closeLayer(layer) {
    if (!layer || !layer.classList.contains("is-open")) return;
    layer.classList.remove("is-open");
    syncLock();
    setTimeout(() => {
      if (!layer.classList.contains("is-open")) layer.hidden = true;
    }, 240);
    if (lastFocus && document.contains(lastFocus)) {
      setTimeout(() => lastFocus.focus({ preventScroll: true }), 140);
    }
  }

  function openHow() {
    openLayer($("#howLayer"));
  }

  function closeHow() {
    closeLayer($("#howLayer"));
  }

  function closeZap() {
    closeLayer($("#zapLayer"));
  }

  function openKey() {
    if (state.allowKeySave === false) {
      toast("A chave do Google é configurada no servidor desta versão pública.", { tone: "warn" });
      return;
    }
    const error = $("#keyError");
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }
    const input = $("#keyInput");
    if (input) input.value = "";
    openLayer($("#keyLayer"));
    setTimeout(() => input && input.focus({ preventScroll: true }), 80);
  }

  function closeKey() {
    closeLayer($("#keyLayer"));
  }

  async function saveKey(event) {
    event.preventDefault();
    if (state.allowKeySave === false) {
      toast("A chave do Google é configurada no servidor desta versão pública.", { tone: "warn" });
      return;
    }
    const input = $("#keyInput");
    const error = $("#keyError");
    const button = $("#keySave");
    const key = input ? input.value.trim() : "";
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }
    if (key.length < 20) {
      if (error) {
        error.textContent = "Cole a chave completa da API. Ela costuma começar com “AIza” e ter cerca de 39 caracteres.";
        error.hidden = false;
      }
      return;
    }
    if (button) {
      button.disabled = true;
      button.textContent = "Salvando...";
    }
    try {
      const res = await fetch("/api/key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `erro ${res.status}`);
      state.serverReady = true;
      state.googleReady = true;
      state.mode = "google";
      state.lastSource = "";
      state.data = [];
      state.hasSearched = false;
      state.visible = 8;
      updateSourceUI();
      updateSearchCount();
      renderResults();
      closeKey();
      toast("Chave salva neste computador. Faça uma busca para usar o Google Places.", { duration: 6000 });
    } catch (err) {
      if (error) {
        error.textContent = err.message || "Não foi possível salvar a chave.";
        error.hidden = false;
      }
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = "Salvar chave";
      }
    }
  }

  function trapFocus(event, container) {
    if (event.key !== "Tab") return;
    const items = $$('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])', container)
      .filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ============ TOAST E CÓPIA ============ */
  function toast(message, { tone = "ok", duration = 4200, action } = {}) {
    const stack = $("#toastStack");
    const el = document.createElement("div");
    el.className = `toast${tone === "warn" ? " toast-warn" : ""}`;
    el.innerHTML = `${icon(tone === "warn" ? "info" : "check")}<span class="toast-message">${esc(message)}</span>`;
    let timer;
    const dismiss = () => {
      if (el.classList.contains("is-leaving")) return;
      clearTimeout(timer);
      el.classList.add("is-leaving");
      setTimeout(() => el.remove(), 220);
    };
    if (action) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "toast-action";
      button.textContent = action.label;
      button.addEventListener("click", () => {
        action.onClick();
        dismiss();
      });
      el.appendChild(button);
    }
    stack.appendChild(el);
    while (stack.children.length > 3) stack.firstElementChild.remove();
    timer = setTimeout(dismiss, duration);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        area.remove();
        return ok;
      } catch {
        return false;
      }
    }
  }

  /* ============ NAVEGAÇÃO ============ */
  function setView(view, { scroll = true, updateHash = true } = {}) {
    if (!["search", "saved", "claimed"].includes(view)) view = "search";
    state.view = view;
    $("#resultsView").hidden = view !== "search";
    $("#savedView").hidden = view !== "saved";
    $("#claimedView").hidden = view !== "claimed";
    $$(".main-nav .nav-link[data-view]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === view);
    });
    if (view === "saved") renderSaved();
    if (view === "claimed") renderClaimed();
    if (updateHash) {
      const hash = view === "saved" ? "#meus-leads" : view === "claimed" ? "#procurados" : "#buscar";
      if (location.hash !== hash) history.pushState(null, "", hash);
    }
    if (scroll) scrollToView(view);
  }

  /* ============ EVENTOS ============ */
  function bindEvents() {
    $("#offerGrid").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-offer]");
      if (!btn) return;
      state.offer = btn.dataset.offer;
      renderOffers();
      persistPrefs();
      updateSearchCount();
    });

    $("#categoryGrid").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-category]");
      if (!btn) return;
      const id = btn.dataset.category;
      if (state.categories.includes(id)) {
        state.categories = state.categories.filter((c) => c !== id);
      } else if (state.categories.length >= MAX_CATEGORIES) {
        toast(`Escolha até ${MAX_CATEGORIES} tipos de negócio por busca.`, { tone: "warn" });
        return;
      } else {
        state.categories = [...state.categories, id];
      }
      renderCategories();
      updateSearchCount();
      persistPrefs();
    });

    $("#categoryNote").addEventListener("click", () => {
      if (!state.categories.length) return;
      state.categories = [];
      renderCategories();
      updateSearchCount();
      persistPrefs();
    });

    $("#cityInput").addEventListener("input", (event) => {
      state.city = event.target.value;
      renderNeighborhoodList();
      updateSearchCount();
      persistPrefs();
      scheduleCitySuggestions(event.target.value);
    });

    $("#cityInput").addEventListener("keydown", (event) => {
      const box = $("#citySuggest");
      const open = box && !box.hidden;
      if (event.key === "Escape") {
        if (open) {
          event.preventDefault();
          closeCitySuggest();
        }
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (!open) {
          if (event.currentTarget.value.trim().length >= 2) {
            event.preventDefault();
            scheduleCitySuggestions(event.currentTarget.value);
          }
          return;
        }
        if (!cityOptions.length) return;
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        setCityActive(cityActive < 0 ? (step === 1 ? 0 : cityOptions.length - 1) : cityActive + step);
        return;
      }
      if (event.key === "Enter" && open) {
        if (cityActive >= 0 && cityOptions[cityActive]) {
          event.preventDefault();
          event.stopImmediatePropagation();
          selectCity(cityOptions[cityActive]);
        } else {
          closeCitySuggest();
        }
      }
    });

    $("#cityInput").addEventListener("blur", () => {
      setTimeout(() => {
        const input = $("#cityInput");
        const box = $("#citySuggest");
        if (!box || box.hidden) return;
        if (document.activeElement === input) return;
        if (box.contains(document.activeElement)) return;
        closeCitySuggest();
      }, 90);
    });

    $("#citySuggest").addEventListener("pointerdown", (event) => {
      event.preventDefault();
    });

    $("#citySuggest").addEventListener("click", (event) => {
      const option = event.target.closest("[data-city-index]");
      if (!option) return;
      const place = cityOptions[Number(option.dataset.cityIndex)];
      selectCity(place);
    });

    document.addEventListener("pointerdown", (event) => {
      const box = $("#citySuggest");
      if (!box || box.hidden) return;
      if (event.target.closest("#citySuggest") || event.target === $("#cityInput")) return;
      closeCitySuggest();
    });

    const repositionCitySuggest = () => {
      const box = $("#citySuggest");
      if (box && !box.hidden) positionCitySuggest();
    };
    window.addEventListener("resize", repositionCitySuggest);
    window.addEventListener("scroll", repositionCitySuggest, true);

    $("#neighborhoodInput").addEventListener("input", (event) => {
      state.neighborhood = event.target.value;
      updateSearchCount();
      persistPrefs();
    });

    ["#cityInput", "#neighborhoodInput", "#resultSearch"].forEach((sel) => {
      $(sel).addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        if (sel === "#resultSearch") {
          state.q = event.target.value;
          state.visible = 8;
          renderResults();
        } else {
          runSearch({ scroll: true });
        }
      });
    });

    $("#siteOnlyToggle").addEventListener("click", () => {
      state.onlyNoSite = !state.onlyNoSite;
      $("#siteOnlyToggle").setAttribute("aria-checked", state.onlyNoSite ? "true" : "false");
      updateSearchCount();
      persistPrefs();
    });

    $("#searchBtn").addEventListener("click", () => runSearch({ scroll: true }));

    let qTimer;
    $("#resultSearch").addEventListener("input", (event) => {
      const value = event.target.value;
      clearTimeout(qTimer);
      qTimer = setTimeout(() => {
        state.q = value;
        state.visible = 8;
        renderResults();
      }, 130);
    });

    $("#filterRow").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-filter]");
      if (!btn) return;
      const key = btn.dataset.filter;
      state.filters[key] = !state.filters[key];
      state.visible = 8;
      renderResults();
    });

    $("#sortSelect").addEventListener("change", (event) => {
      state.sort = event.target.value;
      state.visible = 8;
      renderResults();
    });

    $("#clearFilters").addEventListener("click", () => {
      clearAllFilters();
      state.visible = 8;
      renderResults();
    });

    $("#emptyReset").addEventListener("click", () => {
      if (state.lastError) {
        runSearch({ scroll: false });
        return;
      }
      if (state.baseCount === 0) {
        const cityInput = $("#cityInput");
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
        $("#searchConsole").scrollIntoView({ behavior, block: "start" });
        cityInput.focus({ preventScroll: true });
        cityInput.select();
        return;
      }
      clearAllFilters();
      state.visible = 8;
      renderResults();
    });

    $("#emptyWiden").addEventListener("click", () => {
      state.neighborhood = "";
      $("#neighborhoodInput").value = "";
      renderNeighborhoodList();
      persistPrefs();
      state.visible = 8;
      runSearch({ scroll: false });
    });

    $("#loadMore").addEventListener("click", () => {
      state.visible += 8;
      renderResults();
    });

    $("#exportBtn").addEventListener("click", exportCSV);

    $("#statusTabs").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-status-tab]");
      if (!btn) return;
      state.savedFilter = btn.dataset.statusTab;
      renderSaved();
    });

    $("#savedGrid").addEventListener("change", (event) => {
      const select = event.target.closest("[data-status-for]");
      if (!select) return;
      setSavedStatus(select.dataset.statusFor, select.value);
    });

    $("#scrim").addEventListener("click", () => closeDrawer());
    $("#zapLayer").addEventListener("click", (event) => {
      if (event.target === event.currentTarget) closeZap();
    });
    $("#howLayer").addEventListener("click", (event) => {
      if (event.target === event.currentTarget) closeHow();
    });
    $("#keyLayer").addEventListener("click", (event) => {
      if (event.target === event.currentTarget) closeKey();
    });
    $("#authLayer").addEventListener("click", (event) => {
      if (event.target === event.currentTarget) closeAuth();
    });
    $("#authBtn").addEventListener("click", () => openAuth());
    $("#claimedLoginBtn").addEventListener("click", () => openAuth());
    $("#authBody").addEventListener("click", (event) => {
      if (event.target.closest("#googleSignIn")) signInWithGoogle();
      else if (event.target.closest("#authSignOut")) signOut();
    });
    $("#connectGoogleBtn").addEventListener("click", openKey);
    $("#keyForm").addEventListener("submit", saveKey);

    document.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const viewBtn = target.closest("[data-view]");
      if (viewBtn) {
        event.preventDefault();
        if ($("#authLayer").classList.contains("is-open")) closeAuth();
        setView(viewBtn.dataset.view);
        return;
      }
      if (target.closest("[data-open-how]")) {
        openHow();
        return;
      }
      if (target.closest("[data-close-how]")) {
        closeHow();
        return;
      }
      if (target.closest("[data-close-zap]")) {
        closeZap();
        return;
      }
      if (target.closest("[data-close-key]")) {
        closeKey();
        return;
      }
      const openBtn = target.closest("[data-open-lead]");
      if (openBtn) {
        openLead(openBtn.dataset.openLead);
        return;
      }
      const saveBtn = target.closest("[data-save]");
      if (saveBtn) {
        toggleSave(findLead(saveBtn.dataset.save));
        return;
      }
      const zapBtn = target.closest("[data-zap], [data-claimed-zap]");
      if (zapBtn) {
        openZapFor(zapBtn.dataset.zap || zapBtn.dataset.claimedZap);
        return;
      }
      const releaseBtn = target.closest("[data-release-claim]");
      if (releaseBtn) {
        releaseClaim(releaseBtn.dataset.releaseClaim);
        return;
      }
      if (target.closest("[data-close-auth]")) {
        closeAuth();
        return;
      }
      const removeBtn = target.closest("[data-remove-saved]");
      if (removeBtn) {
        removeSaved(removeBtn.dataset.removeSaved);
      }
    });

    document.addEventListener("keydown", (event) => {
      const zapLayer = $("#zapLayer");
      const howLayer = $("#howLayer");
      const keyLayer = $("#keyLayer");
      const authLayer = $("#authLayer");
      const drawer = $("#drawer");
      const zapOpen = zapLayer.classList.contains("is-open");
      const howOpen = howLayer.classList.contains("is-open");
      const keyOpen = keyLayer.classList.contains("is-open");
      const authOpen = authLayer.classList.contains("is-open");
      const drawerOpen = drawer.classList.contains("is-open");

      if (event.key === "Escape") {
        if (authOpen) { closeAuth(); return; }
        if (keyOpen) { closeKey(); return; }
        if (zapOpen) { closeZap(); return; }
        if (howOpen) { closeHow(); return; }
        if (drawerOpen) { closeDrawer(); return; }
      }
      if (authOpen) { trapFocus(event, $(".auth-modal", authLayer)); return; }
      if (keyOpen) { trapFocus(event, $(".key-modal", keyLayer)); return; }
      if (zapOpen) { trapFocus(event, $(".zap-modal", zapLayer)); return; }
      if (howOpen) { trapFocus(event, $(".info-modal", howLayer)); return; }
      if (drawerOpen) { trapFocus(event, drawer); }
    });

    window.addEventListener("hashchange", () => {
      const target = viewFromHash();
      if (target !== state.view) setView(target, { updateHash: false });
    });

    window.addEventListener("popstate", () => {
      const target = viewFromHash();
      if (target !== state.view) setView(target, { updateHash: false });
    });
  }

  function clearAllFilters() {
    state.filters = { whatsapp: false, rating: false, high: false, instagram: false, saved: false };
    state.q = "";
    const search = $("#resultSearch");
    if (search) search.value = "";
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();


