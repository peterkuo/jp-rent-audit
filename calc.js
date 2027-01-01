/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.jpRentAuditCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('jp-rent-audit: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "jp-takken-2019-2026",
    region: "JP",
    taxYear: 2026,
    effectiveFrom: "2019-10-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-01",
    authority: "MLIT / e-Gov (宅地建物取引業法 第46条)",
    officialUrl: "https://www.mlit.go.jp/totikensangyo/const/1_6_bt_000249.html",
    currency: "JPY",
    timeZone: "Asia/Tokyo"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'jp-rent-audit-state-v2',
    mirrorV2: 'jp-rent-audit-mirror-v2',
    optIn: 'jp-rent-audit-optin-v2',
    optInGen: 'jp-rent-audit-optingen-v2',
    lang: 'jp-rent-audit-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "monthlyRentJpy": "100000",
  "priorConsentForFullMonth": "false",
  "chargedBrokerageInclTaxJpy": "110000",
  "mgmtFeeJpy": "0",
  "disinfectionJpy": "0",
  "support24Jpy": "0",
  "adminJpy": "0",
  "keyExchangeJpy": "0",
  "fireInsuranceJpy": "0",
  "reikinJpy": "0",
  "shikikinJpy": "0",
  "guarantorJpy": "0",
  "cleaningJpy": "0",
  "advanceRentJpy": "0"
});

  const PRESETS = Object.freeze({
  "default": {
    "monthlyRentJpy": "100000",
    "priorConsentForFullMonth": "false",
    "chargedBrokerageInclTaxJpy": "110000",
    "mgmtFeeJpy": "0",
    "disinfectionJpy": "0",
    "support24Jpy": "0",
    "adminJpy": "0",
    "keyExchangeJpy": "0",
    "fireInsuranceJpy": "0",
    "reikinJpy": "0",
    "shikikinJpy": "0",
    "guarantorJpy": "0",
    "cleaningJpy": "0",
    "advanceRentJpy": "0"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeJpRentAudit: evaluate,
    evaluateRuntimeWithDrafts
  });
});
