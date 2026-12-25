# kukakuzu

## 変更を提案するには

図形をコードで描いた合成例だけを使ってください。区画図に似た間取り図を誤検出する場合など、期待した分類と実際の結果を書いてください。実物件の画像・URL・住所・位置情報は、Issueや画面キャプチャにも含めないでください。

修正前に現象を再現するテストを追加し、変更後に次のコマンドを実行します。プルリクエストには再現手順と期待結果、実行結果を書き、生成されたデモの差分も確認してください。

## Contributing

Use generated shapes only. Describe the expected classification and the observed result. Never attach real listings, URLs, photos, addresses or coordinates, even in issues. Add a regression test, run the checks below and include the expected and actual results in the pull request. Review any changes to the generated demo before committing.

### Node.js 22.18+

```sh
npm ci
npm test
npm run check:examples
node example/main.ts
```
