# 🦦 Lorebook Manager (Sloth)

A fork of **[Lorebook Manager (로어북 매니저)](https://github.com/foreverharibo-boop/lore-manager)** for SillyTavern, made with the original author's permission.

The original extension provides the foundation for lorebook editing, translation, token statistics and backups. This fork retains that foundation and adds an independent reading library, alternative display modes and changes suited to my own resource-constrained setup.

[한국어 안내 ↓](#korean) | [Four-extension guide / 4종 연동 설명서](docs/four-extensions-guide.md) | [Original project](https://github.com/foreverharibo-boop/lore-manager) | [Upstream documentation](docs/UPSTREAM_README.md) | [Fork development notes](AMBASA_FORK_NOTES.md)


**One extension, two ways to use it.** Keep SillyTavern's native editor if you only want the independent library. Use the integrated editor if you also want the original batch-editing and translation tools.

## Installation

1. Back up your SillyTavern data, settings and translations, particularly when switching from the original.
2. Open SillyTavern's extension installer and enter:
   <code>https://github.com/AmbasaS2/lore-manager</code>
3. Reload SillyTavern. Open **Extensions → Lorebook Manager** to configure the extension or use the **Lorebook Manager** item in the extension menu to open the library.

> [!IMPORTANT]
> Do not run the original and this fork together. Back up settings and translations, then replace only the extension code. Uninstalling the original through the extension manager deletes its translations and settings. Do not uninstall or reset data to migrate.

- The extension follows SillyTavern's interface language automatically. Korean is unchanged; English, Japanese, Simplified Chinese, Traditional Chinese, and Spanish are available for the main settings, library, and editor controls. Some secondary messages use English fallback.

## Who is this for? ✍️(◔◡◔)

- 📖 Anyone who wants to read lorebooks without opening the complicated World Info panel
- 🔍 Anyone who wants to find a forgotten memory by title, keywords or body text (both original text and saved translations are searchable!)
- ⭐ Anyone with too many books who wants to see only the lorebooks linked to the current character
- 📖 Anyone who wants to resume reading or needs filters, tags and favorites
- 🎨 Anyone who wants to read each lorebook in a suitable format and theme
- 🌐 Anyone who wants to translate bodies, titles and trigger keywords, translate several books at once, or edit originals and translations separately
- 🛠️ Anyone who wants to change activation settings for several entries at once
- ⚡ Anyone who needs a (reasonably) lightweight extension for a low-powered device

## ⚡ Quick start

Extensions menu to the left of the chat input → **Lorebook Manager** → choose a book → tap a lore title!<br />You can read and search in the standalone library without changing the World Info editor.

Looking for a particular lore entry?<br />
Enter a term in the shelf search field and press Enter.<br />
Inside a book, choose **Search**.

## 📖 How to use

### ① Choose whether to use only the library or change the World Info panel too

#### Display settings

If you only use the standalone library, keep the default editor and skip to ②.<br />For editing and translation, use the three settings tabs:

- **Translation:** language, connection profile, translation options and bulk translation.
- **Display:** editor mode, display options and standalone library.
- **Data:** backups, original file exports and data reset.

Tap the information icon beside a group title for help.

Extensions settings → Lorebook Manager → Display

- **Native SillyTavern editor:** keep the original editor and use the standalone library separately.
- **Integrated Lorebook Manager:** editing, translation and bulk editing on one screen.
- **Foldy integration:** when using Foldy.

You can open the library from the extensions menu in any mode.<br />
The original extension's editing, translation, token counting and backup tools are still available!

---

### ② Open the library and choose a book

Extensions menu to the left of the chat input → **Lorebook Manager**

<p align="left"><img src="assets/readme/notion-guide/en/shelf-mac.webp" alt="Open the library" width="480" /></p>

#### Search the library

Type a title, keyword or phrase in the shelf search field and press Enter or the magnifier.<br />
Inside a book, choose **Search** to open its search field.

Search the entire library or just the book you are reading.<br />
Saved translations are searchable too!

<details>
<summary>💡 Search scope</summary>

- Shelf magnifier: search original entries and saved translations across all books (up to 100 entry results).
- **Search** inside a book searches its original entries and saved translations.
- Typing alone does not start a search.<br />The shelf search stays available, and the in-book search can be closed with Esc.

</details>

#### Too many books to find the right one?

Tap the gear at the upper right of the shelf.

<p align="left"><img src="assets/readme/notion-guide/en/library-settings.webp" alt="Lorebook library settings" width="480" /></p>

- **Tags / categories:** show only the books you want.
- **Favorites:** mark a book in its tag panel to show it first.
- **Show only books linked to current character:** shows all books if none are linked.
- **Resume reading:** tap the book and entry title displayed on the shelf to return to the same entry.<br />Your reading position in a long entry is restored too.

---

### ③ Choose a reading format that suits each book (whatever you like!)

Open a book and choose a **reading format**!<br />Try Card file or People for Nexus, Memory for event records, and Encyclopedia for world lore. Change them to suit your taste.

#### 🗂️ Card file

<p align="left"><img src="assets/readme/notion-guide/en/reading-general.webp" alt="Card file" width="480" /></p>

Recommended for character settings, relationships, rules and individual records.

#### 📕 Memory

<p align="left"><img src="assets/readme/notion-guide/en/memory-format.webp" alt="Memory" width="480" /></p>

A format for reading memories as the story unfolds.<br />
(Memory also supports three separate reading modes!)

#### 🌍 Encyclopedia

<p align="left"><img src="assets/readme/notion-guide/en/reading-world.webp" alt="Encyclopedia" width="480" /></p>

A wiki-like way to read information about the world, such as places, organizations and history.

#### 👥 People

<p align="left"><img src="assets/readme/notion-guide/en/reading-people.webp" alt="People" width="480" /></p>

A contact-list-like format for character settings and NPC relationships.

Read any book in whichever format you prefer.<br />
Reading formats and sorting do not change the original lorebook data or injection order.

<details>
<summary>📑 Contents and sorting</summary>

- Display 5 / 10 / 20 entries at a time. Tap the page number to jump.
- Order↑/↓ sorts by the actual Order value; Title↑/↓ sorts by title.
- In Memory, Encyclopedia and People, use the arrow next to Contents to collapse the list.<br />The body stays in place!

</details>

#### Three memory reading modes

Shelf gear → Memory reading view: choose Timeline, Continuous or Page by page.

**Timeline (default)**

<p align="left"><img src="assets/readme/notion-guide/en/memory-timeline-detail.webp" alt="Timeline records and full-entry reading" width="480" /></p>

Quickly scan dates, titles and body previews.<br />
Dates are shown when recognized in the body or title.<br />
The reader does not automatically sort by date.

**Continuous**

<p align="left"><img src="assets/readme/notion-guide/en/memory-continuous.webp" alt="Continuous memory" width="480" /></p>

Read the full text of consecutive events.

**Page by page**

<p align="left"><img src="assets/readme/notion-guide/en/memory-page.webp" alt="Page-by-page reading" width="480" /></p>

Turn pages as if reading a diary.

<details>
<summary>💡 How to use memory reading modes</summary>

Timeline and Continuous use the count and sort controls next to Contents, and load more entries in batches of 5 / 10 / 20.<br />
In Timeline, tap **Read full entry** to expand the full body right there.<br />
Tap **Collapse full entry** to return to the preview.<br />
Your preferred default view is remembered.

</details>

#### Read and edit originals and translations

<p align="left"><img src="assets/readme/notion-guide/en/library-reader.webp" alt="Read the original and saved translation" width="480" /></p>

<p align="left"><img src="assets/readme/notion-guide/en/library-reader-menu.webp" alt="Entry actions" width="480" /></p>

1. Select an entry in a book to read its original or saved translation. If none exists, **View translation** asks for confirmation inside the reader. **AI translation** translates the body, title and primary/secondary keywords into the shared translation store; activation keys remain unchanged.
2. The **... menu** lets you edit, translate, open the corresponding World Info entry or add a reference image.<br />For many entries at once, use bulk translation in the extension settings!
3. **Open lorebook editor** takes you directly to the corresponding entry in the SillyTavern World Info editor.

If the original editor cannot show the entry, clear its search filters.<br />
Foldy uses its own page navigation.

---

### ④ Decorate your lore library!

Shelf gear → **Theme**<br />
The same book feels different in each theme!<br />
Choose the theme in the gear settings, just below the minimized button size slider.

The window title bar (minimize, settings, close) stays fixed.<br />
The book title, search, contents, body and page controls scroll together below it.<br />
BlackBerry stays within a maximum width of 350px, while the other shelves adapt to the available width.

#### 🍎 MacBook

**Bookshelf**

<p align="left"><img src="assets/readme/notion-guide/en/theme-mac-shelf.webp" alt="MacBook bookshelf" width="480" /></p>

**When a book is open**

<p align="left"><img src="assets/readme/notion-guide/en/theme-mac-reader.webp" alt="MacBook reader" width="480" /></p>

#### 🌙 BlackBerry

**Bookshelf**

<p align="left"><img src="assets/readme/notion-guide/en/shelf-blackberry.webp" alt="BlackBerry bookshelf" width="480" /></p>

**When a book is open**

<p align="left"><img src="assets/readme/notion-guide/en/theme-blackberry.webp" alt="BlackBerry reader" width="480" /></p>

#### 📖 E-book Library

**Bookshelf**

<p align="left"><img src="assets/readme/notion-guide/en/shelf-ebook.webp" alt="E-book Library bookshelf" width="480" /></p>

**When a book is open**

<p align="left"><img src="assets/readme/notion-guide/en/theme-ebook.webp" alt="E-book Library reader" width="480" /></p>

#### 🕰️ Classic Archive

**Bookshelf**

<p align="left"><img src="assets/readme/notion-guide/en/shelf-antique.webp" alt="Classic Archive bookshelf" width="480" /></p>

**When a book is open**

<p align="left"><img src="assets/readme/notion-guide/en/theme-antique.webp" alt="Classic Archive reader" width="480" /></p>

Themes and reading formats are independent.<br />
All four reading formats are available in every theme.

#### Make it fit your screen

- Bookshelf rows: 1 / 2 / 3.
- Drag the header to move the window; drag the bottom-right corner to resize it.
- Minimize (-): collapse the library to a theme-specific button.<br />Drag the button to move it, and tap it to reopen the library at that position within the screen.<br />Minimize again to return to the original button position!
- Minimized button size: adjust the seven-step slider in the library's own gear settings.
- Reloading the same tab restores an open library as a small button.<br />Close (X) exits completely!
- E-book Library covers: right-click or long-press to select an image.

**Minimized icons**

<p align="left"><img src="assets/readme/notion-guide/en/minimized-launchers.svg" alt="Minimized buttons for the four themes" width="480" /></p>

<details>
<summary>💡 Desktop and mobile window positions are remembered separately</summary>

The library distinguishes narrow and wide layouts at 760px.<br />
It remembers the last manually dragged position and size for each layout and restores them within the screen.<br />
Automatic adjustments caused by screen size or the mobile keyboard are not saved.

</details>

---

### ⑤ Translation, bulk editing and token statistics (tokens are for control freaks)

#### Want to read lore in a different language?

Extensions settings → Lorebook Manager → **Translation**

<p align="left"><img src="assets/readme/notion-guide/en/translation-settings.webp" alt="Translation settings" width="480" /></p>

- Choose the source and translation languages.
- Choose a dedicated AI connection profile or Google Translate.
- Choose which fields to translate: body, title and trigger keywords.
- **Translate when opening an entry:** enable this if you want to translate lore as you read.
- **Retranslate when the original changes:** enable this to update translations when editing and saving originals in Lorebook Manager. This can trigger translation requests.
- **Sync edits to translation back to original:** enable only if edits to translations should change the original lore.

The standalone library applies both synchronization options when you save an edit. Enable both for two-way updates; failed automatic translations keep your saved edit.

> **Translated titles and keywords are for reading.**
>
> Actual trigger keywords remain unchanged.<br />
> Enable **Sync edits to translation back to original** only if you also want to change the original.

<details>
<summary>🌐 Translation details</summary>

- AI output token limit: 512~65,536.
- Test connection: check the selected profile.
- Additional AI translation instructions: style, names and terminology.
- Language badges: switch the configured original and translation language direction.
- Translation display: show the saved translation instead of the original when available.
- AI editing and keyword suggestions need an AI profile.<br />This also applies when using Google Translate.
- AI editing supports selected text or an instruction without selection. Unselected edits and suspected repeated context require preview approval. In the standalone library, AI editing changes the draft only; Save applies it through the existing synchronization settings.

</details>

#### Bulk lorebook translation

In the Translation tab, select **Bulk translate lorebooks**.<br />
Choose the books and translate untranslated entries only or all entries.<br />
Progress appears below the button. Tap the button again to cancel.

New AI translations, edits and keyword suggestions use AI requests.<br />
Eligible short entries are grouped in bulk AI translation.<br />
Cost depends on the AI provider and content.

#### Integrated editor display options

Extensions settings → Lorebook Manager → Display → **Integrated editor display options**

<p align="left"><img src="assets/readme/notion-guide/en/integrated-display.webp" alt="Integrated editor display options" width="480" /></p>

Shared across desktop and mobile.
- **Show only the selected character's lorebooks:** the World Info editor picker lists the primary and additional linked books on PC and mobile. Turn it off to see all books; actual links are unchanged.

- **Activation icons:** shown beside the entry title.
- **Token statistics:** total, constant, selective and vectorized tokens and entry counts.
- **Entry filters:** all / constant / keyword / vector.
- **Bulk edit:** change position, depth, order, probability and activation settings for multiple entries, or translate/delete them.

> Check your selection before deleting.
>
> These statistics describe saved lorebooks.<br />
> For the estimated token count of lore verified as inserted in the current reply, use WorldInfo Info's inserted-lore token total or Lore Insight.

---

### ⑥ Back up lorebooks and translations

> **Does exporting the original lorebook also save its translations? No!**
>
> Original JSON ZIP export and backups containing translations are separate.<br />
> Back up precious translation records separately.<br />
> I'm more of a "just translate it again and call it a day" person, though.

Extensions settings → Lorebook Manager → **Data**

<p align="left"><img src="assets/readme/notion-guide/en/data-settings.webp" alt="Data settings: backups, original file exports and reset" width="480" /></p>

Choose the action you need in Data.<br />Export originals if you only need lorebook JSONs. Use backup to preserve translations as well. Reset is not an update function.<br />The saved backup list loads when you open the Data tab.

#### Back up

- Back up now: save the currently selected book.
- Automatic backup: when opening a book, after three minutes without further edits, or after 30 minutes of continuous editing (off by default).<br />Identical content is not backed up twice.
- Import / export all backups: transfer browser-local backups as JSON.

The browser retains the latest 20 backups across all books combined.

#### Restore

- Restore to the current book: create a safety backup immediately before restoring.
- Restore to a book under a new name.
- Export individual backups as JSON.

#### Export originals only

Export selected lorebooks / Export all lorebooks → ZIP of the original JSON files.

<details>
<summary>💾 Where are translation records stored?</summary>

Translations are stored in separate JSON files in the server's user directory, rather than in `settings.json`.

- `data/default-user/user/files/` (depends on the actual user)
- `lore-manager-translation-*.json`
- `lore-manager-translation-index-v1.json`
- Related archives / recovery files

</details>

> **Reset is not an update button!**
>
> Reset translations clears translation records.<br />
> Reset backups clears the backups stored in that browser.<br />
> Reset all data clears extension settings, translations, backups and cache.<br />
> Original lorebooks are kept, but recovery records may be lost.<br />
> Do not reset data to update the extension.

<details>
<summary>⚡ How Lorebook Manager (Sloth) stays lightweight</summary>

Existing translations are archived and verified before migration to separate JSON files.<br />
Saving settings does not repeatedly process every translation.<br />
The library reads books on demand and displays lists in pages.<br />
The native editor reuses up to two eligible recently visited pages.<br />
Actual improvements vary by device.

</details>

## 🧩 Works well with

### [WorldInfo Info (Sloth)](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo)

Use the floating book button in the chat to inspect **lore verified as inserted in the current reply and its recorded activation reasons**.<br />
Lore Insight shows estimated tokens by book and confirmed exclusion reasons.

**How does it work with Lorebook Manager?**<br />
Enable WorldInfo Info's library link to open the exact entry in the standalone library when clicking a verified inserted lore entry.

### [Memory Books (Sloth)](https://github.com/AmbasaS2/SillyTavern-MemoryBooks)

Collects memories in **two lorebooks: Nexus and Memory**.<br />
Optimized for sloths.

**How does it work with Lorebook Manager?**<br />
Read saved events in Memory mode and relationships or current state in Card file or People.<br />
Read your saved memories like books.

### [Lorebook Ordering (Sloth)](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering)

Manage **lorebook input budgets** by setting book priorities and other options.<br />
With Jev, **Jev can judge relevance and select entries for injection**.

**How does it work with Lorebook Manager?**<br />
Lorebook Ordering manages what memories are injected; Lorebook Manager reads and manages what is stored.

[Four-extension integration guide](docs/four-extensions-guide.md)

All integrations are **optional**. Lorebook Manager works on its own!

<details>
<summary>Joint stability evidence and limits (2026-11-30)</summary>

**Tested together (2026-11-30):** SillyTavern 1.19.1 / Chromium (desktop and 390px mobile width), Lorebook Manager 1.4.85-ambasa.104, STLO 2.2.4-ambasa.13, WorldInfo Info 1.7.1-ambasa.22. [Joint stability evidence and limits](docs/sloth-suite-stability-20261130.md). The STLO and Manager checkpoint version commits follow the verified runtime fixes. The tests use deterministic provider/vector fixtures, not live services. Real-device Safari/Termux and cross-device atomic writes are not certified; avoid simultaneous edits of the same book in separate tabs or devices.

</details>

## Credits and license

Original project: **로어북 매니저 / Lorebook Manager**
Original author and copyright: see the preserved [NOTICE](NOTICE).
Original source: [Lorebook Manager](https://github.com/foreverharibo-boop/lore-manager)

This fork is maintained by AmbasaS2 with the original author's permission. Thank you to the original author for sharing the extension and allowing me to adapt it.

Licensed under **AGPL-3.0-only**. See [LICENSE](LICENSE) and [NOTICE](NOTICE). The original README is preserved in [docs/UPSTREAM_README.md](docs/UPSTREAM_README.md), and changes to this fork are recorded in [AMBASA_FORK_NOTES.md](AMBASA_FORK_NOTES.md). The original author's request to keep public forks accessible is a voluntary request; applicable AGPL obligations remain unchanged.

---

> 🐞 If you encounter an error, open **Debug logs** at the bottom of Data management, copy the log and send it to me.

<a id="korean"></a>
<a id="-로어북-매니저"></a>

# 🦦 게으름뱅이 로어북 매니저

## 로어북 매니저: 게으름뱅이 설치하기

[GitHub 다운로드](https://github.com/AmbasaS2/lore-manager)

```txt
https://github.com/AmbasaS2/lore-manager
```

기존 로어북 매니저와 동시에 실행하지 마세요!<br />설정과 번역 기록을 백업한 뒤 코드만 교체해 주세요.<br />(기존 로북매를 삭제하면 모든 번역문과 설정이 삭제됩니다!)

## 이 확장, 누가 쓰면 좋을까? ✍️(◔◡◔)

- 📖 로어북을 읽으려고 복잡한 월드 인포 탭을 열기 싫은 사람
- 🔍 어디에 저장했는지 모르는 기억을 제목, 키워드, 본문으로 찾고 싶은 사람 (원문+저장 번역 검색 가능!)
- ⭐ 책이 너무 많아서 현재 캐릭터에 연결된 로어북만 보고 싶은 사람
- 📖 읽던 책을 이어 읽거나 필터, 태그, 즐겨찾기가 필요한 사람
- 🎨 각각의 로어북을 형식에 맞는 테마로 읽고 싶은 사람
- 🌐 본문, 제목, 호출 키워드를 번역하고 여러 책을 일괄 번역하거나 원문과 번역문을 따로 수정하고 싶은 사람
- 🛠️ 여러 항목의 발동 조건을 한꺼번에 바꾸고 싶은 사람
- ⚡ 저사양 기기에 (나름) 최적화된 가벼운 확장이 필요한 사람

## ⚡ 간단 사용 설명

입력창 왼쪽 확장 메뉴 → <b>로어북 매니저</b> → 읽고 싶은 책 선택 → 원하는 로어 제목 누르기!<br />
독립 서재로 읽고 검색하기만 할 거라면 월드 인포 화면은 바꾸지 않아도 됩니다.

찾고 싶은 로어가 있다면?<br />서재 검색칸에 단어를 입력하고 Enter를 누르세요.<br />책 안에서는 <b>검색</b>을 누릅니다.

## 📖 사용 설명서

### ① 독립 서재만 쓸지, 월드인포 탭 자체도 바꿀지 정하기

#### 화면 설정

독립 서재만 사용한다면 기본 화면 설정을 유지하고 ②로 넘어가셔도 됩니다!<br />
편집이나 번역까지 사용하고 싶다면 확장 설정의 세 탭을 이용하세요.

- <b>번역:</b> 언어, 연결 프로필, 번역 옵션, 일괄 번역
- <b>화면:</b> 편집 화면 모드, 표시 옵션, 독립 서재
- <b>데이터:</b> 백업, 원본 파일 내보내기, 데이터 초기화

각 영역의 ⓘ를 누르면 도움말을 볼 수 있어요.

확장 관리 → 로어북 매니저 → 화면

- <b>실리태번 기본 화면:</b> 원래 편집창 그대로, 독립 서재만 따로 사용
- <b>로어북 매니저 통합 화면:</b> 편집, 번역, 일괄 편집을 한 화면에서
- <b>Foldy 연동 화면:</b> Foldy를 함께 사용하는 경우

어느 방식이든 확장 메뉴에서 서재를 열 수 있습니다.<br />원작의 편집, 번역, 토큰 계산, 백업 기능도 사용할 수 있어요!

---

### ② 서재 열고 책 고르기

입력창 왼쪽 확장 메뉴 → <b>로어북 매니저</b>

<p align="left"><img src="assets/readme/notion-guide/ko/shelf-mac.webp" alt="shelf-mac" width="480" /></p>

#### 서가에서 검색하기

서재 검색창에 제목, 키워드 또는 본문의 단어를 입력하고 돋보기나 Enter를 누르세요.<br />책 안에서는 <b>검색</b>을 눌러 검색창을 엽니다.

서재 전체에서 찾거나 읽고 있는 책 안에서만 찾을 수 있습니다.<br />저장된 번역도 검색 가능!

<details>
<summary>💡 검색 범위?</summary>

- 서가 돋보기: 전체 책의 원문+저장 번역 검색 (최대 100개 항목)
- 책 안 <b>검색</b> 버튼은 현재 책의 원문과 저장 번역에서 검색합니다.
- 입력 중 자동 검색하지 않습니다.<br />서재 검색창은 유지되며 책 내부 검색창은 Esc로 닫을 수 있습니다.
</details>

#### 책이 많아서 찾기 힘들다면?

서가 오른쪽 위 톱니바퀴를 눌러 보세요.

<p align="left"><img src="assets/readme/notion-guide/ko/library-settings.webp" alt="로어북 서재 설정 확대" width="480" /></p>

- <b>태그/분류:</b> 원하는 책만 모아 보기
- <b>즐겨찾기:</b> 책의 태그 패널에서 지정하면 위쪽에 표시
- <b>현재 캐릭터에 연결된 로어북만 보기:</b> 연결된 책이 없다면 전체 표시
- <b>이어 읽기:</b> 서재에 표시된 책과 항목 제목을 누르면 같은 항목으로 돌아갑니다.<br />긴 항목에서는 읽던 본문 위치도 복원합니다.

---

### ③ 책마다 어울리는 읽기 방식 선택하기 (취향대로!)

책을 열고 <b>보기 방식</b> 메뉴에서 골라 주세요!<br />
Nexus는 카드파일이나 인물록, Memory는 메모리, 세계관은 백과사전으로 시작해 보세요. 취향에 맞게 바꿔도 됩니다.

#### 🗂️ 카드파일

<p align="left"><img src="assets/readme/notion-guide/ko/reading-general.webp" alt="reading-general" width="480" /></p>

캐릭터 설정, 관계, 규칙, 개별 기록을 읽기에 추천하는 방식입니다.

#### 📕 메모리

<p align="left"><img src="assets/readme/notion-guide/ko/memory-format.webp" alt="memory-format" width="480" /></p>

기억을 시간의 흐름에 따라 읽기 좋은 방식입니다.<br />(메모리는 별도로 3가지 보기 방식을 지원합니다!)

#### 🌍 백과사전

<p align="left"><img src="assets/readme/notion-guide/ko/reading-world.webp" alt="reading-world" width="480" /></p>

장소, 조직, 역사 등 세계관 정보를 위키처럼 읽기 좋은 방식입니다.

#### 👥 인물록

<p align="left"><img src="assets/readme/notion-guide/ko/reading-people.webp" alt="reading-people" width="480" /></p>

인물 설정과 주변 NPC의 관계를 연락처처럼 정리해서 읽기 좋은 방식입니다.

어떤 책이든 원하는 방식으로 읽으면 됩니다.<br />읽기 방식과 정렬은 실제 로어북 데이터나 주입 순서를 바꾸지 않습니다.

<details>
<summary>📑 목차와 정렬 사용법</summary>

- 5/10/20개씩 표시. 페이지 번호를 눌러 이동
- Order↑/↓는 실제 순서값, 제목↑/↓는 제목 기준 정렬
- 메모리, 백과사전, 인물록에서는 목차 제목의 화살표로 목차를 접을 수 있습니다.<br />본문은 그대로 유지!
</details>

#### 메모리 보기 방식 세 가지

서가 톱니바퀴 → 메모리 보기 방식에서 타임라인, 연속 기록장, 페이지 넘김을 고르세요.

<b>타임라인 (기본)</b>

<p align="left"><img src="assets/readme/notion-guide/ko/memory-timeline-detail.webp" alt="타임라인 기록과 전문 읽기 확대" width="480" /></p>

날짜와 제목, 본문 미리보기만 빠르게 훑어봅니다.<br />날짜는 본문이나 제목에서 인식할 수 있을 때 표시됩니다.<br />날짜순으로 자동 정렬하지는 않습니다.

<b>연속 기록장</b>

<p align="left"><img src="assets/readme/notion-guide/ko/memory-continuous.webp" alt="memory-continuous" width="480" /></p>

사건의 본문 전문을 이어 읽습니다.

<b>페이지 넘김</b>

<p align="left"><img src="assets/readme/notion-guide/ko/memory-page.webp" alt="memory-page" width="480" /></p>

일기장을 펼치듯 한 페이지씩 넘기며 읽습니다.

<details>
<summary>💡 메모리 보기 조작법</summary>

타임라인과 연속 기록장은 목차 옆 표시 개수와 정렬을 사용하며 5/10/20개씩 더 볼 수 있습니다.<br />타임라인에서 <b>전문 읽기</b>를 누르면 그 자리에서 본문 전문이 펼쳐집니다.<br /><b>전문 접기</b>를 누르면 다시 미리보기로 돌아옵니다.<br />선택한 기본 보기를 기억합니다.
</details>

#### 원문과 번역문 읽기/수정하기

<p align="left"><img src="assets/readme/notion-guide/ko/library-reader.webp" alt="원문 보기 버튼과 항목 본문 확대" width="480" /></p>

<p align="left"><img src="assets/readme/notion-guide/ko/library-reader-menu.webp" alt="항목의 ... 메뉴 열기" width="480" /></p>

1. 책 안에서 항목을 누르면 원문 또는 저장 번역을 읽을 수 있습니다. 번역문이 없으면 **번역 보기**에서 서재 내부 확인창을 띄웁니다. **AI 번역**은 본문·제목·주/보조 키워드를 공용 번역 저장소에 저장하며, 실제 호출 키워드는 변경하지 않습니다.
2. <b>... 메뉴</b>에서 수정, 번역, 월드 인포의 해당 항목 열기, 참고 이미지 추가 등을 할 수 있습니다.<br />여러 로어를 한꺼번에 번역하려면 확장 관리의 일괄 번역 기능을 사용해 주세요!
3. 로어북 바로가기를 누르면 실리태번 월드 인포 편집기의 해당 로어로 바로 이동합니다.

원본 편집기에서 항목이 보이지 않으면 검색 필터를 해제하세요.<br />Foldy의 페이지 이동은 Foldy 기능을 따릅니다.

---

### ④ 로어북 서재 꾸미기 로꾸!

서가의 톱니바퀴 → <b>테마</b> 선택<br />같은 책도 분위기가 달라집니다!<br />테마는 톱니바퀴 설정의 최소화 버튼 크기 바로 아래에서 선택합니다.

창 제목줄(최소화, 설정, 닫기)은 고정됩니다.<br />그 아래 책 제목, 검색, 목차, 본문, 페이지 이동은 함께 스크롤됩니다.<br />블랙베리 기기는 최대 350px를 유지하며 다른 서재는 사용할 수 있는 화면 너비에 맞춰 배치됩니다.

#### 🍎 맥북

<b>서가 화면</b>

<p align="left"><img src="assets/readme/notion-guide/ko/theme-mac-shelf.webp" alt="theme-mac-shelf" width="480" /></p>

<b>책을 열었을 때</b>

<p align="left"><img src="assets/readme/notion-guide/ko/theme-mac-reader.webp" alt="theme-mac-reader" width="480" /></p>

#### 🌙 블랙베리

<b>서가 화면</b>

<p align="left"><img src="assets/readme/notion-guide/ko/shelf-blackberry.webp" alt="shelf-blackberry" width="480" /></p>

<b>책을 열었을 때</b>

<p align="left"><img src="assets/readme/notion-guide/ko/theme-blackberry.webp" alt="theme-blackberry" width="480" /></p>

#### 📖 E북 서재

<b>서가 화면</b>

<p align="left"><img src="assets/readme/notion-guide/ko/shelf-ebook.webp" alt="shelf-ebook" width="480" /></p>

<b>책을 열었을 때</b>

<p align="left"><img src="assets/readme/notion-guide/ko/theme-ebook.webp" alt="theme-ebook" width="480" /></p>

#### 🕰️ 클래식 아카이브

<b>서가 화면</b>

<p align="left"><img src="assets/readme/notion-guide/ko/shelf-antique.webp" alt="shelf-antique" width="480" /></p>

<b>책을 열었을 때</b>

<p align="left"><img src="assets/readme/notion-guide/ko/theme-antique.webp" alt="theme-antique" width="480" /></p>

테마와 보기 방식은 별개입니다. <br />모든 테마에서 네 가지 읽기 방식을 골라 쓸 수 있습니다.

#### 내 화면에 맞게

- 서가 표시 줄 수: 1 / 2 / 3줄
- 상단을 끌어 위치 이동, 우측 하단 모서리를 끌어 크기 조절
- 최소화(-): 테마마다 다른 작은 버튼으로 접기.<br />버튼을 끌어 위치를 옮기고 누르면 해당 위치를 기준으로 서재가 화면 안에 펼쳐집니다.<br />다시 접으면 원래 버튼 위치로 복귀!
- 최소화 버튼 크기: 서재 자체 톱니바퀴 설정에서 7단계 슬라이더로 조절
- 같은 탭을 새로고침하면 열려 있던 서재는 작은 버튼으로 복원됩니다.<br />닫기(X)는 완전히 종료!
- E북 서재 표지: 우클릭 또는 꾹 눌러 이미지 지정

<b>최소화 아이콘 이미지</b>

<p align="left"><img src="assets/readme/notion-guide/ko/minimized-launchers.svg" alt="minimized-launchers" width="480" /></p>
<details>
<summary>💡 PC와 모바일의 창 위치를 따로 기억합니다</summary>

760px 기준으로 좁은 화면과 넓은 화면을 구분합니다.<br />마지막으로 직접 드래그한 위치와 크기를 각각 기억하고 화면 안에서 복원해요.<br />화면 크기나 모바일 키보드 때문에 자동으로 조정된 위치는 저장하지 않습니다.
</details>

---

### ⑤ 번역, 일괄 편집, 토큰 통계 (토큰은 통제광 전용 기능)

#### 영어로 저장된 로어를 한글로 읽고 싶다면?

확장 관리 → 로어북 매니저 → <b>번역</b>

<p align="left"><img src="assets/readme/notion-guide/ko/translation-settings.webp" alt="translation-settings" width="480" /></p>

- 원문 언어와 번역 언어 선택
- AI 전용 연결 프로필 또는 구글 번역 선택
- 본문, 제목, 호출 키워드 중 번역할 대상 선택
- <b>항목 열 때 자동 번역:</b> 로어를 읽으면서 번역하고 싶을 때 켜세요.
- <b>원문 변경 시 재번역:</b> 로어북 매니저에서 원문을 수정하고 저장할 때 번역도 갱신하고 싶다면 켜세요. 자동 번역 요청이 생길 수 있습니다.
- <b>번역 수정 시 원문 자동 반영:</b> 번역문을 고칠 때 실제 원문도 바꾸고 싶은 경우에만 켜세요.

독립 서재에서 수정하고 저장할 때도 재번역과 원문 자동 반영 설정을 적용합니다. 두 기능을 모두 켜면 양방향으로 갱신돼요. 자동 번역에 실패해도 직접 저장한 수정 내용은 유지합니다.

> <b>번역 제목과 키워드는 읽기용입니다.</b>
>
> 번역된 제목이나 키워드를 읽는 것만으로 실제 호출 키워드가 바뀌지는 않아요.<br />원문은 그대로 두고 읽기만 하고 싶다면 원문 자동 반영을 꺼 두세요.

<details>
<summary>🌐 번역 세부 설정</summary>

- AI 출력 토큰 한도: 512\~65,536
- 연결 테스트: 선택한 프로필 확인
- AI 번역 추가 지시: 문체, 고유명사, 용어 표기
- 언어 배지: 설정한 원문과 번역 언어의 방향 변경
- 번역본 표시: 저장 번역이 있으면 원문 대신 표시
- AI 수정과 키워드 추천은 AI 프로필이 필요합니다. <br />구글 번역을 사용할 때도 마찬가지입니다.
- AI 수정은 드래그 선택 또는 지시문만으로 할 수 있습니다. 선택 없이 수정하거나 주변 문장 중복이 의심되면 미리보기를 확인합니다. 독립서재에서는 편집 초안만 변경하며 저장 버튼을 누르면 기존 자동 연동 설정에 따라 반영됩니다.
</details>

#### 로어북 일괄 번역

번역 탭에서 <b>로어북 일괄 번역</b>을 누르세요.<br />여러 책의 미번역 항목 또는 전체 항목을 선택할 수 있습니다.<br />버튼 아래에서 진행 상황을 확인하고, 다시 누르면 취소할 수 있어요.

새 AI 번역, 수정, 키워드 추천에는 AI 요청이 사용됩니다.<br />조건에 맞는 짧은 항목은 일괄 AI 번역 시 묶어서 처리합니다.<br />비용은 AI 제공자와 내용에 따라 달라집니다.

#### 통합 화면 표시 옵션

확장 관리 → 로어북 매니저 → 화면 → <b>통합 화면 표시 옵션</b>

<p align="left"><img src="assets/readme/notion-guide/ko/integrated-display.webp" alt="integrated-display" width="480" /></p>

PC와 모바일 공통입니다.
- <b>선택 캐릭터의 로어북만 표시:</b> PC와 모바일 편집용 선택창에서 기본 및 추가 연결 로어북만 표시합니다. 끄면 전체 목록을 볼 수 있으며 실제 연결은 바뀌지 않습니다.

- <b>발동 방식 아이콘:</b> 제목 옆에 표시
- <b>토큰 통계:</b> 전체/상시/선택/벡터화 토큰과 항목 수
- <b>항목 필터:</b> 전체 / 상시 / 키워드 / 벡터
- <b>일괄 편집:</b> 여러 항목의 위치, 깊이, 순서, 확률, 발동 설정 등을 변경하거나 번역/삭제

> 삭제하기 전에 선택 범위를 확인하세요.
>
> 여기서 보는 토큰은 저장된 로어북의 분량입니다.<br />이번 답변에 실제 주입된 것으로 확인된 로어의 추정 토큰 수는 월드인포인포의 주입 로어 토큰 합계 또는 로어 인사이트에서 확인해 주세요.

---

### ⑥ 로어북과 번역 백업하기

> <b>원본 로어북만 내보내면 번역도 저장될까요? 아니요!</b>
>
> 원본 로어북 JSON ZIP 내보내기와 번역 포함 백업은 별개입니다.<br />소중한 번역 기록은 별도로 백업하셔야 합니다.<br />저는 재번역하면 장땡이라 생각하는 편이긴 합니다.

확장 관리 → 로어북 매니저 → <b>데이터</b>

<p align="left"><img src="assets/readme/notion-guide/ko/data-settings.webp" alt="데이터 탭의 백업, 원본 파일 내보내기, 초기화" width="480" /></p>

데이터 탭에서 원하는 작업을 골라 주세요.<br />
원문만 필요한 경우에는 원본 파일 내보내기, 번역도 보존하려면 백업을 이용하세요. 초기화는 업데이트할 때 쓰는 기능이 아닙니다.<br />
저장된 백업 목록은 데이터 탭을 열 때 불러옵니다.

#### 백업하기

- 지금 백업: 현재 선택한 책 저장
- 자동 백업: 책을 열 때, 수정 후 3분 동안 추가 수정이 없을 때 또는 30분 동안 계속 수정했을 때 저장 (기본 꺼짐).<br />내용이 같으면 중복 백업하지 않습니다.
- 가져오기 / 전체 백업 내보내기: 브라우저 보관본을 JSON으로 이동

브라우저의 전체 책을 합쳐 최근 20개를 보관합니다.

#### 복원하기

- 현재 책으로 복원: 복원 직전 안전 백업 생성
- 새 이름의 책으로 복원
- 개별 JSON 내보내기

#### 원본 파일만 내보내기

여러 로어북 선택 내보내기 / 모든 로어북 내보내기 → 원본 JSON ZIP

<details>
<summary>💾 번역 기록 파일은 어디에 있나요?</summary>

번역은 settings.json이 아니라 서버 사용자 폴더의 별도 JSON에 저장됩니다.

- <code>data/default-user/user/files/</code> (실제 사용자에 따라 다름)
- <code>lore-manager-translation-*.json</code>
- <code>lore-manager-translation-index-v1.json</code>
- 관련 보관/복구 파일
</details>

> <b>초기화 버튼은 업데이트 버튼이 아닙니다!</b>
>
> 번역본 초기화는 번역 기록을 삭제합니다.<br />백업 초기화는 해당 브라우저 보관본을 삭제합니다.<br />전체 데이터 초기화는 확장 설정, 번역, 백업, 캐시를 삭제합니다.<br />로어북 원문은 유지되지만 복구할 기록이 사라질 수 있어요.<br />업데이트를 위해 초기화를 누르지 마세요.

<details>
<summary>⚡ 게으름뱅이 로어북 매니저가 성능을 가볍게 유지하는 방식</summary>

번역은 기존 기록을 보관하고 검증한 뒤 별도 JSON으로 이전합니다.<br />설정을 저장할 때 전체 번역을 반복 처리하지 않습니다.<br />서재는 필요한 책만 읽고 목록을 페이지 단위로 표시합니다.<br />기본 편집 화면은 조건에 맞는 최근 방문 페이지를 최대 두 개 재사용합니다.<br />실제 개선 폭은 기기마다 달라요.
</details>

## 🧩 함께 쓰면 좋은 확장

[게으름뱅이 월드인포인포 WorldInfo Info (Sloth)](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo#korean)

채팅 화면에 떠 있는 책 버튼으로 <b>이번 답변에 실제로 주입된 로어와 발동 이유</b>를 확인하는 확장입니다.<br />로어 인사이트에서는 로어북별 토큰과 확인된 제외 이유도 볼 수 있습니다.

<b>게으름뱅이 로어북 매니저와 어떤 호환?</b><br />월드인포인포의 <b>로어북 서가 연동</b>을 켜면 주입이 확인된 로어를 눌렀을 때 독립 서재의 해당 책의 항목이 바로 열립니다.

[게으름뱅이 메모리북 Memory Books (Sloth)](https://github.com/AmbasaS2/SillyTavern-MemoryBooks#korean)

넥서스와 메모리, <b>두 가지 로어북으로 나눠 기억을 수집하는 확장</b>입니다.<br />게으른 사람에게 최적화되어 있습니다.

<b>게으름뱅이 로어북 매니저와 어떤 호환?</b><br />저장된 사건은 메모리 보기로, 관계와 현재 상태는 카드파일이나 인물록으로 읽어 보세요.<br />저장된 내용을 책처럼 열람할 수 있습니다.

[게으름뱅이 로어북 예산 관리기 Lorebook Ordering (Sloth)](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering#korean)

각 로어북의 중요도 등을 설정해 <b>로어북 인풋 예산을 관리하는 확장</b>입니다.<br />Jev 기능을 사용하면 <b>Jev가 직접 중요도를 판단해 주입</b>할 수도 있습니다.

<b>게으름뱅이 로어북 매니저와 어떤 호환?</b><br />어떤 기억을 주입할지는 예산 관리기가, 저장된 내용을 읽고 관리하는 일은 로어북 매니저가 담당합니다.

[게으름뱅이 기억 확장 프로그램 4종 연동 사용설명서](docs/four-extensions-guide.md#한국어-안내)

다만 모든 연동은 <b>선택 사항</b>이며, 로어북 매니저는 단독으로도 사용할 수 있습니다!

---

#### 📋 원작 및 라이선스

[원작 저장소](https://github.com/foreverharibo-boop/lore-manager) / [AGPL-3.0 라이선스](https://github.com/AmbasaS2/lore-manager/blob/main/LICENSE)

Copyright © 2026 AmbasaS2<br />Licensed under the GNU Affero General Public License v3.0 only.

---

<details>
<summary>통합 검증 기록 및 한계 (2026-11-30)</summary>

**함께 검증한 버전 (2026-11-30):** 실리태번 1.19.1 / Chromium (PC 및 모바일 폭 390px), 로어북 매니저 1.4.85-ambasa.104, STLO 2.2.4-ambasa.13, 월드인포인포 1.7.1-ambasa.22. [통합 안정성 검증과 한계](docs/sloth-suite-stability-20261130.md)를 참고하세요. STLO와 매니저의 버전 표기 갱신은 검증한 기능 수정 이후에 이루어졌습니다. 모의 AI 및 벡터 응답으로 검증했으며 실제 Safari/Termux, 기기 간 동시 저장은 보장하지 않습니다. 별도 탭이나 기기에서 같은 로어북을 동시에 편집하는 것은 피하세요.

</details>

## 원작자 및 라이선스

- 원작: **로어북 매니저**
- 원작자 및 저작권: 원작자님 ([NOTICE](NOTICE)의 기존 저작권 고지 참조)
- 원작 저장소: [로어북 매니저](https://github.com/foreverharibo-boop/lore-manager)
- 포크 관리: AmbasaS2

이 확장의 기반을 만들어 공개해 주시고 수정과 공개를 허락해 주신 원작자님께 감사드립니다.

**AGPL-3.0-only** 라이선스를 따릅니다. [LICENSE](LICENSE)와 [NOTICE](NOTICE)를 확인해 주세요. [원작 README](docs/UPSTREAM_README.md)는 원문 그대로 보존했으며, 포크의 수정 이력은 [AMBASA_FORK_NOTES.md](AMBASA_FORK_NOTES.md)에 기록되어 있습니다. 공개 포크 유지에 관한 원작자의 요청은 자발적인 요청이며 AGPL의 의무는 그대로 적용됩니다.

> 🐞 오류가 생기면 데이터 관리 맨 아래의 **디버그 로그** 버튼에서 로그를 복사해 제보해 주세요.
