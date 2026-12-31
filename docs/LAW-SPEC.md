# LAW-SPEC: Japan Residential Rental Move-In & Brokerage Fee Audit (`jp-rent-audit`)

## 1. Metadata & Effective Window
- **App Slug**: `jp-rent-audit`
- **Jurisdiction**: Japan (JP)
- **Statute / Scheme**: Real Estate Brokerage Act (*Takuchi Tatemono Torihikigyō-hō*, Art. 46) & MLIT Notification — Statutory Residential Rental Brokerage Fee Cap (0.5 month + 10% tax default; 1.0 month + 10% tax only with prior consent)
- **Active Law Window**: `2019-10-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: JPY (¥); exact integer yen.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministry of Land, Infrastructure, Transport and Tourism (国土交通省 / MLIT) | 宅地建物取引業者が宅地又は建物の売買等に関して受けることができる報酬の額（賃貸借の仲介手数料上限：原則0.5ヶ月＋税、事前承諾時最大1ヶ月＋税） | https://www.mlit.go.jp/totikensangyo/const/1_6_bt_000249.html |
| S2 | e-Gov Law Search (Digital Agency) | 宅地建物取引業法 第46条（報酬） | https://laws.e-gov.go.jp/law/327AC1000000176 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyRentJpy` | integer | `> 0` | `100000` | Contractual monthly base rent (excluding management/common fees *管理費・共益費*) in JPY. |
| `priorConsentForFullMonth` | boolean | `true` \| `false` | `false` | `false` = default statutory tenant cap `0.55 × rent` (`0.5` mo + 10% consumption tax); `true` = prior consent cap `1.10 × rent` (`1.0` mo + 10% tax). |
| `chargedBrokerageInclTaxJpy` | integer | `>= 0` | `110000` | Quoted brokerage fee (*仲介手数料*, tax-inclusive) charged to the tenant. |

### 3.2 Core Statutory Constants (Takken-gyōhō Art. 46)
1. **Total Combined Cap (Landlord + Tenant)**: **`1.0` month rent + 10% tax = `1.10 × monthlyRentJpy`** (S1, S2).
2. **Residential Tenant Cap (Default — Without Prior Consent)**: **`0.5` month rent + 10% tax = `0.55 × monthlyRentJpy`** (S1).
3. **Residential Tenant Cap (With Explicit Prior Consent)**: Up to **`1.0` month rent + 10% tax = `1.10 × monthlyRentJpy`** (S1).

### 3.3 Exact Calculation Algorithm
```text
legalMaxBrokerageJpy = priorConsentForFullMonth ? round0(monthlyRentJpy * 1.10) : round0(monthlyRentJpy * 0.55)
overchargeJpy = max(0, chargedBrokerageInclTaxJpy - legalMaxBrokerageJpy)
isCompliant = (chargedBrokerageInclTaxJpy <= legalMaxBrokerageJpy)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Rent ¥100,000, no prior consent, quoted ¥110,000 -> max ¥55,000, overcharge ¥55,000)**: `monthlyRentJpy=100000, priorConsentForFullMonth=false, chargedBrokerageInclTaxJpy=110000, legalMaxBrokerageJpy=55000, overchargeJpy=55000, isCompliant=false` (S1).
2. **Case 2 (Rent ¥100,000, no prior consent, quoted ¥55,000 -> compliant)**: `monthlyRentJpy=100000, priorConsentForFullMonth=false, chargedBrokerageInclTaxJpy=55000, legalMaxBrokerageJpy=55000, overchargeJpy=0, isCompliant=true` (S1).
3. **Case 3 (Rent ¥100,000, WITH prior consent, quoted ¥110,000 -> compliant)**: `monthlyRentJpy=100000, priorConsentForFullMonth=true, chargedBrokerageInclTaxJpy=110000, legalMaxBrokerageJpy=110000, overchargeJpy=0, isCompliant=true` (S1).
4. **Case 4 (Rent ¥100,000, WITH prior consent, quoted ¥120,000 -> exceeds absolute 1.1× cap by ¥10,000)**: `monthlyRentJpy=100000, priorConsentForFullMonth=true, chargedBrokerageInclTaxJpy=120000, legalMaxBrokerageJpy=110000, overchargeJpy=10000, isCompliant=false` (S2).
5. **Case 5 (Rent ¥85,000, no prior consent, quoted ¥46,750 -> exact 0.55× compliant)**: `monthlyRentJpy=85000, priorConsentForFullMonth=false, chargedBrokerageInclTaxJpy=46750, legalMaxBrokerageJpy=46750, overchargeJpy=0, isCompliant=true` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Japan Takken-gyōhō Art. 46 residential rental brokerage fee caps (0.55× default / 1.10× with prior consent) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b5 | `verified-enacted-in-force` | Independent read-only audit vs `app.js`: exact Takken-gyōhō Art. 46 0.55× / 1.10× brokerage caps (excluding mgmt fee) and consent flag logic match. | S1, S2 |
