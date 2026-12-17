# 🦦 Lorebook Manager (Sloth)

A lightweight fork of [Lorebook Manager](https://github.com/foreverharibo-boop/lore-manager) for SillyTavern, made with the original author's permission.

Read, search, edit and translate lorebooks in a standalone library, or use the integrated World Info editor.

Search is in the reader header, the optional favorite star is left of the book title, and the translation icon is left of Minimize. Open the ellipsis beside the book title for entry and activation counts, classification, memory view and tags. Encyclopedia displays only the selected entry. Reading contents start collapsed; expand them to browse the list, page size and sorting. Use the arrows to move between entries. Directory-only views keep their lists available.

Select the icon beside an entry title to choose Always on, Keywords, Vector or No injection. This saves the change to that entry immediately.

Use the language icon to the left of Minimize to switch the whole book between originals and saved translations. Untranslated entries show their original; toggling never calls AI. The ellipsis is beside each entry title. The full entry shows its original token count and UID at the bottom; quoted dialogue and italics use the library skin’s colors.

Click the title in the reader to edit it. Original and translated title edits follow the configured synchronization options.

Use **More → Activation settings** to edit keywords, insertion position, groups, timing and scope without opening the integrated editor. On hosts with per-item filters, choose OR, AND or NOT for each character, tag or persona. Existing translated keywords are shown separately. Select the question mark beside the title for field-by-field help for each tab.

The entry menu provides confirmed deletion and reference-image replacement or deletion.
Select Manage beside Save in the tag picker to rename or reorder shared tags or remove a tag from all books.
Use the tag dropdown to show all tags, untagged books, or one selected tag.
Select the star beside the book title to mark it as a favorite.

Right-click or hold a book on the shelf to rename or delete the entire lorebook, including its saved translations on deletion.

Enable automatic translation in Memory Books to translate new and changed memories after saving. Your translation settings apply. AI charges may apply.

메모리북에서 **수집된 기억 자동 번역**을 켜면 새로 저장하거나 변경한 기억을 기존 번역 설정으로 번역합니다. 추가 AI 사용량이 발생할 수 있습니다.

**[📖 English user guide](https://ambasas2.github.io/en/lore-manager.html) | [📖 한국어 사용 설명서](https://ambasas2.github.io/ko/lore-manager.html)**

[Four-extension guide](https://ambasas2.github.io/en/sloth-guide.html) | [한국어 안내 ↓](#korean)

## Installation

Open SillyTavern's extension installer and enter:

```text
https://github.com/AmbasaS2/lore-manager
```

Reload SillyTavern.

> [!IMPORTANT]
> Do not run this fork and the original together. Back up settings and translations, then replace only the extension code when migrating. Uninstalling the original can delete its settings and translations. Do not reset data to update.

## Quick start

Open Quick guide in extension settings for translation and editing. In the library, open the gear menu and select the question mark.

- **Read:** Extensions menu beside the chat input → Lorebook Manager → choose a book and entry. Adjust text size in the library gear menu. Search the shelf or current book by entering a query and pressing Enter or the in-field magnifier.
- **Configure:** Extension settings → Lorebook Manager. Keep the native editor for standalone reading, or choose the integrated editor for editing and bulk operations.
- **Back up:** Use the Data tab. Original JSON exports do not include translations.
- **Report bugs:** Copy the Debug logs from the bottom of the Data tab.

For reading formats, themes, search, translation, editing and backup instructions, see the [interactive user guide](https://ambasas2.github.io/en/lore-manager.html).

## Credits and license

Original project: [Lorebook Manager](https://github.com/foreverharibo-boop/lore-manager). Maintained by AmbasaS2 with the original author's permission. Thank you to the original author for sharing the extension and permitting this fork.

Licensed under **AGPL-3.0-only**. See [LICENSE](LICENSE), [NOTICE](NOTICE), the preserved [upstream README](docs/UPSTREAM_README.md), and [fork changes](CHANGELOG.md). The original author's request to keep public forks accessible is voluntary; AGPL obligations remain unchanged.

[Archived joint stability evidence and limits](https://github.com/AmbasaS2/lore-manager/blob/554757dbf7db51d52a8f55e63b19699830a13049/docs/sloth-suite-stability-20261130.md). Avoid simultaneous edits of the same lorebook across tabs or devices.

---

<a id="korean"></a>

# 🦦 게으름뱅이 로어북 매니저

원작자님의 허락을 받아 수정한 실리태번 [로어북 매니저](https://github.com/foreverharibo-boop/lore-manager) 포크입니다.

독립 서재에서 로어북을 읽고 검색하거나 번역할 수 있습니다. 통합 편집 화면에서는 로어북 편집과 일괄 작업도 할 수 있어요.

책 제목 옆 …에서 항목 수와 발동 방식별 개수, 분류 방식, 메모리 보기 및 태그를 확인·설정합니다. 번역 아이콘은 최소화 버튼 왼쪽에, 즐겨찾기 별은 책 제목 왼쪽에 표시됩니다. 백과사전은 선택한 로어만 본문에 표시합니다. 카드파일은 목록을 항상 펼쳐 두고 선택한 카드만 읽습니다. 다른 읽기 화면의 목차는 접힌 상태로 시작하며, 펼치면 목록·표시 개수·정렬을 사용할 수 있습니다. 좌우 화살표로 기록을 이동하고, 목록 탐색 화면은 그대로 표시됩니다.

항목 제목 옆 아이콘을 눌러 상시, 키워드, 벡터, 주입 안 함 중 하나를 선택하세요. 해당 항목에 바로 저장됩니다.

최소화 버튼 왼쪽 번역 아이콘을 켜거나 끄면 책 전체의 원문과 저장된 번역을 전환합니다. 번역이 없으면 원문이 표시되며 AI를 호출하지 않습니다. 각 항목의 제목 오른쪽에 더보기 메뉴가 있습니다. 본문 아래에는 원문 토큰과 UID가 표시되며, 대사와 기울임은 서재 테마의 색상으로 강조됩니다.

독립 서재에서 제목을 클릭하면 원문 또는 번역 제목을 수정할 수 있습니다. 자동 번역 및 원문 반영 설정을 따릅니다.

**더보기 → 발동 설정**에서 키워드와 삽입 위치, 그룹·주기, 적용 대상을 수정할 수 있습니다. 개별 조건을 지원하는 버전에서는 캐릭터, 태그, 페르소나마다 OR, AND, NOT을 선택할 수 있습니다. 저장된 키워드 번역은 별도로 표시됩니다. 발동 설정 제목 옆 물음표를 누르면 각 탭의 항목별 사용 설명을 볼 수 있습니다.

더보기에서 항목을 삭제하거나 참고 이미지를 교체하거나 삭제할 수 있습니다.
태그 창의 저장 옆 관리에서 공용 태그의 이름과 순서를 변경하거나 모든 책에서 특정 태그를 삭제할 수 있습니다.
서재의 태그 선택 메뉴에서 전체 태그, 미분류 또는 원하는 태그를 선택하세요.
책 제목 왼쪽 별을 눌러 즐겨찾기를 지정하세요. 톱니바퀴에서 즐겨찾기 사용을 끌 수 있으며 등록한 즐겨찾기는 유지됩니다.

표지를 우클릭하거나 길게 누르면 로어북 이름을 변경하거나 로어북 전체를 삭제할 수 있습니다.

**[📖 한국어 사용 설명서](https://ambasas2.github.io/ko/lore-manager.html) | [📖 English user guide](https://ambasas2.github.io/en/lore-manager.html)**

[기억 4종 연동 가이드](https://ambasas2.github.io/ko/sloth-guide.html)

## 설치하기

실리태번 확장 설치 메뉴에 아래 주소를 입력하고 새로고침하세요.

```text
https://github.com/AmbasaS2/lore-manager
```

> [!IMPORTANT]
> 원본 로어북 매니저와 동시에 실행하지 마세요. 기존 설정과 번역 기록을 백업한 뒤 확장 코드만 교체하세요. 기존 확장을 삭제하면 설정과 번역 기록이 삭제될 수 있습니다. 업데이트를 위해 데이터를 초기화하지 마세요.

## 간단 사용 설명

확장 설정의 빠른 안내에서 번역과 편집 방법을 확인하세요. 서재에서는 톱니바퀴를 누른 뒤 물음표를 선택하세요.

- **읽기:** 입력창 왼쪽 확장 메뉴 → 로어북 매니저 → 책과 항목 선택
- **설정:** 확장 관리 → 로어북 매니저. 서재만 쓰려면 기본 편집 화면을 유지해도 됩니다.
- **백업:** 데이터 탭에서 번역 포함 백업을 이용하세요. 원본 JSON 내보내기에는 번역이 포함되지 않습니다.
- **오류 제보:** 데이터 탭 맨 아래의 디버그 로그를 복사해 주세요.

서재 테마, 읽기 방식, 검색, 번역, 일괄 편집과 백업은 [공식 사용 설명서](https://ambasas2.github.io/ko/lore-manager.html)에서 직접 조작하며 확인할 수 있습니다.

## 원작 및 라이선스

원작: [로어북 매니저](https://github.com/foreverharibo-boop/lore-manager) / 포크 관리: AmbasaS2

확장을 공개하고 수정과 공개를 허락해 주신 원작자님께 감사드립니다.

**AGPL-3.0-only** 라이선스를 따릅니다. [LICENSE](LICENSE), [NOTICE](NOTICE), [원작 README](docs/UPSTREAM_README.md), [포크 변경 사항](CHANGELOG.md)을 확인해 주세요. 공개 포크 유지에 관한 원작자의 요청은 자발적인 요청이며 AGPL의 의무는 그대로 적용됩니다.

[이전 통합 안정성 검증과 한계](https://github.com/AmbasaS2/lore-manager/blob/554757dbf7db51d52a8f55e63b19699830a13049/docs/sloth-suite-stability-20261130.md). 다른 탭이나 기기에서 같은 로어북을 동시에 편집하는 것은 피하세요.

<!-- Maintenance: Keep this README short and version-independent. The detailed bilingual guide is maintained in AmbasaS2/ambasas2.github.io (source/lore-manager.* and source/lore-manager-guide.mjs). Do not replace the website's detailed source snapshot with this abbreviated README. -->
