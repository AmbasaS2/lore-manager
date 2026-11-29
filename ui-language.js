// Automatic UI language selection, following SillyTavern (no new saved setting).
// Only call these helpers on extension-authored display strings, never lorebook content.
import { SETTINGS_UI } from './ui-language-settings.js';
import { LIBRARY_UI } from './ui-language-library.js';
import { EDITOR_UI } from './ui-language-editor.js';
const EXTRA_UI = Object.freeze({
  "삭제": [
    "Delete",
    "削除",
    "删除",
    "刪除",
    "Eliminar"
  ],
  "선택한 항목의 원문과 저장된 번역본을 함께 삭제합니다.": [
    "Deletes both original content and saved translations of selected entries.",
    "選択した項目の原本と保存済み翻訳を両方削除します。",
    "同时删除所选条目的原文与已保存译文。",
    "同時刪除所選條目的原文與已儲存譯文。",
    "Elimina el original y las traducciones guardadas de las entradas seleccionadas."
  ],
  "선택한 {0}개 항목을 삭제할까요?": [
    "Delete {0} selected entries?",
    "選択した{0}件を削除しますか？",
    "删除选中的 {0} 个条目？",
    "刪除選取的 {0} 個條目？",
    "¿Eliminar {0} entradas seleccionadas?"
  ],
  "현재 로어북 “{0}”을 “{1}” 백업 상태로 복원할까요?\n복원 직전 상태도 자동으로 안전 백업됩니다.": [
    "Restore current lorebook “{0}” from backup “{1}”?\nA safety backup of the current state is made first.",
    "現在のロアブック「{0}」を「{1}」のバックアップから復元しますか？\n復元前に安全バックアップを作成します。",
    "将当前世界书“{0}”恢复至备份“{1}”？\n恢复前会自动创建安全备份。",
    "將目前世界書「{0}」還原至備份「{1}」？\n還原前會自動建立安全備份。",
    "¿Restaurar el lorebook «{0}» desde la copia «{1}»?\nSe creará antes una copia de seguridad del estado actual."
  ],
  "“{0}”의 {1} 1개를 이 브라우저의 백업 저장소에서 삭제할까요? 실제 로어북 원본은 유지됩니다.": [
    "Delete one {1} backup of “{0}” from this browser? The original lorebook will remain.",
    "「{0}」の{1}バックアップ1件をこのブラウザーから削除しますか？原本は保持されます。",
    "从此浏览器删除“{0}”的一个{1}备份？原始世界书将保留。",
    "從此瀏覽器刪除「{0}」的一個{1}備份？原始世界書將保留。",
    "¿Eliminar una copia {1} de «{0}» de este navegador? Se conservará el original."
  ],
  "이 브라우저의 로어북 매니저 백업 {0}개를 모두 삭제할까요?\n실제 로어북·번역 기록·확장 설정은 유지됩니다.": [
    "Delete all {0} Lorebook Manager backups in this browser?\nOriginal lorebooks, translations and extension settings remain.",
    "このブラウザーのバックアップ{0}件をすべて削除しますか？\n原本・翻訳・拡張設定は保持されます。",
    "删除此浏览器中的全部 {0} 个备份？\n原始世界书、译文和扩展设置将保留。",
    "刪除此瀏覽器中的全部 {0} 個備份？\n原始世界書、譯文及擴充設定將保留。",
    "¿Eliminar las {0} copias de este navegador?\nSe conservarán los originales, traducciones y ajustes."
  ],
  "\n자동 백업이 켜져 있어 이후 새로운 백업은 다시 생성될 수 있습니다.": [
    "\nAutomatic backup is enabled and may create new backups later.",
    "\n自動バックアップが有効なため、新しいバックアップが作成される場合があります。",
    "\n自动备份已开启，之后可能创建新备份。",
    "\n自動備份已開啟，之後可能建立新備份。",
    "\nLa copia automática está activada y puede crear copias nuevas."
  ],
  "{0}개 선택": [
    "{0} selected",
    "{0}件選択",
    "已选 {0} 项",
    "已選 {0} 項",
    "{0} seleccionados"
  ],
  "선택한 {0}개 항목에 {1} 변경 적용": ["Applied {1} change to {0} selected entries","選択した{0}件に{1}の変更を適用","已对所选 {0} 个条目应用 {1} 更改","已對所選 {0} 個項目套用 {1} 變更","Se aplicó el cambio {1} a {0} entradas seleccionadas"],
  "{0}권 중 {1}권 표시": [
    "Showing {1} of {0} books",
    "{0}冊中{1}冊を表示",
    "显示 {0} 本中的 {1} 本",
    "顯示 {0} 本中的 {1} 本",
    "Se muestran {1} de {0} libros"
  ],
  "항목 {0}개": [
    "{0} entries",
    "{0}件",
    "{0} 个条目",
    "{0} 個條目",
    "{0} entradas"
  ],
  "{0}개 로어북 선택됨": [
    "{0} lorebooks selected",
    "{0}冊選択",
    "已选 {0} 本世界书",
    "已選 {0} 本世界書",
    "{0} lorebooks seleccionados"
  ],
  "선택한 백업을 불러오지 못했습니다.": ["Could not load selected backup.","選択したバックアップを読み込めませんでした。","无法加载所选备份。","無法載入所選備份。","No se pudo cargar la copia seleccionada."],
  "복원할 현재 로어북을 먼저 선택해주세요.": ["Select the current lorebook to restore first.","先に復元するロアブックを選択してください。","请先选择要恢复的当前世界书。","請先選擇要還原的目前世界書。","Selecciona primero el lorebook que quieres restaurar."],
  "같은 이름의 로어북이 이미 있습니다.": ["A lorebook with that name already exists.","同じ名前のロアブックが既に存在します。","同名世界书已存在。","同名世界書已存在。","Ya existe un lorebook con ese nombre."],
  "삭제할 로어북을 불러오지 못했습니다.": ["Could not load lorebook for deletion.","削除するロアブックを読み込めませんでした。","无法加载要删除的世界书。","無法載入要刪除的世界書。","No se pudo cargar el lorebook para eliminarlo."]
});
const LANGUAGE_UI = Object.freeze({
  "원문 언어": [
    "Source language",
    "原文言語",
    "原文语言",
    "原文語言",
    "Idioma original"
  ],
  "번역 언어": [
    "Translation language",
    "翻訳言語",
    "翻译语言",
    "翻譯語言",
    "Idioma de traducción"
  ],
  "언어 이름": [
    "Language name",
    "言語名",
    "语言名称",
    "語言名稱",
    "Nombre del idioma"
  ],
  "언어 코드 (선택)": [
    "Language code (optional)",
    "言語コード（任意）",
    "语言代码（可选）",
    "語言代碼（選填）",
    "Código de idioma (opcional)"
  ],
  "새 번역에 적용되며 기존 번역의 저장 언어는 유지됩니다.": [
    "Applies to new translations; saved translations retain their language.",
    "新しい翻訳に適用され、保存済み翻訳の言語は保持されます。",
    "仅应用于新翻译，已保存的译文保留原语言。",
    "僅套用至新翻譯，已儲存的譯文保留原語言。",
    "Se aplica a nuevas traducciones; las guardadas conservan su idioma."
  ],
  "실리태번 설정 언어": [
    "SillyTavern language",
    "SillyTavern の設定言語",
    "SillyTavern 设置语言",
    "SillyTavern 設定語言",
    "Idioma de SillyTavern"
  ],
  "직접 입력": [
    "Custom",
    "カスタム",
    "自定义",
    "自訂",
    "Personalizado"
  ],
  "올바른 언어 이름과 코드를 입력하세요.": [
    "Enter a valid language name and code.",
    "有効な言語名とコードを入力してください。",
    "请输入有效的语言名称和代码。",
    "請輸入有效的語言名稱和代碼。",
    "Introduce un nombre y código de idioma válidos."
  ],
  "서로 다른 두 언어를 선택하세요.": [
    "Choose two different languages.",
    "異なる2つの言語を選んでください。",
    "请选择两种不同的语言。",
    "請選擇兩種不同的語言。",
    "Elige dos idiomas diferentes."
  ],
  "언어 배지로 방향을 전환하고, 언어 변경으로 설정한 언어를 적용할 수 있습니다.": [
    "Tap language badges to reverse direction; use Change language to apply the configured pair.",
    "言語バッジで方向を切り替え、言語変更で設定した言語を適用できます。",
    "点击语言标签切换方向，使用更改语言应用所设语言。",
    "點選語言標籤切換方向，使用變更語言套用所設語言。",
    "Pulsa las etiquetas para invertir la dirección; usa Cambiar idioma para aplicar los idiomas configurados."
  ],
  "이 언어는 구글 번역에서 지원되지 않습니다. AI 연결 프로필을 사용하세요.": [
    "This language is not supported by Google Translate. Use an AI connection profile.",
    "Google 翻訳ではこの言語に対応していません。AI 接続プロファイルを使用してください。",
    "Google 翻译不支持此语言，请使用 AI 连接配置。",
    "Google 翻譯不支援此語言，請使用 AI 連線設定檔。",
    "Google Translate no admite este idioma. Usa un perfil de conexión de IA."
  ],
  "언어 변경": [
    "Change language",
    "言語変更",
    "更改语言",
    "變更語言",
    "Cambiar idioma"
  ],
  "이미 설정한 언어를 사용하고 있습니다.": [
    "Already using the configured languages.",
    "設定した言語をすでに使用しています。",
    "已使用所设语言。",
    "已使用所設語言。",
    "Ya se utilizan los idiomas configurados."
  ],
  "번역 저장소가 준비된 뒤 다시 시도하세요.": [
    "Retry when translation storage is ready.",
    "翻訳ストレージの準備完了後に再試行してください。",
    "请在翻译存储就绪后重试。",
    "請在翻譯儲存空間就緒後重試。",
    "Reintenta cuando el almacenamiento de traducciones esté listo."
  ],
  "원문이 비어 있어 기존 번역을 유지했습니다.": [
    "The original is empty; the existing translation was kept.",
    "原文が空のため、既存の翻訳を保持しました。",
    "原文为空，已保留现有译文。",
    "原文為空，已保留現有譯文。",
    "El original está vacío; se conservó la traducción existente."
  ],
  "이 항목을 {0} → {1}로 번역할까요? 성공한 경우에만 기존 번역을 교체합니다.": [
    "Translate this entry from {0} to {1}? The existing translation is replaced only on success.",
    "この項目を {0} から {1} に翻訳しますか？成功した場合のみ既存の翻訳を置き換えます。",
    "将此条目从 {0} 翻译为 {1} 吗？仅在成功后替换现有译文。",
    "將此項目從 {0} 翻譯為 {1} 嗎？僅在成功後取代現有譯文。",
    "¿Traducir esta entrada de {0} a {1}? La traducción existente solo se sustituye si se completa correctamente."
  ],
  "선택한 언어로 번역하는 중…": [
    "Translating into the selected language…",
    "選択した言語に翻訳中…",
    "正在翻译为所选语言……",
    "正在翻譯為所選語言……",
    "Traduciendo al idioma seleccionado…"
  ],
  "일부 번역에 실패해 기존 번역을 유지했습니다.": [
    "Some fields failed to translate; the existing translation was kept.",
    "一部の翻訳に失敗したため、既存の翻訳を保持しました。",
    "部分字段翻译失败，已保留现有译文。",
    "部分欄位翻譯失敗，已保留現有譯文。",
    "Algunos campos no se tradujeron; se conservó la traducción existente."
  ],
  "번역 중 내용이나 언어 방향이 변경되어 이전 결과를 적용하지 않았습니다.": [
    "Content or language direction changed during translation; the outdated result was not applied.",
    "翻訳中に内容または言語の方向が変わったため、以前の結果は適用していません。",
    "翻译期间内容或语言方向已更改，未应用旧结果。",
    "翻譯期間內容或語言方向已變更，未套用舊結果。",
    "El contenido o la dirección cambió durante la traducción; no se aplicó el resultado obsoleto."
  ],
  "선택한 언어로 번역을 저장했습니다.": [
    "Saved the translation in the selected language.",
    "選択した言語で翻訳を保存しました。",
    "已保存所选语言的译文。",
    "已儲存所選語言的譯文。",
    "Se guardó la traducción en el idioma seleccionado."
  ],
  "언어 방향 전환: 원문 {0} / 번역 {1}": [
    "Reverse direction: original {0} / translation {1}",
    "言語方向の切り替え：原文 {0} / 翻訳 {1}",
    "切换语言方向：原文 {0} / 译文 {1}",
    "切換語言方向：原文 {0} / 譯文 {1}",
    "Invertir dirección: original {0} / traducción {1}"
  ],
  "{0} (입력 내용은 이동하지 않음)": [
    "{0} (text stays in place)",
    "{0}（入力内容は移動しません）",
    "{0}（输入内容不移动）",
    "{0}（輸入內容不移動）",
    "{0} (el texto no se mueve)"
  ],
  "{0} 번역문 / 이 칸은 로어북 매니저에만 저장됩니다.": [
    "{0} translation / saved only in Lorebook Manager.",
    "{0} 翻訳文 / ロアブックマネージャーのみに保存されます。",
    "{0} 译文 / 仅保存在世界书管理器中。",
    "{0} 譯文 / 僅儲存於世界書管理器中。",
    "Traducción {0} / solo se guarda en el gestor de lorebooks."
  ],
  "{0}로 번역": [
    "Translate to {0}",
    "{0} に翻訳",
    "翻译为 {0}",
    "翻譯為 {0}",
    "Traducir a {0}"
  ],
  "위 {0} 원문을 아래 {1} 번역으로 변환": [
    "Translate the {0} original above into the {1} translation below",
    "上の {0} 原文を下の {1} 翻訳に変換",
    "将上方 {0} 原文翻译为下方 {1} 译文",
    "將上方 {0} 原文翻譯為下方 {1} 譯文",
    "Traducir el original {0} de arriba a {1} abajo"
  ],
  "{0} 원문으로 번역": [
    "Translate into {0} original",
    "{0} の原文に翻訳",
    "翻译为 {0} 原文",
    "翻譯為 {0} 原文",
    "Traducir al original {0}"
  ],
  "아래 {0} 번역을 위 {1} 원문에 반영": [
    "Apply the {0} translation below to the {1} original above",
    "下の {0} 翻訳を上の {1} 原文に反映",
    "将下方 {0} 译文应用至上方 {1} 原文",
    "將下方 {0} 譯文套用至上方 {1} 原文",
    "Aplicar la traducción {0} de abajo al original {1} de arriba"
  ],
  "방향 변경됨: 원문 {0} / 번역 {1}. 입력 내용은 그대로 유지했습니다.": [
    "Direction changed: original {0} / translation {1}. Text stays in place.",
    "方向変更：原文 {0} / 翻訳 {1}。入力内容は保持しました。",
    "方向已更改：原文 {0} / 译文 {1}。输入内容保持不变。",
    "方向已變更：原文 {0} / 譯文 {1}。輸入內容保持不變。",
    "Dirección cambiada: original {0} / traducción {1}. Se conserva el texto."
  ]
});
const STATUS_UI = Object.freeze({
  "로어북 내보내기": [
    "Export lorebook",
    "ロアブックをエクスポート",
    "导出世界书",
    "匯出世界書",
    "Exportar lorebook"
  ],
  "전체 로어북 내보내기": [
    "Export all lorebooks",
    "全ロアブックをエクスポート",
    "导出全部世界书",
    "匯出全部世界書",
    "Exportar todos los lorebooks"
  ],
  "로어북을 불러오지 못했습니다.": [
    "Could not load lorebook.",
    "ロアブックを読み込めませんでした。",
    "无法加载世界书。",
    "無法載入世界書。",
    "No se pudo cargar el lorebook."
  ],
  "로어북 매니저 중복 설치 감지": [
    "Duplicate Lorebook Manager installation detected",
    "ロアブックマネージャーの重複インストールを検出",
    "检测到重复安装世界书管理器",
    "偵測到重複安裝世界書管理器",
    "Se detectó una instalación duplicada del gestor de lorebooks"
  ],
  "진행 중인 번역이 끝난 뒤 언어 방향을 바꿔주세요.": [
    "Wait for translation to finish before changing direction.",
    "翻訳完了後に言語の方向を変更してください。",
    "请在翻译完成后切换语言方向。",
    "請在翻譯完成後切換語言方向。",
    "Espera a que termine la traducción antes de invertir la dirección."
  ],
  "반영 중 내용이나 언어 방향이 변경되어 이전 결과를 적용하지 않았습니다.": [
    "Content or language direction changed during sync; the outdated result was not applied.",
    "反映中に内容または方向が変わったため、以前の結果は適用しませんでした。",
    "同步期间内容或语言方向已更改，未应用过时结果。",
    "同步期間內容或語言方向已變更，未套用過時結果。",
    "El contenido o la dirección cambió durante la sincronización; no se aplicó el resultado obsoleto."
  ]
});
const TRANSLATION_STATUS_UI = Object.freeze({
  "위 {0} 원문이 비어 있습니다. 아래 {1} 번역에 내용을 넣고 {0} 원문으로 번역할 수 있습니다.": [
    "The {0} original is empty. Enter text in the {1} translation below to translate it into {0}.",
    "上の {0} 原文が空です。下の {1} 翻訳に入力して {0} 原文を作成できます。",
    "上方 {0} 原文为空。可在下方 {1} 译文中输入内容并翻译为 {0}。",
    "上方 {0} 原文為空。可在下方 {1} 譯文輸入內容並翻譯為 {0}。",
    "El original {0} está vacío. Introduce texto en la traducción {1} para traducirlo a {0}."
  ],
  "{0} 원문이 변경됨 · {1}로 번역 버튼을 눌러주세요.": [
    "The {0} original changed. Click Translate to {1}.",
    "{0} 原文が変更されました。「{1} に翻訳」を押してください。",
    "{0} 原文已更改，请点击翻译为 {1}。",
    "{0} 原文已變更，請點選翻譯為 {1}。",
    "El original {0} cambió. Pulsa Traducir a {1}."
  ],
  "이전 {0} 원문 기록이 없어 부분 자동번역을 할 수 없습니다. {1}로 번역 버튼을 한 번 눌러 기준을 만들어주세요.": [
    "No previous {0} original for partial translation. Click Translate to {1} once to establish a baseline.",
    "以前の {0} 原文がないため部分翻訳できません。「{1} に翻訳」を一度押して基準を作成してください。",
    "缺少之前的 {0} 原文，无法部分翻译。请点击一次翻译为 {1} 以建立基准。",
    "缺少先前的 {0} 原文，無法部分翻譯。請點選一次翻譯為 {1} 以建立基準。",
    "No hay original {0} previo para traducción parcial. Pulsa Traducir a {1} una vez para crear una base."
  ],
  "원문과 번역본의 실제 줄 수가 달라 부분 자동번역을 할 수 없습니다. {0}로 번역 버튼을 한 번 눌러주세요.": [
    "Line counts differ, so partial translation is unavailable. Click Translate to {0} once.",
    "原文と翻訳の行数が異なるため部分翻訳できません。「{0} に翻訳」を一度押してください。",
    "原文与译文行数不同，无法部分翻译。请点击一次翻译为 {0}。",
    "原文與譯文行數不同，無法部分翻譯。請點選一次翻譯為 {0}。",
    "Los números de líneas difieren. Pulsa Traducir a {0} una vez."
  ],
  "{0} 원문에서 새로 번역할 부분이 없습니다.": [
    "No new text in the {0} original needs translation.",
    "{0} 原文に新たに翻訳する部分はありません。",
    "{0} 原文没有需要新翻译的部分。",
    "{0} 原文沒有需要新翻譯的部分。",
    "No hay texto nuevo que traducir en el original {0}."
  ],
  "{0} 번역본이 없어 백그라운드에서 번역하는 중…": [
    "No {0} translation; translating in the background…",
    "{0} の翻訳がないためバックグラウンドで翻訳中…",
    "没有 {0} 译文，正在后台翻译…",
    "沒有 {0} 譯文，正在背景翻譯…",
    "No hay traducción {0}; traduciendo en segundo plano…"
  ],
  "변경된 {0} 원문 줄만 {1}로 번역하는 중…": [
    "Translating only changed {0} lines into {1}…",
    "変更された {0} 原文の行だけを {1} に翻訳中…",
    "仅将更改的 {0} 原文行翻译为 {1}…",
    "僅將變更的 {0} 原文行翻譯為 {1}…",
    "Traduciendo solo las líneas {0} modificadas a {1}…"
  ],
  "{0} 원문을 {1}로 번역하는 중…": [
    "Translating the {0} original into {1}…",
    "{0} 原文を {1} に翻訳中…",
    "正在将 {0} 原文翻译为 {1}…",
    "正在將 {0} 原文翻譯為 {1}…",
    "Traduciendo el original {0} a {1}…"
  ],
  "변경된 {0} 원문 번역 중… {1}/{2}": [
    "Translating changed {0} original… {1}/{2}",
    "変更された {0} 原文を翻訳中… {1}/{2}",
    "正在翻译更改的 {0} 原文… {1}/{2}",
    "正在翻譯變更的 {0} 原文… {1}/{2}",
    "Traduciendo el original {0} modificado… {1}/{2}"
  ],
  "긴 {0} 원문 분할 번역 중… {1}/{2}": [
    "Translating long {0} original in sections… {1}/{2}",
    "長い {0} 原文を分割翻訳中… {1}/{2}",
    "正在分段翻译长篇 {0} 原文… {1}/{2}",
    "正在分段翻譯長篇 {0} 原文… {1}/{2}",
    "Traduciendo el original {0} largo por partes… {1}/{2}"
  ],
  "변경된 {0} 원문 {1}개 구간만 번역했습니다. 나머지 {2} 번역은 유지했습니다.": [
    "Translated only {1} changed sections of the {0} original. Kept the remaining {2} translation.",
    "変更された {0} 原文の {1} 区間のみ翻訳しました。残りの {2} 翻訳は保持しました。",
    "仅翻译了 {0} 原文的 {1} 个更改区段，保留其余 {2} 译文。",
    "僅翻譯了 {0} 原文的 {1} 個變更區段，保留其餘 {2} 譯文。",
    "Solo se tradujeron {1} secciones modificadas del original {0}. Se conservó el resto de la traducción {2}."
  ],
  "현재 {0} 원문을 기준으로 {1} 번역이 생성되었습니다.": [
    "Created a {1} translation from the current {0} original.",
    "現在の {0} 原文を基に {1} 翻訳を生成しました。",
    "已根据当前 {0} 原文生成 {1} 译文。",
    "已根據目前 {0} 原文產生 {1} 譯文。",
    "Se creó la traducción {1} a partir del original {0} actual."
  ],
  "아래 {0} 번역에 번역할 내용을 입력해주세요.": [
    "Enter text to translate in the {0} translation below.",
    "下の {0} 翻訳に翻訳する内容を入力してください。",
    "请在下方 {0} 译文中输入要翻译的内容。",
    "請在下方 {0} 譯文輸入要翻譯的內容。",
    "Introduce el texto que quieres traducir en la traducción {0} de abajo."
  ],
  "줄 구성이 달라 {0} 번역 전체를 {1} 원문으로 번역하는 중…": [
    "Line structure differs; translating the entire {0} translation into the {1} original…",
    "行構成が異なるため {0} 翻訳全体を {1} 原文に翻訳中…",
    "行结构不同，正在将整个 {0} 译文翻译为 {1} 原文…",
    "行結構不同，正在將整個 {0} 譯文翻譯為 {1} 原文…",
    "La estructura de líneas difiere; traduciendo todo el texto {0} al original {1}…"
  ],
  "{0} 번역 전체를 {1} 원문으로 번역하는 중…": [
    "Translating the entire {0} translation into the {1} original…",
    "{0} 翻訳全体を {1} 原文に翻訳中…",
    "正在将整个 {0} 译文翻译为 {1} 原文…",
    "正在將整個 {0} 譯文翻譯為 {1} 原文…",
    "Traduciendo todo el texto {0} al original {1}…"
  ],
  "수정된 {0} 번역 구간만 {1} 원문에 반영하고 검증하는 중…": [
    "Applying and verifying only edited {0} sections in the {1} original…",
    "変更された {0} 翻訳区間のみ {1} 原文に反映して検証中…",
    "仅将已修改的 {0} 译文区段应用至 {1} 原文并验证…",
    "僅將已修改的 {0} 譯文區段套用至 {1} 原文並驗證…",
    "Aplicando y verificando solo los fragmentos {0} editados en el original {1}…"
  ],
  "긴 {0} 번역 분할 처리 중… {1}/{2}": [
    "Processing long {0} translation in sections… {1}/{2}",
    "長い {0} 翻訳を分割処理中… {1}/{2}",
    "正在分段处理长篇 {0} 译文… {1}/{2}",
    "正在分段處理長篇 {0} 譯文… {1}/{2}",
    "Procesando traducción {0} larga por partes… {1}/{2}"
  ],
  "줄 구성이 달라 부분 반영 대신 위 {0} 원문 전체를 번역 기준으로 교체했습니다.": [
    "Line structure differed, so the entire {0} original was replaced based on the translation.",
    "行構成が異なったため、部分反映ではなく {0} 原文全体を翻訳に基づいて置き換えました。",
    "行结构不同，已根据译文替换整个 {0} 原文，而非部分同步。",
    "行結構不同，已根據譯文取代整個 {0} 原文，而非部分同步。",
    "La estructura de líneas difería; se sustituyó todo el original {0} según la traducción."
  ],
  "위 {0} 원문 전체를 아래 {1} 번역 기준으로 교체했습니다.": [
    "Replaced the entire {0} original using the {1} translation below.",
    "上の {0} 原文全体を下の {1} 翻訳に基づいて置き換えました。",
    "已根据下方 {1} 译文替换上方整个 {0} 原文。",
    "已根據下方 {1} 譯文取代上方整個 {0} 原文。",
    "Se sustituyó todo el original {0} usando la traducción {1}."
  ],
  "아래 {0} 번역으로 위 {1} 원문을 생성했습니다.": [
    "Created the {1} original from the {0} translation below.",
    "下の {0} 翻訳から上の {1} 原文を生成しました。",
    "已根据下方 {0} 译文生成上方 {1} 原文。",
    "已根據下方 {0} 譯文產生上方 {1} 原文。",
    "Se creó el original {1} a partir de la traducción {0}."
  ],
  "첫 결과를 폐기하고 자동 재생성하여 {0}개 구간만 {1} 원문에 반영했습니다.": [
    "Discarded the first result and retried automatically; applied only {0} sections to the {1} original.",
    "最初の結果を破棄して自動再生成し、{0} 区間のみ {1} 原文に反映しました。",
    "已丢弃首次结果并自动重试，仅将 {0} 个区段应用至 {1} 原文。",
    "已捨棄首次結果並自動重試，僅將 {0} 個區段套用至 {1} 原文。",
    "Se descartó el primer resultado y se reintentó automáticamente; solo se aplicaron {0} secciones al original {1}."
  ],
  "수정된 {0}개 구간만 {1} 원문에 반영되었습니다.": [
    "Applied only {0} edited sections to the {1} original.",
    "変更した {0} 区間のみ {1} 原文に反映しました。",
    "仅将 {0} 个修改区段应用至 {1} 原文。",
    "僅將 {0} 個修改區段套用至 {1} 原文。",
    "Solo se aplicaron {0} fragmentos editados al original {1}."
  ],
  "첫 반영 결과를 폐기하고 1회 자동 재생성했습니다. 실패 이유: {0}": [
    "Discarded the first sync result and retried once. Reason: {0}",
    "最初の反映結果を破棄して1回再生成しました。理由：{0}",
    "已丢弃首次同步结果并自动重试一次。原因：{0}",
    "已捨棄首次同步結果並自動重試一次。原因：{0}",
    "Se descartó el primer resultado y se reintentó una vez. Motivo: {0}"
  ],
  "저장된 {0} 번역을 불러왔습니다. 위 원문이 비어 있어 역방향 번역이 가능합니다.": [
    "Loaded the saved {0} translation. The original is empty, so reverse translation is available.",
    "保存済みの {0} 翻訳を読み込みました。原文が空なので逆方向翻訳が可能です。",
    "已加载保存的 {0} 译文，原文为空，可进行反向翻译。",
    "已載入儲存的 {0} 譯文，原文為空，可進行反向翻譯。",
    "Se cargó la traducción {0} guardada. El original está vacío; se puede traducir en sentido inverso."
  ],
  "위 {0} 원문이 비어 있습니다. 아래 {1} 번역에 내용을 넣어 원문을 만들 수 있습니다.": [
    "The {0} original is empty. Enter text in the {1} translation below to create it.",
    "上の {0} 原文が空です。下の {1} 翻訳に入力して原文を作成できます。",
    "上方 {0} 原文为空。可在下方 {1} 译文输入内容以创建原文。",
    "上方 {0} 原文為空。可在下方 {1} 譯文輸入內容以建立原文。",
    "El original {0} está vacío. Introduce texto en la traducción {1} para crearlo."
  ],
  "{0} 원문 변경 감지": [
    "Detected change to the {0} original",
    "{0} 原文の変更を検出",
    "检测到 {0} 原文更改",
    "偵測到 {0} 原文變更",
    "Se detectó un cambio en el original {0}"
  ],
  "{0} 번역 변경 감지 · {1} 원문 반영 대기 중": [
    "Detected change to {0} translation / awaiting sync to {1} original",
    "{0} 翻訳の変更を検出 / {1} 原文への反映待ち",
    "检测到 {0} 译文更改 / 等待同步至 {1} 原文",
    "偵測到 {0} 譯文變更 / 等待同步至 {1} 原文",
    "Cambio detectado en la traducción {0} / pendiente de sincronizar al original {1}"
  ],
  "{0} 번역 변경 감지 · 수동 반영 가능": [
    "Detected change to {0} translation / manual sync available",
    "{0} 翻訳の変更を検出 / 手動反映可能",
    "检测到 {0} 译文更改 / 可手动同步",
    "偵測到 {0} 譯文變更 / 可手動同步",
    "Cambio detectado en la traducción {0} / sincronización manual disponible"
  ],
  "부분 성공 · {0}/{1}개 필드 저장, 실패한 필드의 기존 번역 유지": [
    "Partial success / saved {0}/{1} fields; kept existing translations for failed fields",
    "一部成功 / {0}/{1}フィールドを保存。失敗したフィールドの既存翻訳は保持しました。",
    "部分成功 / 已保存 {0}/{1} 个字段，保留失败字段的原译文",
    "部分成功 / 已儲存 {0}/{1} 個欄位，保留失敗欄位的原譯文",
    "Éxito parcial / {0}/{1} campos guardados; se conservaron las traducciones de los campos fallidos"
  ],
  "제목·호출 키워드를 번역하는 중…": [
    "Translating titles and trigger keywords…",
    "タイトルと発動キーワードを翻訳中…",
    "正在翻译标题与激活关键词…",
    "正在翻譯標題與啟用關鍵詞…",
    "Traduciendo títulos y palabras clave…"
  ],
  "AI가 선택한 원문만 수정하는 중…": [
    "AI is editing only the selected original…",
    "AI が選択した原文のみ編集中…",
    "AI 仅编辑所选原文…",
    "AI 僅編輯所選原文…",
    "La IA solo está editando el original seleccionado…"
  ],
  "AI가 선택한 번역문만 수정하는 중…": [
    "AI is editing only the selected translation…",
    "AI が選択した翻訳のみ編集中…",
    "AI 仅编辑所选译文…",
    "AI 僅編輯所選譯文…",
    "La IA solo está editando la traducción seleccionada…"
  ],
  "원문이 변경되어 번역 갱신이 필요합니다.": [
    "The original changed; the translation needs updating.",
    "原文が変更されたため翻訳の更新が必要です。",
    "原文已更改，需要更新译文。",
    "原文已變更，需要更新譯文。",
    "El original cambió; es necesario actualizar la traducción."
  ],
  "번역본 없음 · 항목을 열면 자동 번역합니다.": [
    "No translation / opening the entry translates it automatically.",
    "翻訳なし / 項目を開くと自動翻訳します。",
    "无译文 / 打开条目时自动翻译。",
    "無譯文 / 開啟項目時自動翻譯。",
    "Sin traducción / se traduce automáticamente al abrir la entrada."
  ],
  "번역본 없음 · 확장 탭에서 번역 방식을 설정해주세요.": [
    "No translation / set the translation method in Extensions.",
    "翻訳なし / 拡張設定で翻訳方式を設定してください。",
    "无译文 / 请在扩展设置中选择翻译方式。",
    "無譯文 / 請在擴充功能設定中選擇翻譯方式。",
    "Sin traducción / configura el método en Extensiones."
  ],
  "번역본 없음 · 자동 번역이 꺼져 있습니다.": [
    "No translation / automatic translation is off.",
    "翻訳なし / 自動翻訳は無効です。",
    "无译文 / 自动翻译已关闭。",
    "無譯文 / 自動翻譯已停用。",
    "Sin traducción / traducción automática desactivada."
  ]
});
const MESSAGES = Object.freeze({ ...SETTINGS_UI, ...LIBRARY_UI, ...EDITOR_UI, ...EXTRA_UI, ...LANGUAGE_UI, ...STATUS_UI, ...TRANSLATION_STATUS_UI });
let localeProvider = () => 'ko'; // isolated library tests retain the original Korean UI
export function configureUiLocale(provider) { if (typeof provider === 'function') localeProvider = provider; }
export function resolveUiLocale(locale) {
    const value = String(locale || 'en').toLowerCase().replaceAll('_', '-');
    if (/^ko(?:-|$)/.test(value)) return 'ko';
    if (/^ja(?:-|$)/.test(value)) return 'ja';
    if (/^zh-(?:hant|tw|hk|mo)(?:-|$)/.test(value)) return 'zh-tw';
    if (/^zh(?:-|$)/.test(value)) return 'zh-cn';
    if (/^es(?:-|$)/.test(value)) return 'es';
    return 'en';
}
const columns = Object.freeze({ en: 0, ja: 1, 'zh-cn': 2, 'zh-tw': 3, es: 4 });
export function uiText(source, ...values) {
    let locale = 'en';
    try { locale = resolveUiLocale(localeProvider()); } catch { /* English fallback */ }
    const variants = Object.hasOwn(MESSAGES, source) ? MESSAGES[source] : null;
    const text = locale === 'ko' || !variants ? source : (variants[columns[locale]] ?? variants[0] ?? source);
    return String(text).replace(/\{(\d+)\}/g, (token, index) => values[Number(index)] === undefined ? token : String(values[Number(index)]));
}
export function uiHtml(source, ...values) {
    return uiText(source, ...values).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}
