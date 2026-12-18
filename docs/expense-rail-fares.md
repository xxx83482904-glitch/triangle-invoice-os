# 日本版の交通費精算

「経費精算」または「スマホで撮って申請」から「交通費を申請」を選ぶ。大人1名、往復は同一区間の片道運賃の2倍。経路や金額が異なる場合は「実費を入力」で修正し、往路と復路で異なる経路は2件に分ける。領収書は任意。承認・差し戻し・精算は通常の立替申請と共通。表示運賃は候補であり、自動承認しない。

## キーなし

2026年3月14日以降の東京メトロ線内の普通運賃のみ。JR・他社線にも同名駅がある場合に経路を推定せず、東京メトロの金額と明示する。運賃改定時は [公式駅間運賃表](https://www.tokyometro.jp/support/guide/operation/pdf/fare_202603.pdf) と照合し、src/lib/metro-stations.ts の駅順と src/lib/metro-fares.ts の上三角の運賃区分をセットで更新する。旧適用期間も保持する。

## 他社線の検索

- [駅すぱあと API](https://docs.ekispert.com/v1/api/search/course/extreme.html) の経路探索と [IC運賃の条件設定](https://docs.ekispert.com/v1/tips/get-course-for-ic-fare/) が利用可能な契約・キーが必要。料金と利用条件を確認してから設定する。
- 日本版サーバー専用の環境変数 EKISPERT_API_KEY に設定する。リポジトリの Synology Compose テンプレートでは deploy/synology/.env を参照。キーをリポジトリ・クライアント・ログに残さない。環境変数を反映したアプリで、JR単独・他社乗換・ICと普通乗車券を実際の検索結果に照らして確認する。
- キー設定時は駅名・利用日・券種を検索に使う。利用者名、用途、案件、添付ファイルは送らない。料金順の候補から両駅が一致し特急料金などを含まない経路を表示する。検索不可時は東京メトロの表または手入力に切り替える。
- 確認コマンド: `node --conditions=react-server --import tsx --test tests/rail-expenses.test.ts tests/expense-claims.test.ts tests/expense-capture.test.ts tests/expense-home-stats.test.ts`。
