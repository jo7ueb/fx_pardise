# FX Paradise

Cloudflare Workers上で動作する、JPY口座向けFX・貴金属CFDロット計算ツールです。

本番URLは `https://fxp.neppo.net` です。`wrangler.jsonc` でCustom Domainとして設定し、`workers.dev` は無効化しています。`neppo.net` のCloudflareゾーンが、GitHub Actionsで使用するCloudflareアカウントに存在している必要があります。

## 対応銘柄

対応銘柄は、優先順の `USDJPY`、`EURUSD`、`EURJPY`、`GBPJPY` を先頭に、`AUDJPY`、`AUDNZD`、`AUDUSD`、`CADJPY`、`CHFJPY`、`EURCHF`、`EURGBP`、`GBPCHF`、`NZDJPY`、`USDCAD`、`USDCHF`、`USDMXN`、`XAUUSD`、`XAGUSD`、`XPTUSD`、`XPDUSD`です。
貴金属の初期値はXMTrading Standard口座を基準にしています。実際の取引前にMT5の「仕様」で契約サイズと桁数を確認してください。
XPTUSD（MT5: PLAT）とXPDUSD（MT5: PALL）は、XM基準の契約サイズ10 oz、pipSize 0.1で登録しています。

## 開発

Node.js 22以上が必要です（現行Wranglerの要件）。

```bash
npm install
npm test
npm run dev
```

## Secretとデプロイ

### GitHub Actions

`.github/workflows/deploy.yml` により、`main` へのpushまたはActions画面からの手動実行で、テスト成功後にCloudflare Workersへデプロイします。

GitHubリポジトリの Settings → Secrets and variables → Actions に次のSecretsを登録してください。

- `CLOUDFLARE_API_TOKEN`: Workersをデプロイできる範囲に限定したCloudflare API Token
- `CLOUDFLARE_ACCOUNT_ID`: デプロイ対象のCloudflare Account ID

API Tokenはリポジトリへ保存せず、Cloudflare公式のGitHub Actions向け手順に従って最小権限で作成します。[Cloudflare公式手順](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)

レート取得用Secretは、デプロイ用Tokenとは分離してWorkerへ一度だけ登録します。

```bash
npx wrangler secret put TWELVE_DATA_API_KEY
npm run deploy:dry
npm run deploy
```

Twelve Dataのレートは換算用の参考値です。手数料、スプレッド、スリッページは計算に含みません。
