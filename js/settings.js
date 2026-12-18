/* Language (English, Khmer, Mandarin) and night mode */
(function () {
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const root = document.documentElement;
  const lang = get("lt_lang") || "en";
  root.dataset.theme = get("lt_theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.lang = lang === "zh" ? "zh-CN" : lang;

  // English | Khmer | Chinese
  const T = `Home|ទំព័រដើម|首页
Explore Stories|ស្វែងរករឿង|探索故事
Explore|ស្វែងរក|探索
Explore stories|ស្វែងរករឿង|探索故事
Subscription|ការជាវ|订阅
The Fairy Tales Library|បណ្ណាល័យ Fairy Tales|Fairy Tales 故事馆
Big adventures for|ដំណើរផ្សងព្រេងដ៏ធំសម្រាប់|给小读者的
little readers.|អ្នកអានតូចៗ។|大冒险。
Find magical stories for curious minds. Read them together, or press play and listen.|ស្វែងរករឿងវេទមន្ត។ អានជាមួយគ្នា ឬចុចស្ដាប់។|为好奇的孩子寻找奇妙故事。一起读，或点击收听。
Editor’s picks|ជម្រើសអ្នកកែសម្រួល|编辑推荐
Featured stories|រឿងពិសេស|精选故事
Three lovely places to begin.|រឿងល្អៗបីសម្រាប់ចាប់ផ្ដើម។|从这三个故事开始。
Find your next tale|រករឿងបន្ទាប់របស់អ្នក|寻找下一个故事
Browse by category|រកមើលតាមប្រភេទ|按类别浏览
Reader favorites|អ្នកអានចូលចិត្ត|读者最爱
Popular stories|រឿងពេញនិយម|热门故事
The ones little readers come back to again and again.|រឿងដែលកុមារចូលចិត្តអានម្ដងហើយម្ដងទៀត។|小读者百读不厌的故事。
A little wonder before lights out.|ភាពអស្ចារ្យបន្តិច មុនពេលចូលគេង។|睡前的一点奇妙。
All stories|រឿងទាំងអស់|全部故事
Bedtime|មុនចូលគេង|睡前
Magic|វេទមន្ត|魔法
Adventure|ផ្សងព្រេង|冒险
Kindness|ចិត្តល្អ|善良
Horror|រន្ធត់|恐怖
Knight|អ្នកចម្បាំងសេះ|骑士
Soft stories to end the day.|រឿងស្រទន់សម្រាប់បញ្ចប់ថ្ងៃ។|温柔地结束一天。
A sprinkle of the impossible.|អព្ភូតហេតុបន្តិចបន្តួច។|一点不可思议。
Big quests for little readers.|បេសកកម្មធំសម្រាប់អ្នកអានតូច។|小读者的大探险。
Gentle tales about caring.|រឿងទន់ភ្លន់អំពីការយកចិត្តទុកដាក់។|关于关爱的温暖故事。
Gentle spooks with happy endings.|ខ្លាចតិចៗ ហើយបញ្ចប់ដោយរីករាយ។|轻微惊吓，结局圆满。
Brave hearts and shining armour.|ចិត្តក្លាហាន និងអាវក្រោះភ្លឺរលោង។|勇敢的心与闪亮的盔甲。
Read story|អានរឿង|阅读故事
The Story Library|បណ្ណាល័យរឿង|故事书库
Explore stories|ស្វែងរករឿង|探索故事
From cozy bedtime tales to big adventures, find the perfect story for tonight.|ពីរឿងមុនគេង ដល់ការផ្សងព្រេង រករឿងសម្រាប់យប់នេះ។|从睡前故事到大冒险，找到今晚的故事。
Find a story|រករឿង|查找故事
Search by title or keyword|ស្វែងរកតាមចំណងជើង ឬពាក្យគន្លឹះ|按标题或关键词搜索
No stories found|រកមិនឃើញរឿងទេ|没有找到故事
Try a different word, or look in another category.|សាកពាក្យផ្សេង ឬប្រភេទផ្សេង។|换个词或类别试试。
Show all stories|បង្ហាញរឿងទាំងអស់|显示全部故事
Back to Explore Stories|ត្រឡប់ទៅស្វែងរករឿង|返回探索故事
Listen to the story|ស្ដាប់រឿង|收听故事
Ready to play|រួចរាល់|可以播放
Playing|កំពុងចាក់|播放中
Paused|បានផ្អាក|已暂停
Finished|ចប់ហើយ|已播完
Subscribers only|សម្រាប់អ្នកជាវ|仅限订阅者
Subscribe to listen|ជាវដើម្បីស្ដាប់|订阅后收听
. Reading is free.|។ ការអានមិនគិតថ្លៃ។|。阅读免费。
Read the story|អានរឿង|阅读故事
Read another story|អានរឿងមួយទៀត|再读一个
Listen to every tale|ស្ដាប់គ្រប់រឿង|收听所有故事
Reading is free. A subscription unlocks the audio for all stories.|ការអានមិនគិតថ្លៃ។ ការជាវបើកសំឡេងគ្រប់រឿង។|阅读免费。订阅可解锁全部音频。
Weekly|ប្រចាំសប្ដាហ៍|按周
a week|ក្នុងមួយសប្ដាហ៍|每周
All audio stories, one week at a time.|រឿងសំឡេងទាំងអស់ ម្ដងមួយសប្ដាហ៍។|全部音频故事，按周订阅。
Choose weekly|ជ្រើសប្រចាំសប្ដាហ៍|选择按周
Best choice|ជម្រើសល្អបំផុត|最佳选择
Weekly plan: $1.99 a week|គម្រោងប្រចាំសប្ដាហ៍៖ $1.99|每周方案：每周 $1.99
Monthly|ប្រចាំខែ|按月
Yearly|ប្រចាំឆ្នាំ|按年
a month|ក្នុងមួយខែ|每月
a year|ក្នុងមួយឆ្នាំ|每年
All audio stories. Cancel any time.|រឿងសំឡេងទាំងអស់។ បោះបង់ពេលណាក៏បាន។|全部音频故事，随时取消。
All audio stories, for less per month.|រឿងសំឡេងទាំងអស់ ថោកជាងក្នុងមួយខែ។|全部音频故事，每月更省。
Choose monthly|ជ្រើសប្រចាំខែ|选择按月
Choose yearly|ជ្រើសប្រចាំឆ្នាំ|选择按年
You’re subscribed to Fairy Tales|អ្នកបានជាវ Fairy Tales|您已订阅 Fairy Tales
Audio is unlocked on this browser.|សំឡេងត្រូវបានបើកលើកម្មវិធីរុករកនេះ។|此浏览器已解锁音频。
Pick a story|ជ្រើសរឿង|挑选故事
Cancel test subscription|បោះបង់ការជាវសាកល្បង|取消测试订阅
Checkout|ការទូទាត់|结账
Test mode: no money is taken. The test card is filled in for you.|របៀបសាកល្បង៖ មិនកាត់ប្រាក់ទេ។ កាតសាកល្បងបានបំពេញរួច។|测试模式：不会扣款，测试卡已填好。
Email|អ៊ីមែល|电子邮箱
Name on card|ឈ្មោះលើកាត|持卡人姓名
Card number|លេខកាត|卡号
Expiry|ថ្ងៃផុតកំណត់|有效期
Subscribe|ជាវ|订阅
Processing payment…|កំពុងដំណើរការ…|付款处理中…
Monthly plan: $4.99 a month|គម្រោងប្រចាំខែ៖ $4.99|月度方案：每月 $4.99
Yearly plan: $39.99 a year|គម្រោងប្រចាំឆ្នាំ៖ $39.99|年度方案：每年 $39.99
You’ve been subscribed to Fairy Tales|អ្នកបានជាវ Fairy Tales ដោយជោគជ័យ|您已成功订阅 Fairy Tales
Audio stories are now unlocked.|រឿងសំឡេងត្រូវបានបើកហើយ។|音频故事已解锁。
Favorites|ចំណូលចិត្ត|收藏
Your favorites|រឿងដែលអ្នកចូលចិត្ត|我的收藏
Saved for later|រក្សាទុកសម្រាប់ពេលក្រោយ|留待以后
Every story you tap the heart on shows up here.|រឿងទាំងអស់ដែលអ្នកចុចបេះដូងនឹងបង្ហាញនៅទីនេះ។|你点了爱心的故事都会出现在这里。
No favorites yet|មិនទាន់មានរឿងចូលចិត្តទេ|还没有收藏
Tap the heart on any story to save it here.|ចុចបេះដូងលើរឿងណាមួយ ដើម្បីរក្សាទុកទីនេះ។|点击任意故事上的爱心即可收藏到这里。
Profile|ប្រវត្តិរូប|个人资料
Display name|ឈ្មោះបង្ហាញ|显示名称
About me|អំពីខ្ញុំ|关于我
Avatar|រូបតំណាង|头像
Profile background|ផ្ទៃខាងក្រោយប្រវត្តិរូប|资料背景
Custom color|ពណ៌ផ្ទាល់ខ្លួន|自定义颜色
Save changes|រក្សាទុកការផ្លាស់ប្តូរ|保存更改
Change password|ប្តូរពាក្យសម្ងាត់|修改密码
Current password|ពាក្យសម្ងាត់បច្ចុប្បន្ន|当前密码
New password|ពាក្យសម្ងាត់ថ្មី|新密码
Confirm new password|បញ្ជាក់ពាក្យសម្ងាត់ថ្មី|确认新密码
Update password|ធ្វើបច្ចុប្បន្នភាពពាក្យសម្ងាត់|更新密码
Account|គណនី|账户
Email|អ៊ីមែល|邮箱
Plan|គម្រោង|套餐
Manage subscription|គ្រប់គ្រងការជាវ|管理订阅
Log out|ចាកចេញ|退出登录
Delete account|លុបគណនី|删除账户
Admin panel|ផ្ទាំងអ្នកគ្រប់គ្រង|管理面板
Accounts|គណនី|账户数
Subscribers|អ្នកជាវ|订阅者
Reader|អ្នកអាន|读者
Admin|អ្នកគ្រប់គ្រង|管理员
Free reader|អ្នកអានឥតគិតថ្លៃ|免费读者
Subscriber|អ្នកជាវ|订阅用户
Sleep timer|កម្មវិធីកំណត់ម៉ោងគេង|睡眠定时
Start listening|ចាប់ផ្ដើមស្ដាប់|开始收听
Log in|ចូលគណនី|登录
Cancel|បោះបង់|取消
Profile settings|ការកំណត់ប្រវត្តិរូប|个人资料设置
Switch account|ប្តូរគណនី|切换账户
Add another account|បន្ថែមគណនីផ្សេងទៀត|添加其他账户
Account menu|ម៉ឺនុយគណនី|账户菜单
Open menu|បើកម៉ឺនុយ|打开菜单
Close menu|បិទម៉ឺនុយ|关闭菜单
Upload photo|ផ្ទុកឡើងរូបថត|上传照片
Change photo|ប្តូររូបថត|更换照片
Remove photo|លុបរូបថត|删除照片
Sign-in email|អ៊ីមែលសម្រាប់ចូល|登录邮箱
New email|អ៊ីមែលថ្មី|新邮箱
Update email|ធ្វើបច្ចុប្បន្នភាពអ៊ីមែល|更新邮箱
Signed in on this device|បានចូលនៅលើឧបករណ៍នេះ|已在此设备登录
Adding another account|កំពុងបន្ថែមគណនីផ្សេងទៀត|正在添加其他账户`;
  const col = lang === "km" ? 1 : 2;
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
        <select aria-label="Language"><option value="en">English</option><option value="km">ខ្មែរ</option><option value="zh">中文</option></select>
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