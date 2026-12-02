# 🦦 Lorebook Manager (Sloth)

A fork of **[Lorebook Manager (로어북 매니저)](https://github.com/foreverharibo-boop/lore-manager)** for SillyTavern, made with the original author's permission.

The original extension provides the foundation for lorebook editing, translation, token statistics and backups. This fork retains that foundation and adds an independent reading library, alternative display modes and changes suited to my own resource-constrained setup.

**Current version:** 1.4.85-ambasa.111 · Based on upstream 1.4.85

[한국어 안내 ↓](#korean) · [Four-extension guide / 4종 연동 설명서](docs/four-extensions-guide.md) · [Original project](https://github.com/foreverharibo-boop/lore-manager) · [Upstream documentation](docs/UPSTREAM_README.md) · [Fork development notes](AMBASA_FORK_NOTES.md)


**One extension, two ways to use it.** Keep SillyTavern's native editor if you only want the independent library. Use the integrated editor if you also want the original batch-editing and translation tools.

## Installation

1. Back up your SillyTavern data, settings and translations, particularly when switching from the original.
2. Open SillyTavern's extension installer and enter:
   <code>https://github.com/AmbasaS2/lore-manager</code>
3. Reload SillyTavern. Open **Extensions → 로어북 매니저** to configure the extension or use the **로어북 매니저 (Lorebook Manager)** item in the extension menu to open the library.

> [!IMPORTANT]
> Do not run the original and this fork together. Back up settings and translations, then replace only the extension code. Uninstalling the original through the extension manager deletes its translations and settings. Do not uninstall or reset data to migrate.

- Originally based on SillyTavern 1.18; the current three-extension combination was tested on 1.19.1. Other versions and extension combinations may behave differently.
- The extension follows SillyTavern's interface language automatically. Korean is unchanged; English, Japanese, Simplified Chinese, Traditional Chinese, and Spanish are available for the main settings, library, and editor controls. Some secondary messages use English fallback.

## Who is this for? ✍️(◔◡◔)

- 📖 Anyone who wants to read lorebooks without opening the complicated World Info panel
- 🔍 Anyone who wants to find a forgotten memory by title, keywords or body text (search both the original and saved translations!)
- ⭐ Anyone with too many books who wants to see only those linked to the current character
- 📖 Anyone who wants to resume reading, filter books, add tags and mark favorites
- 🎨 Anyone who wants to read each lorebook in a suitable format and theme
- 🌐 Anyone who wants to translate not just bodies, but also titles and trigger keywords, translate multiple books at once, and edit originals and translations separately
- 🛠️ Anyone who wants to change activation settings for several entries at once
- ⚡ Anyone who needs a (reasonably) lightweight extension for a low-powered device

## ⚡ Quick start

**Extensions menu to the left of the chat input → Lorebook Manager → choose a lorebook → choose a reading format → select an entry title!**

Looking for a particular lore entry?  
Magnifier → type a search term → Enter!

## 📖 How to use

> The images use actual extension captures (.93) with Korean/English control labels, and illustrative diagrams updated for the current behavior. Sample books, values and settings are illustrative.

### ① Choose whether to use only the library or change the World Info panel too

#### Display / advanced settings (화면/고급 설정)

Extensions settings → Lorebook Manager → Display / advanced settings

- **Native SillyTavern display (실리태번 기본 화면):** keep the original editor and use only the separate library.
- **Integrated editor (로어북 매니저 통합 화면):** editing, translation and bulk editing on one screen.
- **Foldy integration (Foldy 연동 화면):** when using Foldy.

You can open the independent library from the extensions menu in any mode. The original extension's editing, translation, token counting and backup tools are still available by choosing the appropriate mode.

---

### ② Open the library and choose a book

Extensions menu to the left of the chat input → **Lorebook Manager (로어북 매니저)**

<p align="left"><img src="assets/readme/guide/library-en-ko.svg" alt="독립 서재 / Lore library" width="440" /></p>

#### Search the library

Type a title, keyword or phrase in the shelf search field and press Enter or the magnifier. Inside a book, choose **Search** to open its search field.

Search the entire library or just the book you are reading. Saved translations are searchable too!

<details>
<summary>💡 Search scope</summary>

- Shelf magnifier: search original entries and saved translations across all books (up to 100 entry results).
- In-book magnifier: search only the current book.
- Typing alone does not start a search. Click outside or press Esc to close the field.

</details>

#### Too many books to find the right one?

Use **Current character**, **All** or **Favorites** on the shelf. The gear at the upper right opens the shelf settings.

<p align="left"><img src="assets/readme/guide/library-settings-en-ko.svg" alt="서재 설정 / Library settings" width="440" /></p>

- **Tags / categories:** filter books as you like.
- **Favorites:** mark a book in its tag panel to show it first.
- **Show only books linked to the current character:** shows all books when none are linked.
- **Resume reading:** the shelf shows the last book and entry. Select it to reopen that UID and return to your position in a long entry.

---

### ③ Choose a reading format that suits each book (whatever you like!)

Open a book and choose a **reading format (보기 방식)**.

#### 🗂️ Card file (카드파일)

<p align="left"><img src="assets/readme/guide/reading-general-en-ko.svg" alt="카드파일 / Card file" width="440" /></p>

Recommended for character settings, relationships, rules and individual records.

#### 📕 Memory (메모리)

<p align="left"><img src="assets/readme/guide/memory-format-en-ko.svg" alt="메모리 / Memory" width="440" /></p>

A format for reading memories as the story unfolds.  
Memory also supports three separate reading modes!

#### 🌍 Encyclopedia (백과사전)

<p align="left"><img src="assets/readme/guide/reading-world-en-ko.svg" alt="백과사전 / Encyclopedia" width="440" /></p>

A wiki-like way to read information about places, organizations, history and the world.

#### 👥 Character directory (인물록)

<p align="left"><img src="assets/readme/guide/reading-people-en-ko.svg" alt="인물록 / Character directory" width="440" /></p>

A contact-list-like format for character settings and NPC relationships.

Read any book in whichever format you prefer. Reading formats and sorting do not change the original lorebook data or injection order.

<details>
<summary>📑 Contents and sorting</summary>

- Display 5 / 10 / 20 entries at a time; click the page number to jump.
- Order↑/↓ sorts by the actual Order value; Title↑/↓ sorts by title.
- In Memory, Encyclopedia and Character directory, use the arrow next to Contents to collapse the list. The body stays in place.

</details>

#### Three memory reading modes

Choose the mode beside the reading format while a memory book is open, or use **Memory reading mode** in library settings.

**Timeline (타임라인, default)**

<p align="left"><img src="assets/readme/guide/memory-timeline-en-ko.svg" alt="타임라인 전문 펼치기 / Timeline full text in place" width="440" /></p>

Quickly scan dates, titles and body previews. Dates are shown when recognized in the body or title; the reader does not automatically sort by date.

**Continuous journal (연속 기록장)**

<p align="left"><img src="assets/readme/guide/memory-continuous-en-ko.svg" alt="연속 기록장 / Continuous journal" width="440" /></p>

Read the full text of consecutive events.

**Page-by-page (페이지 넘김)**

<p align="left"><img src="assets/readme/guide/memory-page-en-ko.svg" alt="페이지 넘김 / Page-by-page" width="440" /></p>

Turn pages as if reading a diary.

<details>
<summary>💡 How to use memory reading modes</summary>

Timeline and Continuous journal use the count and sort controls next to Contents, and load more entries in batches of 5 / 10 / 20. In Timeline, click Read full text to expand the full body right there, and Collapse full text to return to the preview. Your preferred default mode is remembered.

</details>

#### Read and edit originals and translations

<p align="left"><img src="assets/readme/guide/library-reader-en-ko.svg" alt="원문과 번역문 읽기 / Read originals and translations" width="440" /></p>

<p align="left"><img src="assets/readme/guide/library-reader-menu-en-ko.svg" alt="로어 메뉴 / Entry actions" width="440" /></p>

1. Select an entry to read its original or saved translation.
2. The **… menu** lets you edit, translate, open the corresponding World Info entry or add a reference image. For many entries at once, use bulk translation in the extension settings!
3. Open in World Info (로어북 바로가기) takes you to that entry in the SillyTavern World Info editor.

If the original editor cannot show the entry, clear its search filters. Foldy uses its own page navigation.

---

### ④ Translation, bulk editing and token statistics (tokens are for control freaks)

#### Want to read lore in a different language?

Extensions settings → Lorebook Manager → **Translation settings (번역 설정)**

<p align="left"><img src="assets/readme/guide/translation-settings-en-ko.svg" alt="번역 설정 / Translation settings" width="440" /></p>

- Choose a dedicated AI connection profile or Google Translate.
- Choose which fields to translate: body, title and trigger keywords.
- Translate on open / retranslate when the original changes: enable only what you need.

> **Translated titles and keywords are for reading.**
>
> Actual trigger keywords remain unchanged. Enable automatic reflection of translation edits into the original only if you also want to change the original.

<details>
<summary>🌐 Translation details</summary>

- AI output token limit: 512–65,536.
- Connection test: check the selected profile.
- Additional AI translation instructions: style, names and terminology.
- Language badges: switch the configured original and translation language direction.
- Translation display: show the saved translation instead of the original when available.
- AI editing and keyword suggestions need an AI connection profile, even if you use Google Translate.

</details>

#### Bulk lorebook translation (로어북 일괄 번역)

Select multiple books and choose untranslated entries only or all entries. You can cancel while it is running.

New AI translations, edits and keyword suggestions use AI requests. Eligible short entries are grouped in bulk AI translation; cost depends on the provider and content.

#### Integrated editor display options (통합 화면 표시 옵션)

Extensions settings → Lorebook Manager → Display / advanced settings → **Integrated editor display options**

<p align="left"><img src="assets/readme/guide/integrated-display-en-ko.svg" alt="통합 화면 표시 옵션 / Integrated editor options" width="440" /></p>

Shared across desktop and mobile.

- **Activation icons:** beside the entry title.
- **Token statistics:** total, constant, selective and vectorized tokens and entry counts.
- **Entry filters:** all / constant / keyword / vector.
- **Bulk edit:** change position, depth, order, probability and activation settings for multiple entries, or translate/delete them.

> Check your selection before deleting.
>
> These statistics describe saved lorebooks. For the estimated token count of lore verified as inserted in the current reply, use WorldInfo Info's inserted-lore token total or Lore Insight.

---

### ⑤ Decorate your lore library!

Shelf gear → **Theme (테마)**  
The same book feels different in each theme!

#### 🍎 MacBook (맥북)

**Bookshelf**

<p align="left"><img src="assets/readme/guide/shelf-mac-en-ko.svg" alt="🍎 MacBook (맥북) / 서가" width="440" /></p>

**When a book is open**

<p align="left"><img src="assets/readme/guide/theme-mac-en-ko.svg" alt="🍎 MacBook (맥북) / 열람" width="440" /></p>

#### 🌙 BlackBerry (블랙베리)

**Bookshelf**

<p align="left"><img src="assets/readme/guide/shelf-blackberry-en-ko.svg" alt="🌙 BlackBerry (블랙베리) / 서가" width="440" /></p>

**When a book is open**

<p align="left"><img src="assets/readme/guide/theme-blackberry-en-ko.svg" alt="🌙 BlackBerry (블랙베리) / 열람" width="440" /></p>

#### 📖 E-book Library (E북 서재)

**Bookshelf**

<p align="left"><img src="assets/readme/guide/shelf-ebook-en-ko.svg" alt="📖 E-book Library (E북 서재) / 서가" width="440" /></p>

**When a book is open**

<p align="left"><img src="assets/readme/guide/theme-ebook-en-ko.svg" alt="📖 E-book Library (E북 서재) / 열람" width="440" /></p>

#### 🕰️ Classic Archive (클래식 아카이브)

**Bookshelf**

<p align="left"><img src="assets/readme/guide/shelf-antique-en-ko.svg" alt="🕰️ Classic Archive (클래식 아카이브) / 서가" width="440" /></p>

**When a book is open**

<p align="left"><img src="assets/readme/guide/theme-antique-en-ko.svg" alt="🕰️ Classic Archive (클래식 아카이브) / 열람" width="440" /></p>

Themes and reading formats are independent. All four reading formats are available in every theme.

#### Make it fit your screen

- Bookshelf rows: 1 / 2 / 3.
- Drag the header to move the window; drag the bottom-right corner to resize.
- **− Minimize:** collapse to a theme-specific button. Drag it to move it, click to reopen the library at that position within the screen, and minimize again to return to the saved button position.
- Minimized button size: adjust the seven-step slider in the library's own gear settings.
- Reloading the same tab restores an open library as a small button. **×** closes it completely!
- E-book Library covers: right-click or long-press to select an image.

**Minimized icons**

<p align="left"><img src="assets/readme/guide/minimized-launchers-en-ko.svg" alt="최소화 아이콘 / Minimized icons" width="440" /></p>

<details>
<summary>💡 Desktop and mobile window positions are remembered separately</summary>

The library distinguishes narrow and wide layouts at 760px. It remembers the last manually dragged position and size for each layout and restores them within the screen. Automatic adjustments caused by screen size or the mobile keyboard are not saved.

</details>

---

### ⑥ Back up lorebooks and translations

> **Does exporting the original lorebook also save its translations? No!**
>
> Original JSON ZIP export and backups containing translations are separate. Back up precious translations separately. I'm more of a “just translate it again and call it a day” person, though.

Extensions settings → Lorebook Manager → **Lorebook backup (로어북 백업)**

#### Back up

- Back up now: save the currently selected book.
- Automatic backup: when opening a book, after three minutes without further edits, or after 30 minutes of continuous editing (off by default). Identical content is not backed up twice.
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
> Reset translations clears translation records; reset backups clears the backups in that browser; reset all data clears extension settings, translations, backups and cache. Original lorebooks are kept, but recovery records may be lost. Never reset data to switch versions.

<details>
<summary>⚡ How Lorebook Manager (Sloth) stays lightweight</summary>

Existing translations are archived and verified before migration to separate JSON files, so saving settings does not repeatedly process every translation. The library reads books on demand and paginates lists. The native editor reuses up to two eligible recently visited pages. Actual improvements vary by device.

</details>

## 🧩 Works well with

### [WorldInfo Info (Sloth) / 게으름뱅이 월드인포인포](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo)

Use the floating book button in the chat to inspect lore verified as inserted in the current reply and its recorded activation reasons. Lore Insight shows estimated tokens by book and confirmed exclusion reasons.

**How does it work with Lorebook Manager?**  
Enable WorldInfo Info's library link to open the exact entry in the independent library when clicking a verified inserted lore entry.

### [Memory Books (Sloth) / 게으름뱅이 메모리북](https://github.com/AmbasaS2/SillyTavern-MemoryBooks)

Collects memories in two lorebooks: Nexus and Memory. Optimized for sloths.

**How does it work with Lorebook Manager?**  
Read saved events in Memory mode and relationships or current state in Card file or Character directory. Read your saved memories like books.

### [Lorebook Ordering (Sloth) / 게으름뱅이 로어북 예산 관리기](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering)

Manage lorebook input budgets by setting book priorities and other options. Jev can select relevant memories for injection within budgets.

**How does it work with Lorebook Manager?**  
Lorebook Ordering manages what memories are injected; Lorebook Manager reads and manages what is stored.

All integrations are **optional**. Lorebook Manager works on its own!

**Tested together (2026-11-30):** SillyTavern 1.19.1 / Chromium (desktop and 390px mobile width), Lorebook Manager 1.4.85-ambasa.104, STLO 2.2.4-ambasa.13, WorldInfo Info 1.7.1-ambasa.22. [Joint stability evidence and limits](docs/sloth-suite-stability-20261130.md). The STLO and Manager checkpoint version commits follow the verified runtime fixes. The tests use deterministic provider/vector fixtures, not live services. Real-device Safari/Termux and cross-device atomic writes are not certified; avoid simultaneous edits of the same book in separate tabs or devices.

## Credits and license

Original project: **로어북 매니저 / Lorebook Manager**  
Original author and copyright: see the preserved [NOTICE](NOTICE).  
Original source: [Lorebook Manager](https://github.com/foreverharibo-boop/lore-manager)

This fork is maintained by AmbasaS2 with the original author's permission. Thank you to the original author for sharing the extension and allowing me to adapt it.

Licensed under **AGPL-3.0-only**. See [LICENSE](LICENSE) and [NOTICE](NOTICE). The original README is preserved in [docs/UPSTREAM_README.md](docs/UPSTREAM_README.md), and changes to this fork are recorded in [AMBASA_FORK_NOTES.md](AMBASA_FORK_NOTES.md). The original author's request to keep public forks accessible is a voluntary request; applicable AGPL obligations remain unchanged.

---

<a id="korean"></a>
<a id="-로어북-매니저"></a>

# 🦦 게으름뱅이 로어북 매니저

<b>로어북 매니저: 게으름뱅이 설치하기</b>

[GitHub 다운로드](https://github.com/AmbasaS2/lore-manager)

```txt
https://github.com/AmbasaS2/lore-manager
```

기존 로어북 매니저와 동시에 실행하지 마세요! <br />설정, 번역 기록을 백업한 뒤 코드만 교체해 주세요. <br />(기존 로북매를 삭제하면 모든 번역문 및 설정이 삭제됩니다!)

## 이 확장, 누가 쓰면 좋을까? ✍️(◔◡◔)

- 📖 로어북 읽기 위해 복잡한 월드 인포 탭 열기는 싫은 사람
- 🔍 어디에 저장했는지 모르는 기억을 제목, 키워드, 본문으로 찾고 싶은 사람 (원문+저장 번역 검색 가능!)
- ⭐ 책이 너무 많아서 캐릭터별 연동된 로어북만 별도로 보고 싶은 사람
- 📖 읽던 책을 이어 읽거나 필터, 태그, 즐겨찾기가 필요한 사람
- 🎨 각각의 로어북을 형식에 맞는 테마로 읽고 싶은 사람
- 🌐 본문뿐 아니라 제목과 호출 키워드도 번역하고, 여러 책을 일괄 번역하고, 원문과 번역문을 따로 수정하고 싶은 사람
- 🛠️ 여러 항목의 발동 조건을 한꺼번에 바꾸고 싶은 사람
- ⚡ 저사양 기기에 (나름) 최적화된 가벼운 확장이 필요한 사람

## ⚡ 간단 사용 설명

입력창 왼쪽 확장 메뉴 → 로어북 매니저 → 읽고 싶은 로어북 누르기 → 보기 방식 선택 → 궁금한 로어 제목 누르기!

찾고 싶은 로어가 있다면?<br />돋보기 누르기 → 검색어 입력 → Enter!

## 📖 사용 설명서

## ① 독립 서재만 쓸지, 월드인포 탭 자체도 바꿀지 정하기

<b>화면/고급 설정</b>

확장 관리 → 로어북 매니저 → 화면/고급 설정

- <b>실리태번 기본 화면:</b> 원래 편집창 그대로, 독립 서재만 따로 사용
- <b>로어북 매니저 통합 화면:</b> 편집, 번역, 일괄 편집을 한 화면에서
- <b>Foldy 연동 화면:</b> Foldy를 함께 사용하는 경우

어느 방식이든 확장 메뉴에서 서재를 열 수 있습니다. 원작의 편집, 번역, 토큰 계산, 백업 기능도 사용할 수 있어요!

---

## ② 서재 열고 책 고르기

입력창 왼쪽 확장 메뉴 → <b>로어북 매니저</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/library.png" width="440" alt="library" />

<b>서가에서 검색하기</b>

서재 검색창에 제목, 키워드 또는 본문의 단어를 입력하고 돋보기나 Enter를 누르세요. 책 안에서는 **검색**을 눌러 검색창을 엽니다.

서재 전체에서 찾거나, 읽고 있는 책 안에서만 찾을 수 있습니다. 저장된 번역도 검색 가능!

<details>
<summary>💡 검색 범위?</summary>

- 서가 돋보기: 전체 책의 원문+저장 번역 검색 (최대 100개 항목)
- 책 안 돋보기: 현재 책만 검색
- 입력 중 자동 검색은 하지 않으며, 바깥을 누르거나 Esc로 닫습니다
</details>

<b>책이 많아서 찾기 힘들다면?</b>

서재 위에서 **현재 캐릭터**, **전체**, **즐겨찾기**를 고를 수 있어요. 오른쪽 위 톱니바퀴는 서재 설정을 엽니다.

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/library-settings.png" width="440" alt="library-settings" />

- <b>태그/분류:</b> 원하는 책만 모아 보기
- <b>즐겨찾기:</b> 책의 태그 패널에서 지정하면 위쪽에 표시
- <b>현재 캐릭터에 연결된 로어북만 보기:</b> 연결된 책이 없다면 전체 표시
- <b>이어 읽기:</b> 서재에 표시된 책과 엔트리 제목을 누르면 같은 UID의 항목으로 돌아갑니다. 긴 항목에서는 읽던 본문 위치도 복원합니다.

---

## ③ 책마다 어울리는 읽기 방식 선택하기 (취향대로!)

책을 열고 <b>보기 방식</b> 메뉴에서 골라 주세요

<b>🗂️ 카드파일</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/reading-general.png" width="440" alt="reading-general" />

: 캐릭터 설정, 관계, 규칙, 개별 기록에 추천하는 분류 방식

<b>📕 메모리</b>

<img src="assets/readme/final/ko/memory-reading-format-94-440-blue.svg" width="440" alt="메모리 타임라인 보기 .94" />

: 기억을 시간의 흐름에 따라 읽기 좋은 분류 방법<br />(메모리는 3가지의 별도 보기 방식을 지원합니다!)

<b>🌍 백과사전</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/reading-world.png" width="440" alt="reading-world" />

: 장소, 조직, 역사처럼 세계에 관한 정보를 위키처럼 읽기 좋은 분류 방식

<b>👥 인물록</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/reading-people.png" width="440" alt="reading-people" />

: 인물 설정과 주변 NPC의 관계를 연락처처럼 나열한 분류 방식

어떤 책이든 원하는 방식으로 읽으면 됩니다. <br />읽기 방식과 정렬은 실제 로어북 데이터나 주입 순서를 바꾸지 않습니다.

<details>
<summary>📑 목차와 정렬 사용법</summary>

- 5/10/20개씩 표시. 페이지 번호를 눌러 이동
- Order↑/↓는 실제 순서값, 제목↑/↓는 제목 기준 정렬
- 메모리, 백과사전, 인물록에서는 목차 제목의 화살표로 접을 수 있습니다. 본문은 그대로 유지!
</details>

<b>메모리 보기 방식 세 가지</b>

서재 톱니바퀴 → <b>메모리 보기 방식</b>

<b>타임라인 (기본)</b>

<img src="assets/readme/final/ko/memory-timeline-94-render-preview-440.svg" width="440" alt="로어북 매니저 타임라인 미리보기 .94" />

날짜와 제목, 본문 미리보기만 빠르게 훑어봅니다. 날짜는 본문이나 제목에서 인식할 수 있을 때 표시되며, 날짜순으로 자동 정렬하지는 않습니다.
<b>연속 기록장</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/memory-continuous.png" width="440" alt="memory-continuous" />

사건의 본문 전문을 이어 읽습니다.

<b>페이지 넘김</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/memory-page.png" width="440" alt="memory-page" />

일기장을 펼치듯 한 페이지씩 넘기며 읽습니다.

<details>
<summary>💡 메모리 보기 조작법</summary>

타임라인과 연속 기록장은 목차 옆 표시 개수와 정렬을 사용하며 5/10/20개씩 더 볼 수 있습니다. 타임라인에서 전문 읽기를 누르면 그 자리에서 본문 전문이 펼쳐지고, 전문 접기를 누르면 다시 미리보기로 돌아옵니다. 선택한 기본 보기를 기억합니다.
</details>

<b>원문과 번역문 읽기/수정하기</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/library-reader.png" width="440" alt="library-reader" />

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/library-reader-menu.png" width="440" alt="library-reader-menu" />

1. 책 안에서 항목을 누르면 원문 또는 저장 번역을 읽을 수 있습니다.
2. <b>… 메뉴</b>에서 수정, 번역, 월드 인포의 해당 항목 열기, 참고 이미지 추가 등 가능합니다.<br />많은 로어를 한번에 일괄 번역하는 경우 확장 관리에서 일괄 번역 기능을 사용해 주세요!
3. 로어북 바로가기를 누르면 실리태번 월드 인포 편집기의 해당 로어로 바로 이동합니다.

원본 편집기에서 항목이 보이지 않으면 검색 필터를 해제하세요. Foldy 페이지 이동은 Foldy 기능을 따릅니다.

---

## ④ 번역, 일괄 편집, 토큰 통계 (토큰은 통제광 전용 기능)

<b>영어로 저장된 로어를 한글로 읽고 싶다면?</b>

확장 관리 → 로어북 매니저 → <b>번역 설정</b>

<img src="assets/readme/final/ko/actual-translation-settings-93.png" width="440" alt="번역 설정" />

- AI 전용 연결 프로필 또는 구글 번역 선택
- 본문, 제목, 호출 키워드 중 번역할 대상 선택
- 항목 열 때 자동 번역 / 원문 변경 시 재번역: 필요한 것만 켜기

<b>번역 제목과 키워드는 읽기용입니다.</b>

실제 호출 키워드는 바뀌지 않아요. 원문도 바꾸고 싶은 경우에만 번역 수정 시 원문 자동 반영을 켜세요.

<details>
<summary>🌐 번역 세부 설정</summary>

- AI 출력 토큰 한도: 512\~65,536
- 연결 테스트: 선택한 프로필 확인
- AI 번역 추가 지시: 문체, 고유명사, 용어 표기
- 언어 배지: 설정한 원문과 번역 언어의 방향 변경
- 번역본 표시: 저장 번역이 있으면 원문 대신 표시
- AI 수정과 키워드 추천은 AI 프로필이 필요합니다. <br />구글 번역을 사용할 때도 마찬가지입니다.
</details>

<b>로어북 일괄 번역</b>

일괄 번역에서 여러 책의 미번역 항목 또는 전체 항목을 선택하세요. 진행 중 취소할 수 있습니다.

새 AI 번역, 수정, 키워드 추천은 AI 요청을 사용합니다. 조건에 맞는 짧은 항목은 일괄 AI 번역 시 묶어서 처리하며 비용은 제공자와 내용에 따라 달라집니다.

<b>통합 화면 표시 옵션</b>

확장 관리 → 로어북 매니저 → 화면/고급 설정 → <b>통합 화면 표시 옵션</b>

<img src="assets/readme/final/ko/actual-integrated-display-93.png" width="440" alt="통합 화면 표시 옵션" />

PC와 모바일 공통입니다.

- <b>발동 방식 아이콘:</b> 제목 옆에 표시
- <b>토큰 통계:</b> 전체/상시/선택/벡터화 토큰과 항목 수
- <b>항목 필터:</b> 전체 / 상시 / 키워드 / 벡터
- <b>일괄 편집:</b> 여러 항목의 위치, 깊이, 순서, 확률, 발동 설정 등을 변경하거나 번역/삭제

삭제하기 전에 선택 범위를 확인하세요.

여기서 보는 토큰은 저장된 로어북의 분량입니다. 이번 답변에 실제 주입된 것으로 확인된 로어의 추정 토큰 수는 월드인포인포의 주입 로어 토큰 합계 또는 로어 인사이트에서 확인해 주세요.

---

## ⑤ 로어북 서재 꾸미기 로꾸!

서가의 톱니바퀴 → <b>테마</b> 선택<br />같은 책도 분위기가 달라집니다!

<b>🍎 맥북</b>

<b>서가 화면</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/shelf-mac.png" width="440" alt="shelf-mac" />

<b>책을 열었을 때</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/theme-mac.png" width="440" alt="theme-mac" />

<b>🌙 블랙베리</b>

<b>서가 화면</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/shelf-blackberry.png" width="440" alt="shelf-blackberry" />

<b>책을 열었을 때</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/theme-blackberry.png" width="440" alt="theme-blackberry" />

<b>📖 E북 서재</b>

<b>서가 화면</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/shelf-ebook.png" width="440" alt="shelf-ebook" />

<b>책을 열었을 때</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/theme-ebook.png" width="440" alt="theme-ebook" />

<b>🕰️ 클래식 아카이브</b>

<b>서가 화면</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/shelf-antique.png" width="440" alt="shelf-antique" />

<b>책을 열었을 때</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/lore-manager/28b4e0a76f18c7629f82bd24fc243dab24cd958c/docs-ui-captures/theme-antique.png" width="440" alt="theme-antique" />

테마와 보기 방식은 별개입니다. <br />모든 테마에서 네 가지 읽기 방식을 골라 쓸 수 있습니다.

<b>내 화면에 맞게</b>

- 서가 표시 줄 수: 1 / 2 / 3줄
- 상단을 끌어 위치 이동, 우측 하단 모서리를 끌어 크기 조절
- − 최소화: 테마마다 다른 작은 버튼으로 접기. 버튼을 끌어 위치를 옮기고, 누르면 해당 위치를 기준으로 서재가 화면 안에 펼쳐집니다. 다시 접으면 원래 버튼 위치로 복귀!
- 최소화 버튼 크기: 서재 자체 톱니바퀴 설정에서 7단계 슬라이더로 조절
- 같은 탭을 새로고침하면 열려 있던 서재는 작은 버튼으로 복원됩니다. × 닫기는 완전히 종료!
- E북 서재 표지: 우클릭 또는 꾹 눌러 이미지 지정

<b>최소화 아이콘 이미지</b>

<img src="assets/readme/final/ko/ui-minimized-launchers-ko-vertical-440.svg" width="440" alt="네 가지 테마의 최소화 버튼" />

<details>
<summary>💡 PC와 모바일의 창 위치를 따로 기억합니다</summary>

760px 기준으로 좁은 화면과 넓은 화면을 구분합니다. 마지막으로 직접 드래그한 위치와 크기를 각각 기억하고 화면 안에서 복원해요. 화면 크기나 모바일 키보드 때문에 자동으로 조정된 위치는 저장하지 않습니다.
</details>

---

## ⑥ 로어북과 번역 백업하기

<b>원본 로어북만 내보내면 번역도 저장될까요? 아니요!</b>

원본 로어북 JSON ZIP 내보내기와 번역 포함 백업은 별개입니다. 소중한 번역 기록은 별도로 백업하셔야 합니다. 저는 재번역하면 장땡이라 생각하는 편이긴 합니다.

확장 관리 → 로어북 매니저 → <b>로어북 백업</b>

<b>백업하기</b>

- 지금 백업: 현재 선택한 책 저장
- 자동 백업: 책을 열 때, 수정 후 3분 동안 추가 수정이 없을 때 또는 30분 동안 계속 수정했을 때 저장 (기본 꺼짐). 내용이 같으면 중복 백업하지 않습니다.
- 가져오기 / 전체 백업 내보내기: 브라우저 보관본을 JSON으로 이동

브라우저의 전체 책을 합쳐 최근 20개를 보관합니다.

<b>복원하기</b>

- 현재 책으로 복원: 복원 직전 안전 백업 생성
- 새 이름의 책으로 복원
- 개별 JSON 내보내기

<b>원본 파일만 내보내기</b>

여러 로어북 선택 내보내기 / 모든 로어북 내보내기 → 원본 JSON ZIP

<details>
<summary>💾 번역 기록 파일은 어디에 있나요?</summary>

번역은 settings.json이 아니라 서버 사용자 폴더의 별도 JSON에 저장됩니다.

- <code>data/default-user/user/files/</code> (실제 사용자에 따라 다름)
- <code>lore-manager-translation-*.json</code>
- <code>lore-manager-translation-index-v1.json</code>
- 관련 보관/복구 파일
</details>

<b>초기화 버튼은 업데이트 버튼이 아닙니다!</b>

번역본 초기화는 번역 기록, 백업 초기화는 해당 브라우저 보관본, 전체 데이터 초기화는 확장 설정, 번역, 백업, 캐시를 삭제합니다. 로어북 원문은 유지되지만 복구할 기록이 사라질 수 있어요. 버전 교체를 위해 초기화를 누르지 마세요.

<details>
<summary>⚡ 게으름뱅이 로어북 매니저가 성능을 가볍게 유지하는 방식</summary>

번역은 기존 기록 보관 및 검증 후 별도 JSON으로 이전하고 설정 저장 시 전체 번역을 반복 처리하지 않습니다. 서재는 필요한 책만 읽고 목록을 페이지 단위로 표시하며, 기본 편집 화면은 조건에 맞는 최근 방문 페이지를 최대 두 개 재사용합니다. 실제 개선 폭은 기기마다 달라요.
</details>

## 🧩 함께 쓰면 좋은 확장

[게으름뱅이 월드인포인포 / WorldInfo Info (Sloth)](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo#korean)

채팅 화면에 떠 있는 책 버튼으로 <b>이번 답변에 실제로 주입된 로어와 발동 이유</b>를 확인하는 확장입니다.<br />로어 인사이트에서는 로어북별 토큰과 확인된 제외 이유도 볼 수 있습니다.

<b>게으름뱅이 로어북 매니저와 어떤 호환?</b><br />월드인포인포의 <b>로어북 서가 연동</b>을 켜면 주입이 확인된 로어를 눌렀을 때 독립 서재의 해당 책의 항목이 바로 열립니다.
[게으름뱅이 메모리북 / Memory Books (Sloth)](https://github.com/AmbasaS2/SillyTavern-MemoryBooks#korean)

넥서스와 메모리, <b>두 가지 로어북으로 나눠 기억을 수집하는 확장</b>입니다.<br />게으른 사람에게 최적화되어 있습니다.

<b>게으름뱅이 로어북 매니저와 어떤 호환?</b><br />저장된 사건은 메모리 보기로, 관계와 현재 상태는 카드파일이나 인물록으로 읽어 보세요. 저장된 내용을 책처럼 열람할 수 있습니다.

[게으름뱅이 로어북 예산 관리기 / Lorebook Ordering (Sloth)](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering#korean)

각 로어북의 중요도 등을 설정해<b> 로어북 인풋 예산을 관리하는 확장</b>입니다.<br />Jev 기능을 사용하면<b> Jev가 직접 주요도를 판단해 주입</b>할 수도 있습니다.

<b>게으름뱅이 로어북 매니저와 어떤 호환?</b><br />어떤 기억을 주입할지는 예산 관리기가, 저장된 내용을 읽고 관리하는 일은 로어북 매니저가 담당합니다.

[실리태번 로어북 4종 연동 사용설명서](docs/four-extensions-guide.md#한국어-안내)

다만 모든 연동은 <b>선택 사항</b>이며, 로어북 매니저는 단독으로도 사용할 수 있습니다!

---

#### 📋 원작 및 라이선스

[원작 저장소](https://github.com/foreverharibo-boop/lore-manager) / [AGPL-3.0 라이선스](https://github.com/AmbasaS2/lore-manager/blob/main/LICENSE)

Copyright © 2026 AmbasaS2<br />Licensed under the GNU Affero General Public License v3.0 only.

---

**함께 검증한 버전 (2026-11-30):** 실리태번 1.19.1 / Chromium (PC 및 모바일 폭 390px), 로어북 매니저 1.4.85-ambasa.104, STLO 2.2.4-ambasa.13, 월드인포인포 1.7.1-ambasa.22. [통합 안정성 검증과 한계](docs/sloth-suite-stability-20261130.md)를 참고하세요. STLO와 매니저의 버전 표기 갱신은 검증한 기능 수정 이후에 이루어졌습니다. 모의 AI 및 벡터 응답으로 검증했으며 실제 Safari/Termux, 기기 간 동시 저장은 보장하지 않습니다. 별도 탭이나 기기에서 같은 로어북을 동시에 편집하는 것은 피하세요.

## 원작자 및 라이선스

- 원작: **로어북 매니저**
- 원작자 및 저작권: 원작자님 ([NOTICE](NOTICE)의 기존 저작권 고지 참조)
- 원작 저장소: [로어북 매니저](https://github.com/foreverharibo-boop/lore-manager)
- 포크 관리: AmbasaS2

이 확장의 기반을 만들어 공개해 주시고 수정과 공개를 허락해 주신 원작자님께 감사드립니다.

**AGPL-3.0-only** 라이선스를 따릅니다. [LICENSE](LICENSE)와 [NOTICE](NOTICE)를 확인해 주세요. [원작 README](docs/UPSTREAM_README.md)는 원문 그대로 보존했으며, 포크의 수정 이력은 [AMBASA_FORK_NOTES.md](AMBASA_FORK_NOTES.md)에 기록되어 있습니다. 공개 포크 유지에 관한 원작자의 요청은 자발적인 요청이며 AGPL의 의무는 그대로 적용됩니다.
