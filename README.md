# Japan Rent Audit

An offline-first, single-screen auditor for Japanese residential rental move-in quotes (初期費用見積書) and polite Japanese negotiation email generator.

- **Public Directory**: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)
- **Live Site (upon publish)**: `https://peterkuo.github.io/jp-rent-audit/`
- **Region Classification**: Class (A) region-locked to Japan (`data-region="JP"`)

## What it does

- **Itemized Statutory vs. Junk Fee Audit**:
  - Checks **仲介手数料 (Brokerage Fee)** against the Real Estate Brokerage Act Art. 46 limits (0.55x monthly rent principle / 1.1x max with prior consent, excluding management fees).
  - Flags common optional brokerage add-ons (**室内消毒・抗菌費**, **24時間サポート**, **事務手数料・消火器**) as removable junk fees.
  - Highlights negotiable items (**鍵交換費用** under MLIT restoration guidelines, high **火災保険料** own-policy option, **礼金**, high **保証会社初回保証料**).
- **One-Tap Polite Japanese Email Generator**:
  - Builds a ready-to-send Japanese business email (`ビジネス敬語`) tailored to the items you check, with **Polite** or **Cite Act** tone toggles.
- **100% Local & Offline**:
  - Zero uploads, zero runtime external dependencies. All quote data and optional property names stay inside your browser (`localStorage`).
  - *Disclaimer*: Local reference estimate only; not formal legal or tax advice.

## Languages

Under the Class (A) region-locked exemption, the in-app UI provides full **Japanese (`ja`)** and **English (`en`)** interfaces, with unsupported browser locales safely falling back to English.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/jp-rent-audit/` with a random cache buster, excluding URL parameters, user input, local previews, and offline files.

## Updates and offline use

- **Browser**: checks for updates on page open/reload.
- **Installed App (Home Screen)**: preserves your installed copy until you open **? → Check for updates and install**.
- **Offline Single File**: press `Ctrl+S` / `⌘S` or open **? → Download offline HTML** to save a standalone `offline.html` copy that never auto-updates.

## Development

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
