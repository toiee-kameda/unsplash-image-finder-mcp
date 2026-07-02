# Unsplash Image Finder

Unsplashから画像を検索し、生成コンテンツで使えるCDN URLを取得するClaude Desktop拡張機能（MCPサーバー）です。ローカルで動作するstdio型のMCPサーバーで、2つのツールを提供します。

- `search_images` — キーワードで画像を検索し、CDN URL・画像サイズ・撮影者クレジット付きの候補を複数返す
- `use_image` — 実際に使用する画像を選んだ際に、Unsplash APIガイドラインで必須のダウンロード記録を行い、クレジット表記を返す

## インストール方法

1. [Releases](../../releases)ページから最新の `unsplash-image-finder-mcp.mcpb` をダウンロードする
2. ダウンロードした `.mcpb` ファイルをClaude Desktopにドラッグ&ドロップする（または Settings → Extensions からインストールする）
3. 拡張機能の設定画面で **Unsplash Access Key** を入力する
   - [unsplash.com/developers](https://unsplash.com/developers) で無料のアプリを作成すると取得できます
   - キーは拡張機能の設定に保存され、`.env` ファイルなどは不要です

## 開発者向け

ビルド・パッケージング手順は [CLAUDE.md](./CLAUDE.md) を参照してください。

```bash
npm install
npm run build       # TypeScriptをコンパイル
npm run pack:mcpb   # .mcpbファイルを生成
```

### リリース手順

`package.json` と `manifest.json` の `version` を更新してコミットし、`vX.Y.Z` 形式のタグをpushすると、GitHub Actionsが自動的に `.mcpb` をビルドしてReleaseに添付します。

```bash
git tag vX.Y.Z
git push --tags
```

## ライセンス

[MIT](./LICENSE)
