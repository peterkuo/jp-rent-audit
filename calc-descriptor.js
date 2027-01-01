'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "jp-rent-audit",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "JP",
    "jurisdiction": "JP-National",
    "taxYear": 2026,
    "effectiveFrom": "2019-10-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "MLIT / e-Gov (宅地建物取引業法 第46条)",
    "officialUrl": "https://www.mlit.go.jp/totikensangyo/const/1_6_bt_000249.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Tokyo",
    "sources": [
      "MLIT Notification: 宅地建物取引業者が宅地又は建物の売買等に関して受けることができる報酬の額 (0.5 mo + 10% tax default; 1.0 mo + 10% tax max with prior consent)",
      "Real Estate Brokerage Act (宅地建物取引業法) Art. 46 (https://laws.e-gov.go.jp/law/327AC1000000176)",
      "Civil Code Art. 622-2 (Shikikin) & MLIT Restoration Guidelines (原状回復ガイドライン)"
    ],
    "exclusions": [
      "Commercial (non-residential) leases follow separate brokerage fee rules",
      "Management/common fees (管理費・共益費) are excluded from the statutory brokerage fee base"
    ],
    "assumptions": [
      "Consumption tax rate is 10% (effective 2019-10-01), yielding 0.55x default and 1.10x prior-consent residential tenant cap",
      "Exact integer JPY with HALF_UP rounding"
    ]
  },
  "ruleSets": [
    {
      "id": "jp-takken-2019-2026",
      "from": "2019-10-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "jp2026"
    }
  ],
  "format": {
    "currency": "JPY",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlyRentJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "100000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorConsentForFullMonth",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "chargedBrokerageInclTaxJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "110000",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "mgmtFeeJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "0",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "disinfectionJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "0",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "support24Jpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "0",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "adminJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "0",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "keyExchangeJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "0",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "fireInsuranceJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "0",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "reikinJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "0",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "shikikinJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "0",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "guarantorJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "0",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "cleaningJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "0",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "advanceRentJpy",
      "type": "money",
      "min": "0",
      "max": "99999999",
      "default": "0",
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    }
  ],
  "presets": [
    {
      "id": "law-spec-default-100k",
      "kind": "synthetic",
      "values": {
        "monthlyRentJpy": "100000",
        "priorConsentForFullMonth": false,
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
    },
    {
      "id": "tokyo-1k-sample-85k",
      "kind": "synthetic",
      "values": {
        "monthlyRentJpy": "85000",
        "priorConsentForFullMonth": false,
        "chargedBrokerageInclTaxJpy": "93500",
        "mgmtFeeJpy": "5000",
        "disinfectionJpy": "22000",
        "support24Jpy": "16500",
        "adminJpy": "11000",
        "keyExchangeJpy": "22000",
        "fireInsuranceJpy": "22000",
        "reikinJpy": "85000",
        "shikikinJpy": "85000",
        "guarantorJpy": "45000",
        "cleaningJpy": "38500",
        "advanceRentJpy": "90000"
      }
    }
  ],
  "params": {
    "jp2026": {
      "halfCapRateNum": "55",
      "fullCapRateNum": "110",
      "rateDen": "100",
      "mgmtNearToleranceJpy": "100",
      "fireHighThresholdJpy": "15000",
      "fireBenchmarkJpy": "10000",
      "guarantorHighPctNum": "60",
      "guarantorTargetPctNum": "50",
      "cleaningHighThresholdJpy": "50000",
      "cleaningBenchmarkJpy": "38500",
      "shikikinMaxMonths": "2"
    }
  },
  "nodes": [
    {
      "id": "halfCapJpy",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlyRentJpy",
        "$p.halfCapRateNum",
        "$p.rateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fullCapJpy",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlyRentJpy",
        "$p.fullCapRateNum",
        "$p.rateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "legalMaxBrokerageJpy",
      "op": "logic.if",
      "args": [
        "$in.priorConsentForFullMonth",
        "$n.fullCapJpy",
        "$n.halfCapJpy"
      ]
    },
    {
      "id": "rentPositive",
      "op": "logic.gt",
      "args": [
        "$in.monthlyRentJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "brokeragePositive",
      "op": "logic.gt",
      "args": [
        "$in.chargedBrokerageInclTaxJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "brokerageZero",
      "op": "logic.eq",
      "args": [
        "$in.chargedBrokerageInclTaxJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "brokerageDiffLegal",
      "op": "math.sub",
      "args": [
        "$in.chargedBrokerageInclTaxJpy",
        "$n.legalMaxBrokerageJpy"
      ]
    },
    {
      "id": "overchargeRaw",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.brokerageDiffLegal"
      ]
    },
    {
      "id": "overchargeJpy",
      "op": "logic.if",
      "args": [
        "$n.rentPositive",
        "$n.overchargeRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "brokerageWithinLegal",
      "op": "logic.lte",
      "args": [
        "$in.chargedBrokerageInclTaxJpy",
        "$n.legalMaxBrokerageJpy"
      ]
    },
    {
      "id": "isCompliant",
      "op": "logic.if",
      "args": [
        "$n.rentPositive",
        "$n.brokerageWithinLegal",
        "$n.brokerageZero"
      ]
    },
    {
      "id": "baseTotalJpy",
      "op": "math.add",
      "args": [
        "$in.monthlyRentJpy",
        "$in.mgmtFeeJpy"
      ]
    },
    {
      "id": "mgmtHalfCapJpy",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseTotalJpy",
        "$p.halfCapRateNum",
        "$p.rateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "mgmtFullCapJpy",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseTotalJpy",
        "$p.fullCapRateNum",
        "$p.rateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "mgmtPositive",
      "op": "logic.gt",
      "args": [
        "$in.mgmtFeeJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "diffMgmtFullPos",
      "op": "math.sub",
      "args": [
        "$in.chargedBrokerageInclTaxJpy",
        "$n.mgmtFullCapJpy"
      ]
    },
    {
      "id": "diffMgmtFullNeg",
      "op": "math.sub",
      "args": [
        "$n.mgmtFullCapJpy",
        "$in.chargedBrokerageInclTaxJpy"
      ]
    },
    {
      "id": "absDiffMgmtFull",
      "op": "math.max",
      "args": [
        "$n.diffMgmtFullPos",
        "$n.diffMgmtFullNeg"
      ]
    },
    {
      "id": "nearMgmtFullDist",
      "op": "logic.lte",
      "args": [
        "$n.absDiffMgmtFull",
        "$p.mgmtNearToleranceJpy"
      ]
    },
    {
      "id": "nearMgmtFull",
      "op": "logic.and",
      "args": [
        "$n.mgmtPositive",
        "$n.nearMgmtFullDist"
      ]
    },
    {
      "id": "diffMgmtHalfPos",
      "op": "math.sub",
      "args": [
        "$in.chargedBrokerageInclTaxJpy",
        "$n.mgmtHalfCapJpy"
      ]
    },
    {
      "id": "diffMgmtHalfNeg",
      "op": "math.sub",
      "args": [
        "$n.mgmtHalfCapJpy",
        "$in.chargedBrokerageInclTaxJpy"
      ]
    },
    {
      "id": "absDiffMgmtHalf",
      "op": "math.max",
      "args": [
        "$n.diffMgmtHalfPos",
        "$n.diffMgmtHalfNeg"
      ]
    },
    {
      "id": "nearMgmtHalfDist",
      "op": "logic.lte",
      "args": [
        "$n.absDiffMgmtHalf",
        "$p.mgmtNearToleranceJpy"
      ]
    },
    {
      "id": "nearMgmtHalf",
      "op": "logic.and",
      "args": [
        "$n.mgmtPositive",
        "$n.nearMgmtHalfDist"
      ]
    },
    {
      "id": "brokerageAboveFull",
      "op": "logic.gt",
      "args": [
        "$in.chargedBrokerageInclTaxJpy",
        "$n.fullCapJpy"
      ]
    },
    {
      "id": "brokerageAboveHalf",
      "op": "logic.gt",
      "args": [
        "$in.chargedBrokerageInclTaxJpy",
        "$n.halfCapJpy"
      ]
    },
    {
      "id": "noPriorConsent",
      "op": "logic.not",
      "args": [
        "$in.priorConsentForFullMonth"
      ]
    },
    {
      "id": "brokerageNeedsConsent",
      "op": "logic.and",
      "args": [
        "$n.brokerageAboveHalf",
        "$n.noPriorConsent"
      ]
    },
    {
      "id": "brokerageStatusPosRent",
      "op": "logic.if",
      "args": [
        "$n.brokerageAboveFull",
        {
          "literal": "overcap"
        },
        "$n.brokerageStatusNotOver"
      ]
    },
    {
      "id": "brokerageStatusNotOver",
      "op": "logic.if",
      "args": [
        "$n.brokerageNeedsConsent",
        {
          "literal": "negotiable"
        },
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "brokerageStatusNonZero",
      "op": "logic.if",
      "args": [
        "$n.rentPositive",
        "$n.brokerageStatusPosRent",
        {
          "literal": "negotiable"
        }
      ]
    },
    {
      "id": "brokerageStatus",
      "op": "logic.if",
      "args": [
        "$n.brokeragePositive",
        "$n.brokerageStatusNonZero",
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "brokerageSavingsRaw",
      "op": "logic.if",
      "args": [
        "$n.brokerageAboveFull",
        "$n.overchargeJpy",
        "$n.brokerageSavingsMid"
      ]
    },
    {
      "id": "brokerageSavingsMid",
      "op": "logic.if",
      "args": [
        "$n.brokerageNeedsConsent",
        "$n.overchargeJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "brokerageSavingsJpy",
      "op": "logic.if",
      "args": [
        "$n.rentPositive",
        "$n.brokerageSavingsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "disinfectionPos",
      "op": "logic.gt",
      "args": [
        "$in.disinfectionJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "disinfectionStatus",
      "op": "logic.if",
      "args": [
        "$n.disinfectionPos",
        {
          "literal": "junk"
        },
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "disinfectionSavingsJpy",
      "op": "logic.if",
      "args": [
        "$n.disinfectionPos",
        "$in.disinfectionJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "support24Pos",
      "op": "logic.gt",
      "args": [
        "$in.support24Jpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "support24Status",
      "op": "logic.if",
      "args": [
        "$n.support24Pos",
        {
          "literal": "junk"
        },
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "support24SavingsJpy",
      "op": "logic.if",
      "args": [
        "$n.support24Pos",
        "$in.support24Jpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "adminPos",
      "op": "logic.gt",
      "args": [
        "$in.adminJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "adminStatus",
      "op": "logic.if",
      "args": [
        "$n.adminPos",
        {
          "literal": "junk"
        },
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "adminSavingsJpy",
      "op": "logic.if",
      "args": [
        "$n.adminPos",
        "$in.adminJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "keyExchangePos",
      "op": "logic.gt",
      "args": [
        "$in.keyExchangeJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "keyExchangeStatus",
      "op": "logic.if",
      "args": [
        "$n.keyExchangePos",
        {
          "literal": "negotiable"
        },
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "keyExchangeSavingsJpy",
      "op": "logic.if",
      "args": [
        "$n.keyExchangePos",
        "$in.keyExchangeJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "fireHigh",
      "op": "logic.gt",
      "args": [
        "$in.fireInsuranceJpy",
        "$p.fireHighThresholdJpy"
      ]
    },
    {
      "id": "fireInsuranceStatus",
      "op": "logic.if",
      "args": [
        "$n.fireHigh",
        {
          "literal": "negotiable"
        },
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "fireExcess",
      "op": "math.sub",
      "args": [
        "$in.fireInsuranceJpy",
        "$p.fireBenchmarkJpy"
      ]
    },
    {
      "id": "fireExcessClamped",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.fireExcess"
      ]
    },
    {
      "id": "fireInsuranceSavingsJpy",
      "op": "logic.if",
      "args": [
        "$n.fireHigh",
        "$n.fireExcessClamped",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "reikinPos",
      "op": "logic.gt",
      "args": [
        "$in.reikinJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "reikinAboveRent",
      "op": "logic.gt",
      "args": [
        "$in.reikinJpy",
        "$in.monthlyRentJpy"
      ]
    },
    {
      "id": "reikinHighCond",
      "op": "logic.and",
      "args": [
        "$n.rentPositive",
        "$n.reikinAboveRent"
      ]
    },
    {
      "id": "reikinExcess",
      "op": "math.sub",
      "args": [
        "$in.reikinJpy",
        "$in.monthlyRentJpy"
      ]
    },
    {
      "id": "reikinStatus",
      "op": "logic.if",
      "args": [
        "$n.reikinPos",
        {
          "literal": "negotiable"
        },
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "reikinSavingsNonZero",
      "op": "logic.if",
      "args": [
        "$n.reikinHighCond",
        "$n.reikinExcess",
        "$in.reikinJpy"
      ]
    },
    {
      "id": "reikinSavingsJpy",
      "op": "logic.if",
      "args": [
        "$n.reikinPos",
        "$n.reikinSavingsNonZero",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "shikikinPos",
      "op": "logic.gt",
      "args": [
        "$in.shikikinJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "shikikinTwoMonths",
      "op": "math.mul",
      "args": [
        "$in.monthlyRentJpy",
        "$p.shikikinMaxMonths"
      ]
    },
    {
      "id": "shikikinAboveTwo",
      "op": "logic.gt",
      "args": [
        "$in.shikikinJpy",
        "$n.shikikinTwoMonths"
      ]
    },
    {
      "id": "shikikinHighCond",
      "op": "logic.and",
      "args": [
        "$n.rentPositive",
        "$n.shikikinAboveTwo"
      ]
    },
    {
      "id": "shikikinExcess",
      "op": "math.sub",
      "args": [
        "$in.shikikinJpy",
        "$in.monthlyRentJpy"
      ]
    },
    {
      "id": "shikikinStatusNonZero",
      "op": "logic.if",
      "args": [
        "$n.shikikinHighCond",
        {
          "literal": "negotiable"
        },
        {
          "literal": "deposit"
        }
      ]
    },
    {
      "id": "shikikinStatus",
      "op": "logic.if",
      "args": [
        "$n.shikikinPos",
        "$n.shikikinStatusNonZero",
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "shikikinSavingsJpy",
      "op": "logic.if",
      "args": [
        "$n.shikikinHighCond",
        "$n.shikikinExcess",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "baseTotalPositive",
      "op": "logic.gt",
      "args": [
        "$n.baseTotalJpy",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "guarantorHighCapJpy",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseTotalJpy",
        "$p.guarantorHighPctNum",
        "$p.rateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "guarantorTargetJpy",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseTotalJpy",
        "$p.guarantorTargetPctNum",
        "$p.rateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "guarantorAboveCap",
      "op": "logic.gt",
      "args": [
        "$in.guarantorJpy",
        "$n.guarantorHighCapJpy"
      ]
    },
    {
      "id": "guarantorHighCond",
      "op": "logic.and",
      "args": [
        "$n.baseTotalPositive",
        "$n.guarantorAboveCap"
      ]
    },
    {
      "id": "guarantorExcess",
      "op": "math.sub",
      "args": [
        "$in.guarantorJpy",
        "$n.guarantorTargetJpy"
      ]
    },
    {
      "id": "guarantorExcessClamped",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.guarantorExcess"
      ]
    },
    {
      "id": "guarantorStatus",
      "op": "logic.if",
      "args": [
        "$n.guarantorHighCond",
        {
          "literal": "negotiable"
        },
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "guarantorSavingsJpy",
      "op": "logic.if",
      "args": [
        "$n.guarantorHighCond",
        "$n.guarantorExcessClamped",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cleaningHigh",
      "op": "logic.gt",
      "args": [
        "$in.cleaningJpy",
        "$p.cleaningHighThresholdJpy"
      ]
    },
    {
      "id": "cleaningStatus",
      "op": "logic.if",
      "args": [
        "$n.cleaningHigh",
        {
          "literal": "negotiable"
        },
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "cleaningExcess",
      "op": "math.sub",
      "args": [
        "$in.cleaningJpy",
        "$p.cleaningBenchmarkJpy"
      ]
    },
    {
      "id": "cleaningExcessClamped",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.cleaningExcess"
      ]
    },
    {
      "id": "cleaningSavingsJpy",
      "op": "logic.if",
      "args": [
        "$n.cleaningHigh",
        "$n.cleaningExcessClamped",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "advanceRentStatus",
      "op": "const",
      "value": {
        "literal": "ok"
      }
    },
    {
      "id": "advanceRentSavingsJpy",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "standardTotalJpy",
      "op": "agg.sum",
      "args": [
        "$in.chargedBrokerageInclTaxJpy",
        "$in.disinfectionJpy",
        "$in.support24Jpy",
        "$in.adminJpy",
        "$in.keyExchangeJpy",
        "$in.fireInsuranceJpy",
        "$in.reikinJpy",
        "$in.shikikinJpy",
        "$in.guarantorJpy",
        "$in.cleaningJpy",
        "$in.advanceRentJpy"
      ],
      "missingPolicy": "reject",
      "emptyPolicy": "zero"
    },
    {
      "id": "standardFlaggedSavingsJpy",
      "op": "agg.sum",
      "args": [
        "$n.brokerageSavingsJpy",
        "$n.disinfectionSavingsJpy",
        "$n.support24SavingsJpy",
        "$n.adminSavingsJpy",
        "$n.keyExchangeSavingsJpy",
        "$n.fireInsuranceSavingsJpy",
        "$n.reikinSavingsJpy",
        "$n.shikikinSavingsJpy",
        "$n.guarantorSavingsJpy",
        "$n.cleaningSavingsJpy",
        "$n.advanceRentSavingsJpy"
      ],
      "missingPolicy": "reject",
      "emptyPolicy": "zero"
    }
  ],
  "outputs": [
    {
      "id": "halfCapJpy",
      "ref": "$n.halfCapJpy",
      "type": "money"
    },
    {
      "id": "fullCapJpy",
      "ref": "$n.fullCapJpy",
      "type": "money"
    },
    {
      "id": "legalMaxBrokerageJpy",
      "ref": "$n.legalMaxBrokerageJpy",
      "type": "money"
    },
    {
      "id": "overchargeJpy",
      "ref": "$n.overchargeJpy",
      "type": "money"
    },
    {
      "id": "isCompliant",
      "ref": "$n.isCompliant",
      "type": "boolean"
    },
    {
      "id": "baseTotalJpy",
      "ref": "$n.baseTotalJpy",
      "type": "money"
    },
    {
      "id": "mgmtHalfCapJpy",
      "ref": "$n.mgmtHalfCapJpy",
      "type": "money"
    },
    {
      "id": "mgmtFullCapJpy",
      "ref": "$n.mgmtFullCapJpy",
      "type": "money"
    },
    {
      "id": "nearMgmtFull",
      "ref": "$n.nearMgmtFull",
      "type": "boolean"
    },
    {
      "id": "nearMgmtHalf",
      "ref": "$n.nearMgmtHalf",
      "type": "boolean"
    },
    {
      "id": "brokerageStatus",
      "ref": "$n.brokerageStatus",
      "type": "string"
    },
    {
      "id": "brokerageSavingsJpy",
      "ref": "$n.brokerageSavingsJpy",
      "type": "money"
    },
    {
      "id": "disinfectionStatus",
      "ref": "$n.disinfectionStatus",
      "type": "string"
    },
    {
      "id": "disinfectionSavingsJpy",
      "ref": "$n.disinfectionSavingsJpy",
      "type": "money"
    },
    {
      "id": "support24Status",
      "ref": "$n.support24Status",
      "type": "string"
    },
    {
      "id": "support24SavingsJpy",
      "ref": "$n.support24SavingsJpy",
      "type": "money"
    },
    {
      "id": "adminStatus",
      "ref": "$n.adminStatus",
      "type": "string"
    },
    {
      "id": "adminSavingsJpy",
      "ref": "$n.adminSavingsJpy",
      "type": "money"
    },
    {
      "id": "keyExchangeStatus",
      "ref": "$n.keyExchangeStatus",
      "type": "string"
    },
    {
      "id": "keyExchangeSavingsJpy",
      "ref": "$n.keyExchangeSavingsJpy",
      "type": "money"
    },
    {
      "id": "fireInsuranceStatus",
      "ref": "$n.fireInsuranceStatus",
      "type": "string"
    },
    {
      "id": "fireInsuranceSavingsJpy",
      "ref": "$n.fireInsuranceSavingsJpy",
      "type": "money"
    },
    {
      "id": "reikinStatus",
      "ref": "$n.reikinStatus",
      "type": "string"
    },
    {
      "id": "reikinSavingsJpy",
      "ref": "$n.reikinSavingsJpy",
      "type": "money"
    },
    {
      "id": "shikikinStatus",
      "ref": "$n.shikikinStatus",
      "type": "string"
    },
    {
      "id": "shikikinSavingsJpy",
      "ref": "$n.shikikinSavingsJpy",
      "type": "money"
    },
    {
      "id": "guarantorStatus",
      "ref": "$n.guarantorStatus",
      "type": "string"
    },
    {
      "id": "guarantorSavingsJpy",
      "ref": "$n.guarantorSavingsJpy",
      "type": "money"
    },
    {
      "id": "cleaningStatus",
      "ref": "$n.cleaningStatus",
      "type": "string"
    },
    {
      "id": "cleaningSavingsJpy",
      "ref": "$n.cleaningSavingsJpy",
      "type": "money"
    },
    {
      "id": "advanceRentStatus",
      "ref": "$n.advanceRentStatus",
      "type": "string"
    },
    {
      "id": "advanceRentSavingsJpy",
      "ref": "$n.advanceRentSavingsJpy",
      "type": "money"
    },
    {
      "id": "standardTotalJpy",
      "ref": "$n.standardTotalJpy",
      "type": "money"
    },
    {
      "id": "standardFlaggedSavingsJpy",
      "ref": "$n.standardFlaggedSavingsJpy",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "standardTotalJpy",
          "standardFlaggedSavingsJpy"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "JP-LAW-01-DEFAULT-OVERCHARGE-100K",
      "JP-LAW-02-DEFAULT-COMPLIANT-100K",
      "JP-LAW-03-CONSENT-COMPLIANT-100K",
      "JP-LAW-04-CONSENT-OVERCAP-100K",
      "JP-LAW-05-DEFAULT-EXACT-85K",
      "JP-MGMT-BASE-OVERCAP-99K",
      "JP-MGMT-BASE-HALF-49500",
      "JP-TOKYO-1K-SAMPLE-85K",
      "JP-ZERO-RENT-BROKERAGE-GUARD",
      "JP-HALF-UP-ROUNDING-10",
      "JP-ITEM-THRESHOLDS-ABOVE",
      "JP-ZERO-ALL"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
