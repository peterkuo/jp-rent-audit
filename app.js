'use strict';

(() => {
  const el = id => document.getElementById(id);
  const langKey = 'jp-rent-audit.language';
  const stateKey = 'jp-rent-audit.state.v1';
  const language = el('language');
  const dialog = document.querySelector('dialog');
  const fmtYen = n => '¥' + Math.max(0, Math.round(Number(n) || 0)).toLocaleString('en-US');

  function formatTemplate(str, vars = {}) {
    return String(str || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ''));
  }

  function parseRent(value) {
    const text = String(value ?? '').trim().replace(/[０-９，]/g,
      ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
    if (!/^(?:[0-9]+|[1-9][0-9]{0,2}(?:,[0-9]{3})+)$/.test(text)) return null;
    const yen = Number(text.replaceAll(',', ''));
    return yen <= 99999999 ? yen : null;
  }

  function parseYen(raw) {
    const normalized = String(raw ?? '')
      .replace(/[０-９]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
      .replace(/[^\d]/g, '');
    if (!normalized) return 0;
    const num = Number(normalized);
    if (!Number.isFinite(num)) return 0;
    return Math.min(99999999, Math.max(0, Math.round(num)));
  }

  const SAMPLE_PRESET = () => ({
    schemaVersion: 1,
    rent: 85000,
    mgmt: 5000,
    property: '',
    tone: 'soft',
    items: [
      { id: 'brokerage', amount: 93500, negotiate: true },
      { id: 'disinfection', amount: 22000, negotiate: true },
      { id: 'support24', amount: 16500, negotiate: true },
      { id: 'key_exchange', amount: 22000, negotiate: true },
      { id: 'fire_insurance', amount: 22000, negotiate: true },
      { id: 'admin', amount: 11000, negotiate: true },
      { id: 'reikin', amount: 85000, negotiate: false },
      { id: 'shikikin', amount: 85000, negotiate: false },
      { id: 'guarantor', amount: 45000, negotiate: false },
      { id: 'cleaning', amount: 38500, negotiate: false },
      { id: 'advance_rent', amount: 90000, negotiate: false }
    ]
  });

  const DEFAULT_IDS = [
    'brokerage', 'disinfection', 'support24', 'admin', 'key_exchange',
    'fire_insurance', 'reikin', 'shikikin', 'guarantor', 'cleaning', 'advance_rent'
  ];

  function normalizeState(raw) {
    const base = SAMPLE_PRESET();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    const rent = Object.hasOwn(raw, 'rent') ? parseRent(raw.rent) : base.rent;
    const mgmt = Number.isFinite(Number(raw.mgmt)) ? Math.min(99999999, Math.max(0, Math.round(Number(raw.mgmt)))) : base.mgmt;
    const property = typeof raw.property === 'string' ? raw.property.slice(0, 60) : '';
    const tone = raw.tone === 'firm' ? 'firm' : 'soft';
    const rawItems = Array.isArray(raw.items) ? raw.items : [];
    const byId = new Map();
    const customs = [];
    for (const entry of rawItems) {
      if (!entry || typeof entry !== 'object') continue;
      const amount = Math.min(99999999, Math.max(0, Math.round(Number(entry.amount) || 0)));
      const negotiate = Boolean(entry.negotiate);
      if (typeof entry.id === 'string' && DEFAULT_IDS.includes(entry.id) && !byId.has(entry.id)) {
        byId.set(entry.id, { id: entry.id, amount, negotiate });
      } else if (typeof entry.id === 'string' && entry.id.startsWith('custom_') && typeof entry.label === 'string' && entry.label.trim()) {
        const customType = ['junk', 'negotiable', 'contract'].includes(entry.customType) ? entry.customType : 'negotiable';
        customs.push({
          id: entry.id.slice(0, 40),
          custom: true,
          label: entry.label.trim().slice(0, 48),
          customType,
          amount,
          negotiate
        });
      }
    }
    const items = [];
    for (const def of base.items) {
      items.push(byId.get(def.id) || { id: def.id, amount: 0, negotiate: false });
    }
    for (const c of customs.slice(0, 20)) items.push(c);
    return { schemaVersion: 1, rent, mgmt, property, tone, items };
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(stateKey);
      if (!saved) return SAMPLE_PRESET();
      return normalizeState(JSON.parse(saved));
    } catch {
      return SAMPLE_PRESET();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(stateKey, JSON.stringify(state));
    } catch {}
  }

  let state = loadState();
  let undoSnapshot = null;
  let undoTimer = null;
  let toastTimer = null;
  const expandedZeroIds = new Set();

  function showUndoBar(hintKey) {
    const bar = el('undoBar');
    const txt = el('undoText');
    if (txt) {
      txt.dataset.text = hintKey;
      txt.textContent = dict()[hintKey] || '';
    }
    if (bar) bar.hidden = false;
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      if (bar) bar.hidden = true;
      undoSnapshot = null;
    }, 8000);
  }

  // Global error escape hatch
  const errorBanner = el('errorBanner');
  function showFatalError() {
    if (errorBanner) errorBanner.hidden = false;
  }
  window.addEventListener('error', showFatalError);
  window.addEventListener('unhandledrejection', showFatalError);
  if (el('resetAppBtn')) {
    el('resetAppBtn').onclick = () => {
      try { localStorage.removeItem(stateKey); } catch {}
      state = SAMPLE_PRESET();
      if (el('rentInput')) el('rentInput').value = String(state.rent);
      if (el('mgmtInput')) el('mgmtInput').value = String(state.mgmt);
      if (el('propertyInput')) el('propertyInput').value = state.property;
      syncToneButtons();
      renderAll();
      if (errorBanner) errorBanner.hidden = true;
    };
  }

  function currentLang() {
    return document.documentElement.lang === 'ja' ? 'ja' : 'en';
  }

  function dict() {
    return messages[currentLang()] || messages.en;
  }

  function showToast(text) {
    const toast = el('toast');
    if (!toast) return;
    toast.textContent = text;
    toast.hidden = false;
    try {
      if (typeof toast.showPopover === 'function' && !toast.matches(':popover-open')) {
        toast.showPopover();
      }
    } catch {}
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      try {
        if (typeof toast.hidePopover === 'function' && toast.matches(':popover-open')) {
          toast.hidePopover();
        }
      } catch {}
      toast.hidden = true;
    }, 1800);
  }

  // Audit classification engine
  function auditItem(item, rent, mgmt, t) {
    const amount = item.amount || 0;
    if (amount <= 0) {
      return { status: 'ok', savings: 0, note: t.note_zero };
    }

    if (item.custom) {
      if (item.customType === 'junk') return { status: 'junk', savings: amount, note: t.note_custom_junk };
      if (item.customType === 'negotiable') return { status: 'negotiable', savings: amount, note: t.note_custom_negotiable };
      return { status: 'ok', savings: 0, note: t.note_custom_contract };
    }

    const halfCap = Math.round(rent * 0.55);
    const fullCap = Math.round(rent * 1.1);
    const baseTotal = rent + mgmt;

    switch (item.id) {
      case 'brokerage': {
        if (rent <= 0) {
          return {
            status: 'negotiable',
            savings: 0,
            note: t.note_brokerage_no_rent
          };
        }
        if (amount > fullCap) {
          const mgmtFull = Math.round(baseTotal * 1.1);
          const nearMgmt = mgmt > 0 && Math.abs(amount - mgmtFull) <= 100;
          return {
            status: 'overcap',
            savings: Math.max(0, amount - halfCap),
            note: nearMgmt
              ? formatTemplate(t.note_brokerage_mgmt, { half: fmtYen(halfCap).slice(1), full: fmtYen(fullCap).slice(1) })
              : formatTemplate(t.note_brokerage_overcap, { full: fmtYen(fullCap).slice(1) })
          };
        }
        if (amount > halfCap) {
          const mgmtHalf = Math.round(baseTotal * 0.55);
          const nearMgmtHalf = mgmt > 0 && Math.abs(amount - mgmtHalf) <= 100;
          return {
            status: 'negotiable',
            savings: Math.max(0, amount - halfCap),
            note: nearMgmtHalf
              ? formatTemplate(t.note_brokerage_mgmt, { half: fmtYen(halfCap).slice(1), full: fmtYen(fullCap).slice(1) })
              : formatTemplate(t.note_brokerage_consent, { half: fmtYen(halfCap).slice(1), full: fmtYen(fullCap).slice(1) })
          };
        }
        return {
          status: 'ok',
          savings: 0,
          note: formatTemplate(t.note_brokerage_ok, { half: fmtYen(halfCap).slice(1) })
        };
      }
      case 'disinfection':
        return { status: 'junk', savings: amount, note: t.note_disinfection };
      case 'support24':
        return { status: 'junk', savings: amount, note: t.note_support24 };
      case 'admin':
        return { status: 'junk', savings: amount, note: t.note_admin };
      case 'key_exchange':
        return { status: 'negotiable', savings: amount, note: t.note_key_exchange };
      case 'fire_insurance':
        if (amount > 15000) {
          return { status: 'negotiable', savings: Math.max(0, amount - 10000), note: t.note_fire_high };
        }
        return { status: 'ok', savings: 0, note: t.note_fire_ok };
      case 'reikin':
        if (rent > 0 && amount > rent) {
          return { status: 'negotiable', savings: amount - rent, note: t.note_reikin_high };
        }
        return { status: 'negotiable', savings: amount, note: t.note_reikin_ok };
      case 'shikikin':
        if (rent > 0 && amount > rent * 2) {
          return { status: 'negotiable', savings: amount - rent, note: t.note_shikikin_high };
        }
        return { status: 'deposit', savings: 0, note: t.note_shikikin_ok };
      case 'guarantor':
        if (baseTotal > 0 && amount > Math.round(baseTotal * 0.6)) {
          return {
            status: 'negotiable',
            savings: Math.max(0, amount - Math.round(baseTotal * 0.5)),
            note: formatTemplate(t.note_guarantor_high, { base: fmtYen(baseTotal).slice(1) })
          };
        }
        return { status: 'ok', savings: 0, note: t.note_guarantor_ok };
      case 'cleaning':
        if (amount > 50000) {
          return { status: 'negotiable', savings: Math.max(0, amount - 38500), note: t.note_cleaning_high };
        }
        return { status: 'ok', savings: 0, note: t.note_cleaning_ok };
      case 'advance_rent':
      default:
        return { status: 'ok', savings: 0, note: t.note_advance_rent };
    }
  }

  function statusLabel(status, t) {
    switch (status) {
      case 'overcap': return t.statusOvercap;
      case 'junk': return t.statusJunk;
      case 'negotiable': return t.statusNegotiable;
      case 'deposit': return t.statusDeposit;
      default: return t.statusOk;
    }
  }

  function itemDisplayName(item, t) {
    if (item.custom) return { name: item.label, sub: t['cat' + item.customType[0].toUpperCase() + item.customType.slice(1)] };
    return {
      name: t['item_' + item.id + '_name'] || item.id,
      sub: t['item_' + item.id + '_sub'] || ''
    };
  }

  function itemJapaneseName(item) {
    if (item.custom) return item.label;
    return messages.ja['item_' + item.id + '_name'] || item.id;
  }

  // Always generates polite Japanese business keigo email
  function buildJapaneseEmail(audited) {
    const prop = state.property.trim();
    const subjectLine = prop
      ? `件名：${prop} 初期費用お見積りのご相談について`
      : '件名：賃貸物件の初期費用お見積りのご相談について';
    const propClause = prop ? `「${prop}」の` : '候補物件の';
    const firm = state.tone === 'firm';
    const halfCap = Math.round(state.rent * 0.55);
    const fullCap = Math.round(state.rent * 1.1);

    const selected = audited.filter(x => x.item.negotiate && x.item.amount > 0);
    const lines = [
      subjectLine,
      '',
      'ご担当者様',
      '',
      'お世話になっております。',
      `${propClause}入居を検討しており、先日いただいた初期費用のお見積りを拝見いたしました。`,
      'ぜひ前向きに申し込みを進めたく、契約前に下記の項目についてご確認・ご相談させていただきたく存じます。',
      ''
    ];

    if (!selected.length) {
      lines.push(
        '・お見積り各項目および契約特約の内容について、申込前に最終確認をさせていただけますでしょうか。',
        ''
      );
    } else {
      for (const { item, result } of selected) {
        const name = itemJapaneseName(item);
        const amt = fmtYen(item.amount);
        if (item.id === 'brokerage') {
          if (firm) {
            if (result.status === 'overcap') {
              lines.push(`・${name}（現在 ${amt}）：宅地建物取引業法第46条の上限（家賃1.1ヶ月分＝${fmtYen(fullCap)}、管理費除く）を超えておりますため、原則の0.55ヶ月分（${fmtYen(halfCap)}）への修正をお願いいたします。`);
            } else {
              lines.push(`・${name}（現在 ${amt}）：宅地建物取引業法第46条および国交省告示の原則（家賃0.55ヶ月分＝${fmtYen(halfCap)}、管理費除く）に準じた金額へご調整いただくことは可能でしょうか。`);
            }
          } else {
            lines.push(`・${name}（現在 ${amt}）：家賃0.5ヶ月分＋税（${fmtYen(halfCap)}）でのご対応をご相談できますでしょうか。`);
          }
        } else if (item.id === 'disinfection' || item.id === 'support24' || item.id === 'admin' || item.customType === 'junk') {
          if (firm && item.id === 'admin') {
            lines.push(`・${name}（現在 ${amt}）：仲介手数料とは別の事務手数料等の法的根拠を確認したく、任意付帯であれば外していただくことは可能でしょうか。`);
          } else if (firm) {
            lines.push(`・${name}（現在 ${amt}）：宅地建物取引業法上、媒介報酬とは別の任意付帯サービスと認識しております。契約必須条件でなければ外していただくことは可能でしょうか。`);
          } else {
            lines.push(`・${name}（現在 ${amt}）：任意の付帯オプションであれば、今回は外していただくことは可能でしょうか。`);
          }
        } else if (item.id === 'key_exchange') {
          if (firm) {
            lines.push(`・${name}（現在 ${amt}）：国交省ガイドライン上、入替時の交換は原則貸主様ご負担とされる例もあるため、ご負担区分のご相談または任意選択が可能かお伺いできますでしょうか。`);
          } else {
            lines.push(`・${name}（現在 ${amt}）：オーナー様側でのご負担または任意で外すことは可能でしょうか。`);
          }
        } else if (item.id === 'fire_insurance') {
          if (firm) {
            lines.push(`・${name}（現在 ${amt}）：保険業法および独占禁止法の趣旨に照らし、同等補償内容の火災保険へ個人で加入する形（持ち込み）をご相談できますでしょうか。`);
          } else {
            lines.push(`・${name}（現在 ${amt}）：同等補償内容の火災保険へ個人で加入する形（または安価なプランへの変更）をご相談できますでしょうか。`);
          }
        } else if (item.id === 'reikin') {
          if (firm) {
            lines.push(`・${name}（現在 ${amt}）：法的義務のない慣習的費用と承知しておりますが、長期入居を前提に減額または礼金なしでのご調整は可能でしょうか。`);
          } else {
            lines.push(`・${name}（現在 ${amt}）：長期入居を希望しており、減額または礼金なしでのご相談は可能でしょうか。`);
          }
        } else if (item.id === 'guarantor') {
          if (firm) {
            lines.push(`・${name}（現在 ${amt}）：保証委託契約の初回保証料について、より低料率のプランや他社保証の選択余地があるかご確認いただけますでしょうか。`);
          } else {
            lines.push(`・${name}（現在 ${amt}）：初回保証料率の低いプランが選択可能かご確認いただけますでしょうか。`);
          }
        } else {
          lines.push(`・${name}（現在 ${amt}）：条件や減額・見直しの余地があるかご相談させていただけますでしょうか。`);
        }
      }
      lines.push('');
    }

    lines.push(
      'お忙しいところ恐縮ですが、上記につきましてご確認のうえご返信いただけますと幸いです。',
      '何卒よろしくお願いいたします。'
    );
    return lines.join('\n');
  }

  function renderAll() {
    const t = dict();
    const list = el('quoteList');
    const invalid = state.rent === null;
    el('rentInput').setAttribute('aria-invalid', String(invalid));
    for (const id of ['copyEmailBtn', 'mobileCopyBtn', 'emailPreview']) {
      if (el(id)) el(id).disabled = invalid;
    }
    el('addItemForm').hidden = invalid;
    if (invalid) {
      el('capHint').textContent = t.rentError;
      list.replaceChildren();
      for (const id of ['itemsMeta', 'totalOut', 'savingsOut', 'targetOut', 'mobileSavingsOut', 'verdictSummary']) {
        if (el(id)) el(id).textContent = '—';
      }
      el('emailPreview').value = '';
      return;
    }
    const audited = state.items.map(item => ({ item, result: auditItem(item, state.rent, state.mgmt, t) }));

    // Cap hint
    const halfCap = Math.round(state.rent * 0.55);
    const fullCap = Math.round(state.rent * 1.1);
    el('capHint').textContent = formatTemplate(t.capHint, {
      half: fmtYen(halfCap).slice(1),
      full: fmtYen(fullCap).slice(1)
    });

    // Render item rows
    const activeFocusedId = document.activeElement?.dataset?.itemInput || null;
    list.replaceChildren();
    let junkCount = 0;
    let negCount = 0;
    let selectedCount = 0;
    let total = 0;
    let potentialSavings = 0;
    let flaggedSavings = 0;

    for (const { item, result } of audited) {
      total += item.amount;
      if (result.status === 'junk' || result.status === 'overcap') {
        junkCount++;
        flaggedSavings += result.savings;
      } else if (result.status === 'negotiable' && item.amount > 0) {
        negCount++;
        flaggedSavings += result.savings;
      }
      if (item.negotiate && item.amount > 0) {
        selectedCount++;
        potentialSavings += result.savings;
      }

      const { name, sub } = itemDisplayName(item, t);
      const isCompactZero = item.amount === 0 && !item.custom && !expandedZeroIds.has(item.id);
      if (isCompactZero) {
        const row = document.createElement('div');
        row.className = 'quote-row is-zero-compact';
        row.dataset.status = 'ok';
        const nameWrap = document.createElement('div');
        nameWrap.className = 'row-name-wrap';
        const titleEl = document.createElement('span');
        titleEl.className = 'row-title';
        titleEl.textContent = name;
        nameWrap.append(titleEl);
        if (sub) {
          const subEl = document.createElement('span');
          subEl.className = 'row-sub';
          subEl.textContent = sub;
          nameWrap.append(subEl);
        }
        const expandBtn = document.createElement('button');
        expandBtn.type = 'button';
        expandBtn.className = 'zero-expand-btn';
        expandBtn.textContent = t.editAmount;
        expandBtn.onclick = () => {
          expandedZeroIds.add(item.id);
          renderAll();
          const target = list.querySelector(`input[data-item-input="${item.id}"]`);
          if (target) {
            target.focus();
            target.select();
          }
        };
        row.append(nameWrap, expandBtn);
        list.append(row);
        continue;
      }

      const row = document.createElement('div');
      row.className = 'quote-row';
      row.dataset.status = result.status;

      const top = document.createElement('div');
      top.className = 'row-top';
      const nameWrap = document.createElement('div');
      nameWrap.className = 'row-name-wrap';
      const titleEl = document.createElement('span');
      titleEl.className = 'row-title';
      titleEl.textContent = name;
      nameWrap.append(titleEl);
      if (sub) {
        const subEl = document.createElement('span');
        subEl.className = 'row-sub';
        subEl.textContent = sub;
        nameWrap.append(subEl);
      }

      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.dataset.status = result.status;
      badge.textContent = statusLabel(result.status, t);
      top.append(nameWrap, badge);

      const controls = document.createElement('div');
      controls.className = 'row-controls';
      const yenBox = document.createElement('div');
      yenBox.className = 'yen-box';
      const prefix = document.createElement('span');
      prefix.className = 'yen-prefix';
      prefix.setAttribute('aria-hidden', 'true');
      prefix.textContent = '¥';
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.autocomplete = 'off';
      input.value = String(item.amount || 0);
      input.setAttribute('aria-label', name);
      input.dataset.itemInput = item.id;
      input.onfocus = () => { input.select(); };
      input.oninput = () => {
        const prevAmount = item.amount;
        const rawTrim = String(input.value || '').trim();
        const val = parseYen(rawTrim);
        item.amount = val;
        if (rawTrim !== '') input.value = String(val);
        if (val > 0) {
          expandedZeroIds.delete(item.id);
          const nextAudit = auditItem(item, state.rent, state.mgmt, dict());
          if (
            (prevAmount === 0 && (nextAudit.status === 'junk' || nextAudit.status === 'overcap' || item.id === 'key_exchange')) ||
            nextAudit.status === 'overcap'
          ) {
            item.negotiate = true;
          }
        }
        saveState();
        updateTotalsAndNotes(row, item);
      };
      input.onblur = () => {
        input.value = String(item.amount || 0);
        if (item.amount === 0 && !item.custom) {
          expandedZeroIds.delete(item.id);
          renderAll();
        }
      };
      yenBox.append(prefix, input);

      const right = document.createElement('div');
      right.className = 'row-right';
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'neg-toggle';
      toggle.setAttribute('aria-pressed', item.negotiate ? 'true' : 'false');
      toggle.textContent = item.negotiate ? t.negIncluded : t.negInclude;
      toggle.onclick = () => {
        item.negotiate = !item.negotiate;
        saveState();
        renderAll();
      };
      right.append(toggle);

      if (item.custom) {
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'row-remove';
        remove.setAttribute('aria-label', t.removeItem + ' ' + name);
        remove.textContent = '×';
        remove.onclick = () => {
          state.items = state.items.filter(x => x.id !== item.id);
          saveState();
          renderAll();
        };
        right.append(remove);
      }

      controls.append(yenBox, right);

      const note = document.createElement('p');
      note.className = 'row-note';
      note.textContent = result.note;

      row.append(top, controls, note);
      list.append(row);
    }

    if (activeFocusedId) {
      const target = list.querySelector(`input[data-item-input="${activeFocusedId}"]`);
      if (target) target.focus({ preventScroll: true });
    }

    updateSummaryOutputs(audited, total, potentialSavings, flaggedSavings, junkCount, negCount, selectedCount);
  }

  function updateTotalsAndNotes(changedRow, changedItem) {
    const t = dict();
    const audited = state.items.map(item => ({ item, result: auditItem(item, state.rent, state.mgmt, t) }));
    const found = audited.find(x => x.item.id === changedItem.id);
    if (changedRow && found) {
      changedRow.dataset.status = found.result.status;
      const badge = changedRow.querySelector('.badge');
      if (badge) {
        badge.dataset.status = found.result.status;
        badge.textContent = statusLabel(found.result.status, t);
      }
      const note = changedRow.querySelector('.row-note');
      if (note) note.textContent = found.result.note;
      const toggle = changedRow.querySelector('.neg-toggle');
      if (toggle) {
        toggle.setAttribute('aria-pressed', found.item.negotiate ? 'true' : 'false');
        toggle.textContent = found.item.negotiate ? t.negIncluded : t.negInclude;
      }
    }
    let junkCount = 0, negCount = 0, selectedCount = 0, total = 0, potentialSavings = 0, flaggedSavings = 0;
    for (const { item, result } of audited) {
      total += item.amount;
      if (result.status === 'junk' || result.status === 'overcap') {
        junkCount++;
        flaggedSavings += result.savings;
      } else if (result.status === 'negotiable' && item.amount > 0) {
        negCount++;
        flaggedSavings += result.savings;
      }
      if (item.negotiate && item.amount > 0) {
        selectedCount++;
        potentialSavings += result.savings;
      }
    }
    updateSummaryOutputs(audited, total, potentialSavings, flaggedSavings, junkCount, negCount, selectedCount);
  }

  function updateSummaryOutputs(audited, total, potentialSavings, flaggedSavings, junkCount, negCount, selectedCount) {
    const t = dict();
    const displaySavings = Math.min(total, selectedCount > 0 ? potentialSavings : flaggedSavings);
    const target = Math.max(0, total - displaySavings);
    el('totalOut').textContent = fmtYen(total);
    el('savingsOut').textContent = fmtYen(displaySavings);
    el('targetOut').textContent = fmtYen(target);
    if (el('mobileSavingsOut')) el('mobileSavingsOut').textContent = fmtYen(displaySavings);
    if (el('mobileJumpBtn')) el('mobileJumpBtn').setAttribute('aria-label', t.mobileJumpEmail);
    el('itemsMeta').textContent = formatTemplate(t.itemsSummary, {
      flagged: junkCount + negCount,
      selected: selectedCount
    });

    if (total === 0) {
      el('verdictSummary').textContent = t.verdictNoData;
    } else if (junkCount === 0 && negCount === 0) {
      el('verdictSummary').textContent = t.verdictClean;
    } else {
      el('verdictSummary').textContent = formatTemplate(t.verdictFound, {
        junk: junkCount,
        neg: negCount,
        savings: fmtYen(flaggedSavings).slice(1)
      });
    }

    el('emailPreview').value = buildJapaneseEmail(audited);
  }

  // Language switching (Class A: ja + en)
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(langKey)); } catch {}
  el('version').textContent = RELEASE;
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

  function translate() {
    const code = choice || detectLanguage(navigator.languages, navigator.language);
    const t = messages[code] || messages.en;
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';
    document.title = t.appTitle;
    language.options[0].textContent = t.auto;
    language.value = choice || 'auto';
    for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (t[key] !== undefined) node.textContent = t[key];
    }
    for (const node of document.querySelectorAll('[data-placeholder]')) {
      const key = node.dataset.placeholder;
      if (t[key] !== undefined) node.setAttribute('placeholder', t[key]);
    }
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'jp-rent-audit', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    renderAll();
  }

  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(langKey, choice);
      else localStorage.removeItem(langKey);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };
  window.addEventListener('languagechange', () => { if (!choice) translate(); });

  // Wire controls
  const rentInput = el('rentInput');
  const mgmtInput = el('mgmtInput');
  const propertyInput = el('propertyInput');
  rentInput.value = String(state.rent ?? '');
  mgmtInput.value = String(state.mgmt);
  propertyInput.value = state.property;

  rentInput.onfocus = () => { rentInput.select(); };
  rentInput.oninput = () => {
    state.rent = parseRent(rentInput.value);
    saveState();
    renderAll();
  };

  mgmtInput.onfocus = () => { mgmtInput.select(); };
  mgmtInput.oninput = () => {
    const rawTrim = String(mgmtInput.value || '').trim();
    state.mgmt = parseYen(rawTrim);
    if (rawTrim !== '') mgmtInput.value = String(state.mgmt);
    saveState();
    renderAll();
  };
  mgmtInput.onblur = () => { mgmtInput.value = String(state.mgmt); };

  propertyInput.oninput = () => {
    state.property = propertyInput.value.slice(0, 60);
    saveState();
    if (state.rent === null) return;
    const t = dict();
    const audited = state.items.map(item => ({ item, result: auditItem(item, state.rent, state.mgmt, t) }));
    el('emailPreview').value = buildJapaneseEmail(audited);
  };

  function syncToneButtons() {
    const soft = state.tone !== 'firm';
    el('toneSoft').classList.toggle('is-active', soft);
    el('toneFirm').classList.toggle('is-active', !soft);
    el('toneSoft').setAttribute('aria-pressed', soft ? 'true' : 'false');
    el('toneFirm').setAttribute('aria-pressed', !soft ? 'true' : 'false');
  }
  syncToneButtons();

  el('toneSoft').onclick = () => {
    state.tone = 'soft';
    syncToneButtons();
    saveState();
    renderAll();
  };
  el('toneFirm').onclick = () => {
    state.tone = 'firm';
    syncToneButtons();
    saveState();
    renderAll();
  };

  el('sampleBtn').onclick = () => {
    undoSnapshot = { ...state, items: state.items.map(item => ({ ...item })) };
    expandedZeroIds.clear();
    state = SAMPLE_PRESET();
    rentInput.value = String(state.rent);
    mgmtInput.value = String(state.mgmt);
    propertyInput.value = state.property;
    syncToneButtons();
    saveState();
    renderAll();
    showUndoBar('sampleLoadedHint');
    showToast(dict().sampleToast);
  };

  el('clearBtn').onclick = () => {
    undoSnapshot = { ...state, items: state.items.map(item => ({ ...item })) };
    expandedZeroIds.clear();
    state.rent = 0;
    state.mgmt = 0;
    state.property = '';
    for (const item of state.items) {
      item.amount = 0;
      item.negotiate = false;
    }
    rentInput.value = '0';
    mgmtInput.value = '0';
    propertyInput.value = '';
    saveState();
    renderAll();
    showUndoBar('clearedHint');
  };

  el('undoBtn').onclick = () => {
    if (!undoSnapshot) return;
    state = normalizeState(undoSnapshot);
    undoSnapshot = null;
    clearTimeout(undoTimer);
    el('undoBar').hidden = true;
    rentInput.value = String(state.rent ?? '');
    mgmtInput.value = String(state.mgmt);
    propertyInput.value = state.property;
    syncToneButtons();
    saveState();
    renderAll();
  };

  el('addItemForm').onsubmit = event => {
    event.preventDefault();
    const label = el('customLabel').value.trim();
    const amount = parseYen(el('customAmount').value);
    const customType = el('customCategory').value;
    if (!label && amount === 0) {
      el('customLabel').focus();
      return;
    }
    const finalLabel = label || (currentLang() === 'ja' ? 'その他費用' : 'Other Fee');
    state.items.push({
      id: 'custom_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      custom: true,
      label: finalLabel.slice(0, 48),
      customType: ['junk', 'negotiable', 'contract'].includes(customType) ? customType : 'negotiable',
      amount,
      negotiate: customType !== 'contract'
    });
    el('customLabel').value = '';
    el('customAmount').value = '';
    saveState();
    renderAll();
    showToast(dict().addedToast);
  };

  async function copyTextSafe(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const box = el('emailPreview');
      const prev = box.value;
      if (prev !== text) box.value = text;
      box.focus();
      box.select();
      const ok = document.execCommand('copy');
      if (prev !== text) box.value = prev;
      return ok;
    } catch {
      return false;
    }
  }

  async function handleCopyEmail() {
    if (state.rent === null) return;
    const emailText = el('emailPreview').value;
    const ok = await copyTextSafe(emailText);
    showToast(ok ? dict().copiedToast : dict().copyFailedToast);
  }

  el('copyEmailBtn').onclick = handleCopyEmail;
  if (el('mobileCopyBtn')) el('mobileCopyBtn').onclick = handleCopyEmail;
  if (el('mobileJumpBtn')) {
    el('mobileJumpBtn').onclick = () => {
      const target = el('emailCard') || el('emailPreview');
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
  }

  el('shareBtn').onclick = async () => {
    const shareUrl = location.protocol === 'file:' ? 'https://peterkuo.github.io/jp-rent-audit/' : (location.origin + location.pathname);
    const t = dict();
    if (navigator.share) {
      try {
        await navigator.share({ title: t.appTitle, url: shareUrl });
        showToast(t.sharedToast);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyTextSafe(shareUrl);
    showToast(ok ? t.copiedLinkToast : t.copyFailedToast);
  };

  el('help').onclick = () => dialog.showModal();
  document.addEventListener('keydown', event => {
    if (event.key === '?' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) && !dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  });

  translate();
})();
