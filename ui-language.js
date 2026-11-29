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
const MESSAGES = Object.freeze({ ...SETTINGS_UI, ...LIBRARY_UI, ...EDITOR_UI, ...EXTRA_UI, ...LANGUAGE_UI, ...STATUS_UI });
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
