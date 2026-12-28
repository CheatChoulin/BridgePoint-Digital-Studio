/* Language (English, Khmer, Mandarin) and night mode */
(function () {
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const root = document.documentElement;
  const lang = get("lt_lang") || "en";
  root.dataset.theme = get("lt_theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.lang = lang === "zh" ? "zh-CN" : lang;

  // English | Khmer | Chinese
  const T = `Home|ទំព័រដើម|首页|ホーム
Explore Stories|ស្វែងរករឿង|探索故事|物語を探す
Explore|ស្វែងរក|探索|探す
Explore stories|ស្វែងរករឿង|探索故事|物語を探す
Subscription|ការជាវ|订阅|購読
The Fairy Tales Library|បណ្ណាល័យ Fairy Tales|Fairy Tales 故事馆|Fairy Tales ライブラリー
Big adventures for|ដំណើរផ្សងព្រេងដ៏ធំសម្រាប់|给小读者的|小さな読者のための
little readers.|អ្នកអានតូចៗ។|大冒险。|大きな冒険。
Find magical stories for curious minds. Read them together, or press play and listen.|ស្វែងរករឿងវេទមន្ត។ អានជាមួយគ្នា ឬចុចស្ដាប់។|为好奇的孩子寻找奇妙故事。一起读，或点击收听。|好奇心いっぱいの心に、魔法のような物語を。いっしょに読んでも、再生して聞いてもOK。
Editor’s picks|ជម្រើសអ្នកកែសម្រួល|编辑推荐|編集部のおすすめ
Featured stories|រឿងពិសេស|精选故事|注目の物語
Three lovely places to begin.|រឿងល្អៗបីសម្រាប់ចាប់ផ្ដើម។|从这三个故事开始。|はじめにぴったりの3つの物語。
Find your next tale|រករឿងបន្ទាប់របស់អ្នក|寻找下一个故事|次のお話を見つけよう
Browse by category|រកមើលតាមប្រភេទ|按类别浏览|カテゴリーから探す
Reader favorites|អ្នកអានចូលចិត្ត|读者最爱|読者に人気
Popular stories|រឿងពេញនិយម|热门故事|人気の物語
The ones little readers come back to again and again.|រឿងដែលកុមារចូលចិត្តអានម្ដងហើយម្ដងទៀត។|小读者百读不厌的故事。|小さな読者が何度も戻ってくる物語。
A little wonder before lights out.|ភាពអស្ចារ្យបន្តិច មុនពេលចូលគេង។|睡前的一点奇妙。|おやすみ前の小さな不思議。
All stories|រឿងទាំងអស់|全部故事|すべての物語
Bedtime|មុនចូលគេង|睡前|おやすみ前
Magic|វេទមន្ត|魔法|魔法
Adventure|ផ្សងព្រេង|冒险|冒険
Kindness|ចិត្តល្អ|善良|やさしさ
Horror|រន្ធត់|恐怖|ホラー
Knight|អ្នកចម្បាំងសេះ|骑士|騎士
Soft stories to end the day.|រឿងស្រទន់សម្រាប់បញ្ចប់ថ្ងៃ។|温柔地结束一天。|一日の終わりのやさしいお話。
A sprinkle of the impossible.|អព្ភូតហេតុបន្តិចបន្តួច។|一点不可思议。|ほんの少しの不思議。
Big quests for little readers.|បេសកកម្មធំសម្រាប់អ្នកអានតូច។|小读者的大探险。|小さな読者のための大きな冒険。
Gentle tales about caring.|រឿងទន់ភ្លន់អំពីការយកចិត្តទុកដាក់។|关于关爱的温暖故事。|思いやりについてのやさしい物語。
Gentle spooks with happy endings.|ខ្លាចតិចៗ ហើយបញ្ចប់ដោយរីករាយ។|轻微惊吓，结局圆满。|ハッピーエンドのやさしいこわい話。
Brave hearts and shining armour.|ចិត្តក្លាហាន និងអាវក្រោះភ្លឺរលោង។|勇敢的心与闪亮的盔甲。|勇気ある心と輝く鎧。
Read story|អានរឿង|阅读故事|物語を読む
The Story Library|បណ្ណាល័យរឿង|故事书库|物語ライブラリー
Explore stories|ស្វែងរករឿង|探索故事|物語を探す
From cozy bedtime tales to big adventures, find the perfect story for tonight.|ពីរឿងមុនគេង ដល់ការផ្សងព្រេង រករឿងសម្រាប់យប់នេះ។|从睡前故事到大冒险，找到今晚的故事。|心あたたまるおやすみ前のお話から大冒険まで、今夜にぴったりの物語を見つけよう。
Find a story|រករឿង|查找故事|物語を探す
Search by title or keyword|ស្វែងរកតាមចំណងជើង ឬពាក្យគន្លឹះ|按标题或关键词搜索|タイトルやキーワードで検索
No stories found|រកមិនឃើញរឿងទេ|没有找到故事|物語が見つかりません
Try a different word, or look in another category.|សាកពាក្យផ្សេង ឬប្រភេទផ្សេង។|换个词或类别试试。|別の言葉で試すか、ほかのカテゴリーを見てみましょう。
Show all stories|បង្ហាញរឿងទាំងអស់|显示全部故事|すべての物語を表示
Back to Explore Stories|ត្រឡប់ទៅស្វែងរករឿង|返回探索故事|物語を探すに戻る
Listen to the story|ស្ដាប់រឿង|收听故事|物語を聞く
Ready to play|រួចរាល់|可以播放|再生の準備ができました
Playing|កំពុងចាក់|播放中|再生中
Paused|បានផ្អាក|已暂停|一時停止中
Finished|ចប់ហើយ|已播完|おわり
Subscribers only|សម្រាប់អ្នកជាវ|仅限订阅者|購読者のみ
Subscribe to listen|ជាវដើម្បីស្ដាប់|订阅后收听|購読して聞く
. Reading is free.|។ ការអានមិនគិតថ្លៃ។|。阅读免费。|。読むのは無料です。
Read the story|អានរឿង|阅读故事|物語を読む
Read another story|អានរឿងមួយទៀត|再读一个|ほかの物語を読む
Listen to every tale|ស្ដាប់គ្រប់រឿង|收听所有故事|すべての物語を聞こう
Reading is free. A subscription unlocks the audio for all stories.|ការអានមិនគិតថ្លៃ។ ការជាវបើកសំឡេងគ្រប់រឿង។|阅读免费。订阅可解锁全部音频。|読むのは無料です。購読するとすべての物語の音声が聞けます。
Weekly|ប្រចាំសប្ដាហ៍|按周|週間
a week|ក្នុងមួយសប្ដាហ៍|每周|週
All audio stories, one week at a time.|រឿងសំឡេងទាំងអស់ ម្ដងមួយសប្ដាហ៍។|全部音频故事，按周订阅。|すべての音声物語を1週間ずつ。
Choose weekly|ជ្រើសប្រចាំសប្ដាហ៍|选择按周|週間プランを選ぶ
Best choice|ជម្រើសល្អបំផុត|最佳选择|おすすめ
Weekly plan: $1.99 a week|គម្រោងប្រចាំសប្ដាហ៍៖ $1.99|每周方案：每周 $1.99|週間プラン：週$1.99
Monthly|ប្រចាំខែ|按月|月間
Yearly|ប្រចាំឆ្នាំ|按年|年間
a month|ក្នុងមួយខែ|每月|月
a year|ក្នុងមួយឆ្នាំ|每年|年
All audio stories. Cancel any time.|រឿងសំឡេងទាំងអស់។ បោះបង់ពេលណាក៏បាន។|全部音频故事，随时取消。|すべての音声物語。いつでも解約できます。
All audio stories, for less per month.|រឿងសំឡេងទាំងអស់ ថោកជាងក្នុងមួយខែ។|全部音频故事，每月更省。|すべての音声物語を、月あたりおトクに。
Choose monthly|ជ្រើសប្រចាំខែ|选择按月|月間プランを選ぶ
Choose yearly|ជ្រើសប្រចាំឆ្នាំ|选择按年|年間プランを選ぶ
You’re subscribed to Fairy Tales|អ្នកបានជាវ Fairy Tales|您已订阅 Fairy Tales|Fairy Tales を購読中です
Audio is unlocked on this browser.|សំឡេងត្រូវបានបើកលើកម្មវិធីរុករកនេះ។|此浏览器已解锁音频。|このブラウザで音声が利用できます。
Pick a story|ជ្រើសរឿង|挑选故事|物語を選ぶ
Cancel test subscription|បោះបង់ការជាវសាកល្បង|取消测试订阅|テスト購読をキャンセル
Checkout|ការទូទាត់|结账|お支払い
Test mode: no money is taken. The test card is filled in for you.|របៀបសាកល្បង៖ មិនកាត់ប្រាក់ទេ។ កាតសាកល្បងបានបំពេញរួច។|测试模式：不会扣款，测试卡已填好。|テストモード：料金はかかりません。テスト用カードが入力済みです。
Email|អ៊ីមែល|电子邮箱|メール
Name on card|ឈ្មោះលើកាត|持卡人姓名|カード名義
Card number|លេខកាត|卡号|カード番号
Expiry|ថ្ងៃផុតកំណត់|有效期|有効期限
Subscribe|ជាវ|订阅|購読する
Processing payment…|កំពុងដំណើរការ…|付款处理中…|お支払い処理中…
Monthly plan: $4.99 a month|គម្រោងប្រចាំខែ៖ $4.99|月度方案：每月 $4.99|月間プラン：月$4.99
Yearly plan: $39.99 a year|គម្រោងប្រចាំឆ្នាំ៖ $39.99|年度方案：每年 $39.99|年間プラン：年$39.99
You’ve been subscribed to Fairy Tales|អ្នកបានជាវ Fairy Tales ដោយជោគជ័យ|您已成功订阅 Fairy Tales|Fairy Tales を購読しました
Audio stories are now unlocked.|រឿងសំឡេងត្រូវបានបើកហើយ។|音频故事已解锁。|音声物語が利用できるようになりました。
Favorites|ចំណូលចិត្ត|收藏|お気に入り
Your favorites|រឿងដែលអ្នកចូលចិត្ត|我的收藏|あなたのお気に入り
Saved for later|រក្សាទុកសម្រាប់ពេលក្រោយ|留待以后|あとで読む
Every story you tap the heart on shows up here.|រឿងទាំងអស់ដែលអ្នកចុចបេះដូងនឹងបង្ហាញនៅទីនេះ។|你点了爱心的故事都会出现在这里。|ハートをタップした物語がここに表示されます。
No favorites yet|មិនទាន់មានរឿងចូលចិត្តទេ|还没有收藏|お気に入りはまだありません
Tap the heart on any story to save it here.|ចុចបេះដូងលើរឿងណាមួយ ដើម្បីរក្សាទុកទីនេះ។|点击任意故事上的爱心即可收藏到这里。|物語のハートをタップすると、ここに保存されます。
Profile|ប្រវត្តិរូប|个人资料|プロフィール
Display name|ឈ្មោះបង្ហាញ|显示名称|表示名
About me|អំពីខ្ញុំ|关于我|自己紹介
Avatar|រូបតំណាង|头像|アバター
Profile background|ផ្ទៃខាងក្រោយប្រវត្តិរូប|资料背景|プロフィールの背景
Custom color|ពណ៌ផ្ទាល់ខ្លួន|自定义颜色|カスタムカラー
Save changes|រក្សាទុកការផ្លាស់ប្តូរ|保存更改|変更を保存
Change password|ប្តូរពាក្យសម្ងាត់|修改密码|パスワードを変更
Current password|ពាក្យសម្ងាត់បច្ចុប្បន្ន|当前密码|現在のパスワード
New password|ពាក្យសម្ងាត់ថ្មី|新密码|新しいパスワード
Confirm new password|បញ្ជាក់ពាក្យសម្ងាត់ថ្មី|确认新密码|新しいパスワード（確認）
Update password|ធ្វើបច្ចុប្បន្នភាពពាក្យសម្ងាត់|更新密码|パスワードを更新
Account|គណនី|账户|アカウント
Email|អ៊ីមែល|邮箱|メール
Plan|គម្រោង|套餐|プラン
Manage subscription|គ្រប់គ្រងការជាវ|管理订阅|購読を管理
Log out|ចាកចេញ|退出登录|ログアウト
Delete account|លុបគណនី|删除账户|アカウントを削除
Admin panel|ផ្ទាំងអ្នកគ្រប់គ្រង|管理面板|管理パネル
Accounts|គណនី|账户数|アカウント
Subscribers|អ្នកជាវ|订阅者|購読者
Reader|អ្នកអាន|读者|読者
Admin|អ្នកគ្រប់គ្រង|管理员|管理者
Free reader|អ្នកអានឥតគិតថ្លៃ|免费读者|無料の読者
Subscriber|អ្នកជាវ|订阅用户|購読者
Sleep timer|កម្មវិធីកំណត់ម៉ោងគេង|睡眠定时|スリープタイマー
Start listening|ចាប់ផ្ដើមស្ដាប់|开始收听|聞き始める
Log in|ចូលគណនី|登录|ログイン
Cancel|បោះបង់|取消|キャンセル
Profile settings|ការកំណត់ប្រវត្តិរូប|个人资料设置|プロフィール設定
Switch account|ប្តូរគណនី|切换账户|アカウントを切り替え
Add another account|បន្ថែមគណនីផ្សេងទៀត|添加其他账户|別のアカウントを追加
Account menu|ម៉ឺនុយគណនី|账户菜单|アカウントメニュー
Open menu|បើកម៉ឺនុយ|打开菜单|メニューを開く
Close menu|បិទម៉ឺនុយ|关闭菜单|メニューを閉じる
Upload photo|ផ្ទុកឡើងរូបថត|上传照片|写真をアップロード
Change photo|ប្តូររូបថត|更换照片|写真を変更
Remove photo|លុបរូបថត|删除照片|写真を削除
Sign-in email|អ៊ីមែលសម្រាប់ចូល|登录邮箱|ログイン用メール
New email|អ៊ីមែលថ្មី|新邮箱|新しいメール
Update email|ធ្វើបច្ចុប្បន្នភាពអ៊ីមែល|更新邮箱|メールを更新
Signed in on this device|បានចូលនៅលើឧបករណ៍នេះ|已在此设备登录|この端末でログイン中
Adding another account|កំពុងបន្ថែមគណនីផ្សេងទៀត|正在添加其他账户|別のアカウントを追加中
Learn|ការរៀន|学习|学ぶ`;
  const col = { km: 1, zh: 2, ja: 3 }[lang] || 2;
  const dict = new Map(T.split("\n").map((l) => l.split("|")).map((r) => [r[0], r[col]]));

  function tr(text) {
    let m;
    if (dict.has(text)) return dict.get(text);
    if ((m = text.match(/^(\d+) stor(?:y|ies)$/))) return col === 1 ? `${m[1]} រឿង` : `${m[1]} 个故事`;
    if ((m = text.match(/^(\d+) min(?: read)?$/))) return col === 1 ? `${m[1]} នាទី` : `${m[1]} 分钟`;
    if ((m = text.match(/^Ages (.+)$/))) return col === 1 ? `អាយុ ${m[1]}` : `${m[1]} 岁`;
  }
  window.LT_T = (text) => (lang === "en" ? text : tr(text) || text);
  function walk(node) {
    if (node.nodeType === 3) {
      const key = node.nodeValue.trim(), out = key && tr(key);
      if (out) node.nodeValue = node.nodeValue.replace(key, () => out);
      return;
    }
    if (node.nodeType !== 1 || /^(SCRIPT|STYLE|svg)$/.test(node.nodeName)) return;
    if (node.placeholder && tr(node.placeholder)) node.placeholder = tr(node.placeholder);
    node.childNodes.forEach(walk);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".site-header .container");
    if (header) {
      header.insertAdjacentHTML("beforeend", `<div class="prefs">
        <select aria-label="Language"><option value="en">English</option><option value="km">ខ្មែរ</option><option value="zh">中文</option><option value="ja">日本語</option></select>
        <button type="button" aria-label="Night mode"></button></div>`);
      const select = header.querySelector(".prefs select"), btn = header.querySelector(".prefs button");
      const paint = () => { const dark = root.dataset.theme === "dark"; btn.textContent = dark ? "☀️" : "🌙"; btn.setAttribute("aria-pressed", String(dark)); };
      select.value = lang;
      select.addEventListener("change", () => { set("lt_lang", select.value); location.reload(); });
      btn.addEventListener("click", () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; set("lt_theme", root.dataset.theme); paint(); });
      paint();
    }
    if (lang === "en") return;
    walk(document.body);
    new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach(walk)))
      .observe(document.body, { childList: true, subtree: true });
  });
})();