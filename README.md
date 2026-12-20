# TOMOVE

友達と一緒にトレーニングを続けるためのスマートフォン向けWebアプリ。基本色 #393939、アクセント #FF542E。静的HTML/CSS/JS + Supabase。

## 公開先
- 本番: https://hasita-ryu.github.io/TOMOVE/
- デモ（架空データ・端末内保存、本番とは分離）: https://hasita-ryu.github.io/TOMOVE/?demo=1

## 本番環境の状態
Supabase FreeのTOMOVEプロジェクト（東京）に接続。DB初期マイグレーション適用済み。4テーブルのRLSを有効化し、本人のみ詳細記録を閲覧でき、承認済みの友達には今日・今週・今月の集計のみを返す。日付の区切りは日本時間。友達申請の認可・集計はDB側で制御。

新規登録・再設定・メール変更はSMTPとAuth URL設定が完了するまで一時停止（config.jsのmailReady=false）。認証メール送信、実機ログイン、複数アカウントでのブラウザー動作確認は未完了。

## 運用手順
1. Authentication > URL ConfigurationでSite URLとRedirect URLsを本番URLに設定する。
2. Authentication > SMTP Settingsで認証メール送信用のSMTPを設定する。メール確認は有効にする。
3. 送信サービスを設定・テストした後、config.jsのmailReadyをtrueに変更し、index.htmlのconfig.jsキャッシュバージョンを更新する。
4. 2つのテストアカウントで登録・確認メール・ログイン・再設定・友達の申請/承認・集計・解除を確認する。
5. config.jsには公開用publishable keyのみを含める。service_role、秘密鍵、SMTPパスワードをコミットしない。

## DBのセットアップ・検証
- supabase/schema.sql: 新規DBの初期スキーマ。本番は適用済みのため再実行不要。
- supabase/rls_test.sql: テスト専用SQL（架空ユーザーをトランザクション内で作成し、最後にROLLBACK）。新規DBで本人・未承認・承認済み・第三者・解除・匿名の権限テストに合格済み。メール認証とブラウザー操作のテストとは別。
- 旧 migration ファイルは既存の試作DB用。今回の新規本番DBには実行不要。

対応ブラウザーではボタン・選択・長押し・保存などに短い振動を返す。iPhone Safari等、Vibration API非対応端末では振動しない。オフライン動作は保証しない。
