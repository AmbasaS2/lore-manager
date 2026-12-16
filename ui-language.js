// Automatic UI language selection, following SillyTavern (no new saved setting).
// Only call these helpers on extension-authored display strings, never lorebook content.
import { SETTINGS_UI } from './ui-language-settings.js';
import { LIBRARY_UI } from './ui-language-library.js';
import { EDITOR_UI } from './ui-language-editor.js';
const EXTRA_UI = Object.freeze({
  "기억 번역 중 · {0}개 남음": ["Translating memories · {0} left","記憶を翻訳中 · 残り{0}件","正在翻译记忆 · 剩余 {0} 条","正在翻譯記憶 · 剩餘 {0} 則","Traduciendo recuerdos · Quedan {0}"],
  "기억 {0}개 중 {1}개 번역 완료": ["Translated {1} of {0} memories","記憶{0}件中{1}件を翻訳しました","已翻译 {1}/{0} 条记忆","已翻譯 {1}/{0} 則記憶","Se tradujeron {1} de {0} recuerdos"],
  "일부만 저장 {0}개": ["{0} partially saved","一部保存 {0}件","部分保存 {0} 条","部分儲存 {0} 則","{0} guardados parcialmente"],
  "실패 {0}개": ["{0} failed","失敗 {0}件","失败 {0} 条","失敗 {0} 則","{0} con error"],
  "확인 필요 {0}건": ["{0} to review","要確認 {0}件","需检查 {0} 项","需檢查 {0} 項","{0} por revisar"],
  "최근 원문 교체 백업": ["Latest source replacement backup", "直近の原文置換バックアップ", "最近的原文替换备份", "最近的原文取代備份", "Última copia del original reemplazado"],
  "항목 원문 복원": ["Restore entry source", "項目の原文を復元", "恢复条目原文", "還原條目原文", "Restaurar el original de la entrada"],
  "항목 {0}": ["Entry {0}", "項目 {0}", "条目 {0}", "條目 {0}", "Entrada {0}"],
  "“{0}” 로어북의 항목 {1} 원문만 복원할까요? 다른 항목과 번역문은 변경하지 않습니다.": ["Restore only the source of entry {1} in lorebook “{0}”? Other entries and translations remain unchanged.", "ロアブック「{0}」の項目 {1} の原文だけを復元しますか？他の項目と翻訳は変更しません。", "仅恢复世界书“{0}”中条目 {1} 的原文？其他条目和译文保持不变。", "僅還原世界書「{0}」中條目 {1} 的原文？其他條目與譯文不變。", "¿Restaurar solo el original de la entrada {1} del libro «{0}»? Las demás entradas y traducciones no cambian."],
  "최근 원문 백업이 변경되었습니다. 목록을 다시 열어주세요.": ["The latest source backup changed. Reopen the list.", "最新の原文バックアップが変更されました。リストを開き直してください。", "最近的原文备份已更改。请重新打开列表。", "最近的原文備份已變更。請重新開啟清單。", "La copia más reciente cambió. Vuelve a abrir la lista."],
  "원문이 이후 변경되었거나 항목이 없습니다. JSON 내보내기로 이전 원문을 확인해주세요.": ["The source has changed since replacement or the entry is missing. Export JSON to recover the previous source.", "原文がその後変更されたか、項目が存在しません。JSONをエクスポートして以前の原文を確認してください。", "原文之后已更改或条目不存在。请导出 JSON 查看之前的原文。", "原文之後已變更或條目不存在。請匯出 JSON 查看之前的原文。", "El original cambió después del reemplazo o falta la entrada. Exporta el JSON para recuperar el original anterior."],
  "항목 원문을 복원했습니다.": ["Entry source restored.", "項目の原文を復元しました。", "已恢复条目原文。", "已還原條目原文。", "Se restauró el original de la entrada."],
  "조건에 맞는 항목이 없습니다.": ["No entries match this filter.", "条件に一致する項目がありません。", "没有符合筛选条件的条目。", "沒有符合篩選條件的項目。", "No hay entradas que coincidan con el filtro."],
  "필터 초기화": ["Reset filter", "フィルターをリセット", "重置筛选", "重設篩選", "Restablecer filtro"],
  "저장 완료 · 자동 번역/원문 반영은 완료하지 못했습니다: {0}": [
    "Edit saved; automatic translation/source sync could not finish: {0}",
    "編集は保存されましたが、自動翻訳・原文反映を完了できませんでした：{0}",
    "编辑已保存，但自动翻译或原文同步未能完成：{0}",
    "編輯已儲存，但自動翻譯或原文同步未能完成：{0}",
    "Edición guardada; no se pudo completar la traducción o sincronización automática: {0}"
  ],
  "이 항목을 이미 저장하거나 번역 중입니다.": ["This entry is already being saved or translated.", "この項目は保存または翻訳中です。", "此条目正在保存或翻译。", "此條目正在儲存或翻譯。", "Esta entrada ya se está guardando o traduciendo."],
  "번역 중 내용, 언어 방향 또는 설정이 변경되어 이전 결과를 적용하지 않았습니다.": ["Content, language direction or settings changed during translation; the result was not applied.", "翻訳中に内容・言語方向・設定が変わったため、結果は適用しませんでした。", "翻译期间内容、语言方向或设置发生更改，未应用结果。", "翻譯期間內容、語言方向或設定發生變更，未套用結果。", "El contenido, la dirección de idioma o los ajustes cambiaron durante la traducción; no se aplicó el resultado."],
  "이전 원문 기록이 없어 부분 자동번역을 할 수 없습니다. 번역 버튼으로 다시 번역해주세요.": ["No previous source is available for partial automatic translation. Use the Translate button to translate again.", "以前の原文記録がないため部分自動翻訳できません。翻訳ボタンで再翻訳してください。", "缺少以前的原文记录，无法自动翻译修改部分。请点击翻译按钮重新翻译。", "缺少以前的原文記錄，無法自動翻譯修改部分。請點擊翻譯按鈕重新翻譯。", "No hay un original anterior para la traducción automática parcial. Usa el botón Traducir para volver a traducir."],
  "번역 결과가 비어 있어 원문을 유지했습니다.": ["The translation result was empty; the original was kept.", "翻訳結果が空のため原文を保持しました。", "翻译结果为空，已保留原文。", "翻譯結果為空，已保留原文。", "El resultado de traducción estaba vacío; se conservó el original."],
  "원문 교체 전 안전 백업을 완료하지 못해 원문을 유지했습니다.": ["The safety backup could not finish before replacement; the original was kept.", "置換前の安全バックアップを完了できなかったため原文を保持しました。", "替换前未能完成安全备份，已保留原文。", "取代前未能完成安全備份，已保留原文。", "No se pudo completar la copia de seguridad previa al reemplazo; se conservó el original."],
  "다른 화면에서 로어북이 변경되었습니다. 저장하지 않았습니다. 변경 사항을 확인하고 다시 열어주세요.": [
    "The lorebook changed in another view. Your changes were not saved. Check the latest version and reopen it.",
    "別の画面でロアブックが変更されたため、保存しませんでした。最新の内容を確認してから開き直してください。",
    "世界书已在其他界面中更改。未保存本次更改。请查看最新内容后重新打开。",
    "世界書已在其他畫面中變更。這次的變更未儲存。請查看最新內容後重新開啟。",
    "El lorebook cambió en otra vista. No se guardaron tus cambios. Revisa la versión más reciente y vuelve a abrirlo."
  ],
  "복원 전 안전 백업": ["Safety backup before restore", "復元前の安全バックアップ", "恢复前的安全备份", "還原前的安全備份", "Copia de seguridad antes de restaurar"],
  "원문 전체 교체 전 안전 백업": ["Safety backup before replacing the full source", "原文の一括置換前の安全バックアップ", "替换全部原文前的安全备份", "取代全部原文前的安全備份", "Copia de seguridad antes de reemplazar el original completo"],
  "수동 백업": ["Manual backup", "手動バックアップ", "手动备份", "手動備份", "Copia de seguridad manual"],
  "가져온 백업": ["Imported backup", "インポートしたバックアップ", "导入的备份", "匯入的備份", "Copia de seguridad importada"],
  "열 때 기준 백업": ["Backup on open", "開いたときのバックアップ", "打开时的备份", "開啟時的備份", "Copia de seguridad al abrir"],
  "수정 후 자동 백업": ["Automatic backup after editing", "編集後の自動バックアップ", "编辑后的自动备份", "編輯後的自動備份", "Copia de seguridad automática tras editar"],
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
// Notification and progress messages use complete templates so counts, book names and API details stay intact.
const NOTIFICATION_UI = Object.freeze({
  "저장된 로어북을 기본 편집기에 다시 연결하지 못했습니다. 편집하기 전에 로어북을 다시 열어주세요.": [
    "The saved lorebook could not be reconnected to the native editor. Reopen the lorebook before editing.",
    "保存したロアブックを標準エディターに再接続できませんでした。編集前に開き直してください。",
    "无法将已保存的世界书重新连接到原生编辑器。请重新打开世界书后再编辑。",
    "無法將已儲存的世界書重新連接至原生編輯器。請重新開啟世界書後再編輯。",
    "No se pudo volver a conectar el lorebook guardado al editor nativo. Vuelve a abrirlo antes de editar."
  ],
  "{0}개는 내보냈지만 {1}개는 실패했습니다: {2}": [
    "Exported {0}; failed to export {1}: {2}",
    "{0}冊のエクスポートに成功し、{1}冊に失敗しました：{2}",
    "已导出 {0} 本，{1} 本导出失败：{2}",
    "已匯出 {0} 本，{1} 本匯出失敗：{2}",
    "Se exportaron {0}; fallaron {1}: {2}"
  ],
  "{0}개 로어북을 ZIP으로 내보냈습니다.": [
    "Exported {0} lorebooks as a ZIP.",
    "{0}冊のロアブックをZIPでエクスポートしました。",
    "已将 {0} 本世界书导出为 ZIP。",
    "已將 {0} 本世界書匯出為 ZIP。",
    "Se exportaron {0} lorebooks en un ZIP."
  ],
  "내보낼 로어북이 없습니다.": [
    "No lorebooks to export.",
    "エクスポートするロアブックがありません。",
    "没有可导出的世界书。",
    "沒有可匯出的世界書。",
    "No hay lorebooks para exportar."
  ],
  "{0}개 로어북을 준비하고 있습니다.": [
    "Preparing {0} lorebooks.",
    "{0}冊のロアブックを準備しています。",
    "正在准备 {0} 本世界书。",
    "正在準備 {0} 本世界書。",
    "Preparando {0} lorebooks."
  ],
  "전체 로어북 내보내기에 실패했습니다.": [
    "Could not export all lorebooks.",
    "すべてのロアブックのエクスポートに失敗しました。",
    "导出全部世界书失败。",
    "匯出全部世界書失敗。",
    "No se pudieron exportar todos los lorebooks."
  ],
  "선택할 로어북이 없습니다.": [
    "No lorebooks to select.",
    "選択できるロアブックがありません。",
    "没有可选择的世界书。",
    "沒有可選擇的世界書。",
    "No hay lorebooks para seleccionar."
  ],
  "로어북 준비 중 · {0} / {1}": [
    "Preparing lorebooks · {0} / {1}",
    "ロアブックを準備中 · {0} / {1}",
    "正在准备世界书 · {0} / {1}",
    "正在準備世界書 · {0} / {1}",
    "Preparando lorebooks · {0} / {1}"
  ],
  "“{0}” 로어북을 복원했습니다.": [
    "Restored the lorebook “{0}”.",
    "ロアブック「{0}」を復元しました。",
    "已恢复世界书“{0}”。",
    "已還原世界書「{0}」。",
    "Se restauró el lorebook «{0}»."
  ],
  "AI 출력 토큰을 {0}으로 저장했습니다.": [
    "Saved AI output token limit: {0}.",
    "AI出力トークンの上限を{0}に保存しました。",
    "已将 AI 输出令牌上限保存为 {0}。",
    "已將 AI 輸出權杖上限儲存為 {0}。",
    "Se guardó el límite de tokens de salida de IA: {0}."
  ],
  "{0}개 로어북 백업을 내보냈습니다.": [
    "Exported {0} lorebook backups.",
    "{0}件のロアブックバックアップをエクスポートしました。",
    "已导出 {0} 份世界书备份。",
    "已匯出 {0} 份世界書備份。",
    "Se exportaron {0} copias de seguridad de lorebooks."
  ],
  "{0}개 로어북 백업을 가져왔습니다.": [
    "Imported {0} lorebook backups.",
    "{0}件のロアブックバックアップをインポートしました。",
    "已导入 {0} 份世界书备份。",
    "已匯入 {0} 份世界書備份。",
    "Se importaron {0} copias de seguridad de lorebooks."
  ],
  "{0}개 로어북 백업을 삭제했습니다.": [
    "Deleted {0} lorebook backups.",
    "{0}件のロアブックバックアップを削除しました。",
    "已删除 {0} 份世界书备份。",
    "已刪除 {0} 份世界書備份。",
    "Se eliminaron {0} copias de seguridad de lorebooks."
  ],
  "로어북 매니저 데이터를 모두 초기화했습니다. 화면을 새로고침합니다.": [
    "All Lorebook Manager data has been reset. Reloading the page.",
    "ロアブックマネージャーのデータをすべて初期化しました。ページを再読み込みします。",
    "已重置世界书管理器的全部数据。正在刷新页面。",
    "已重設世界書管理器的全部資料。正在重新整理頁面。",
    "Se restablecieron todos los datos del gestor de lorebooks. Se recargará la página."
  ],
  "구글 번역 연결 성공 · 예시: {0}": [
    "Google Translate connection successful · Example: {0}",
    "Google翻訳への接続に成功しました · 例：{0}",
    "Google 翻译连接成功 · 示例：{0}",
    "Google 翻譯連線成功 · 範例：{0}",
    "Conexión con Google Translate correcta · Ejemplo: {0}"
  ],
  "선택한 {0}개 항목을 삭제했습니다.": [
    "Deleted {0} selected entries.",
    "選択した{0}件の項目を削除しました。",
    "已删除选中的 {0} 个条目。",
    "已刪除選取的 {0} 個條目。",
    "Se eliminaron {0} entradas seleccionadas."
  ],
  "기본 키워드에 {0}개를 추가했습니다.": [
    "Added {0} primary keywords.",
    "基本キーワードに{0}件追加しました。",
    "已添加 {0} 个主关键词。",
    "已新增 {0} 個主要關鍵詞。",
    "Se añadieron {0} palabras clave principales."
  ],
  "로어북 매니저가 두 번 설치되어 있습니다. extensions 폴더에서 중복 폴더를 삭제하고 하나만 남겨주세요.": [
    "Lorebook Manager is installed twice. Remove the duplicate folder from extensions and keep only one copy.",
    "ロアブックマネージャーが二重にインストールされています。extensionsフォルダーから重複を削除し、1つだけ残してください。",
    "世界书管理器安装了两次。请从 extensions 文件夹中删除重复副本，只保留一个。",
    "世界書管理器安裝了兩次。請從 extensions 資料夾刪除重複副本，只保留一個。",
    "El gestor de lorebooks está instalado dos veces. Elimina la carpeta duplicada de extensions y conserva solo una copia."
  ],
  "{0}개 로어북 번역 완료 · 성공 {1}개, 부분 성공 {2}개, 실패 {3}개, 건너뜀 {4}개": [
    "Finished translating {0} lorebooks · {1} successful, {2} partial, {3} failed, {4} skipped",
    "{0}冊の翻訳完了 · 成功 {1}件、一部成功 {2}件、失敗 {3}件、スキップ {4}件",
    "{0} 本世界书翻译完成 · 成功 {1} 项、部分成功 {2} 项、失败 {3} 项、跳过 {4} 项",
    "{0} 本世界書翻譯完成 · 成功 {1} 項、部分成功 {2} 項、失敗 {3} 項、略過 {4} 項",
    "Traducción de {0} lorebooks finalizada · {1} correctas, {2} parciales, {3} fallidas, {4} omitidas"
  ],
  "{0} {1} 완료 · 성공 {2}개, 부분 성공 {3}개, 실패 {4}개, 건너뜀 {5}개": [
    "{0} — {1} complete · {2} successful, {3} partial, {4} failed, {5} skipped",
    "{0} {1}完了 · 成功 {2}件、一部成功 {3}件、失敗 {4}件、スキップ {5}件",
    "{0} {1}完成 · 成功 {2} 项、部分成功 {3} 项、失败 {4} 项、跳过 {5} 项",
    "{0} {1}完成 · 成功 {2} 項、部分成功 {3} 項、失敗 {4} 項、略過 {5} 項",
    "{0} — {1} finalizada · {2} correctas, {3} parciales, {4} fallidas, {5} omitidas"
  ],
  "{0}{1} · {2} {3}/{4} (완료 {5}, 부분 성공 {6}, 실패 {7}, 건너뜀 {8})": [
    "{0}{1} · {2} {3}/{4} (complete {5}, partial {6}, failed {7}, skipped {8})",
    "{0}{1} · {2} {3}/{4}（完了 {5}、一部成功 {6}、失敗 {7}、スキップ {8}）",
    "{0}{1} · {2} {3}/{4}（完成 {5}、部分成功 {6}、失败 {7}、跳过 {8}）",
    "{0}{1} · {2} {3}/{4}（完成 {5}、部分成功 {6}、失敗 {7}、略過 {8}）",
    "{0}{1} · {2} {3}/{4} (completadas {5}, parciales {6}, fallidas {7}, omitidas {8})"
  ],
  "{0}으로 번역본을 저장했습니다.": [
    "Translation saved ({0}).",
    "{0}で翻訳を保存しました。",
    "已保存译文（{0}）。",
    "已儲存譯文（{0}）。",
    "Traducción guardada ({0})."
  ],
  "{0}으로 선택한 번역본을 저장했습니다.": [
    "Selected translations saved ({0}).",
    "{0}で選択した翻訳を保存しました。",
    "已保存所选译文（{0}）。",
    "已儲存所選譯文（{0}）。",
    "Traducciones seleccionadas guardadas ({0})."
  ],
  "[{0}/{1}] {2} · 준비 중…": [
    "[{0}/{1}] {2} · Preparing…",
    "[{0}/{1}] {2} · 準備中…",
    "[{0}/{1}] {2} · 正在准备…",
    "[{0}/{1}] {2} · 準備中…",
    "[{0}/{1}] {2} · Preparando…"
  ],
  "로어북 항목을 불러오는 중…": [
    "Loading lorebook entries…",
    "ロアブックの項目を読み込み中…",
    "正在加载世界书条目…",
    "正在載入世界書條目…",
    "Cargando entradas del lorebook…"
  ],
  "번역할 미번역 항목이 없습니다.": [
    "There are no untranslated entries.",
    "未翻訳の項目がありません。",
    "没有未翻译的条目。",
    "沒有未翻譯的條目。",
    "No hay entradas sin traducir."
  ],
  "번역할 항목이 없습니다.": [
    "No entries to translate.",
    "翻訳する項目がありません。",
    "没有可翻译的条目。",
    "沒有可翻譯的條目。",
    "No hay entradas para traducir."
  ],
  "선택 항목 번역": [
    "Translate selected entries",
    "選択項目の翻訳",
    "翻译所选条目",
    "翻譯選取的條目",
    "Traducir entradas seleccionadas"
  ],
  "번역 안 된 항목만 번역": [
    "Translate untranslated entries only",
    "未翻訳項目のみ翻訳",
    "仅翻译未翻译的条目",
    "僅翻譯未翻譯的條目",
    "Traducir solo entradas sin traducir"
  ],
  "전체 번역": [
    "Translate all",
    "全体翻訳",
    "全部翻译",
    "全部翻譯",
    "Traducir todo"
  ],
  "현재 월드 인포 검색 또는 필터에 가려진 항목입니다. 필터를 해제한 뒤 다시 열어 주세요.": [
    "This entry is hidden by the current World Info search or filter. Clear the filter and try again.",
    "現在のWorld Info検索またはフィルターで非表示になっています。フィルターを解除して開き直してください。",
    "此条目被当前世界信息搜索或筛选隐藏。请清除筛选后重新打开。",
    "此條目被目前世界資訊搜尋或篩選隱藏。請清除篩選後重新開啟。",
    "La búsqueda o el filtro de World Info oculta esta entrada. Quita el filtro y vuelve a abrirla."
  ],
  "원본 로어북 항목을 아직 표시하지 못했습니다. 로딩 상태를 확인하세요.": [
    "The original lorebook entry is not visible yet. Check the loading status.",
    "元のロアブック項目がまだ表示されていません。読み込み状態を確認してください。",
    "原始世界书条目尚未显示。请检查加载状态。",
    "原始世界書條目尚未顯示。請檢查載入狀態。",
    "La entrada original aún no se muestra. Comprueba el estado de carga."
  ],
  "원본 로어북을 불러오지 못했습니다.": [
    "Could not load the original lorebook.",
    "元のロアブックを読み込めませんでした。",
    "无法加载原始世界书。",
    "無法載入原始世界書。",
    "No se pudo cargar el lorebook original."
  ],
  "API 요청 실패 · {0}": [
    "API request failed · {0}",
    "APIリクエスト失敗 · {0}",
    "API 请求失败 · {0}",
    "API 請求失敗 · {0}",
    "Error de solicitud a la API · {0}"
  ],
  "API 서버가 요청을 거부했습니다. 연결 프로필의 API 키·모델·사용량 제한을 확인해주세요.": [
    "The API server rejected the request. Check the connection profile's API key, model and usage limits.",
    "APIサーバーがリクエストを拒否しました。接続プロファイルのAPIキー、モデル、使用量制限を確認してください。",
    "API 服务器拒绝了请求。请检查连接配置的 API 密钥、模型和用量限制。",
    "API 伺服器拒絕了請求。請檢查連線設定的 API 金鑰、模型及用量限制。",
    "El servidor API rechazó la solicitud. Comprueba la clave API, el modelo y los límites de uso del perfil."
  ],
  "API 요청에 실패했습니다.": [
    "The API request failed.",
    "APIリクエストに失敗しました。",
    "API 请求失败。",
    "API 請求失敗。",
    "La solicitud a la API falló."
  ],
  "오류 상세: {0}": [
    "Error details: {0}",
    "エラー詳細：{0}",
    "错误详情：{0}",
    "錯誤詳情：{0}",
    "Detalles del error: {0}"
  ],
  "로어북 AI 전용 연결 프로필을 먼저 선택해주세요.": [
    "Select a dedicated Lorebook AI connection profile first.",
    "先にロアブックAI専用の接続プロファイルを選択してください。",
    "请先选择世界书 AI 专用连接配置。",
    "請先選擇世界書 AI 專用連線設定。",
    "Selecciona primero un perfil de conexión exclusivo para la IA de lorebooks."
  ],
  "AI 응답이 출력 토큰 한도에서 잘렸습니다. AI 출력 토큰을 늘려 다시 시도해주세요.": [
    "The AI response reached the output token limit. Increase the limit and try again.",
    "AIの応答が出力トークン上限で途切れました。上限を増やして再試行してください。",
    "AI 响应达到输出令牌上限。请提高上限后重试。",
    "AI 回應達到輸出權杖上限。請提高上限後重試。",
    "La respuesta de IA alcanzó el límite de tokens de salida. Aumenta el límite y vuelve a intentarlo."
  ],
  "AI 응답이 비어 있습니다.": [
    "The AI response is empty.",
    "AIの応答が空です。",
    "AI 响应为空。",
    "AI 回應為空。",
    "La respuesta de IA está vacía."
  ],
  "구글 번역 서버 응답 오류 ({0})": [
    "Google Translate server error ({0})",
    "Google翻訳サーバー応答エラー（{0}）",
    "Google 翻译服务器响应错误（{0}）",
    "Google 翻譯伺服器回應錯誤（{0}）",
    "Error del servidor de Google Translate ({0})"
  ],
  "구글 번역 응답이 비어 있습니다.": [
    "The Google Translate response is empty.",
    "Google翻訳の応答が空です。",
    "Google 翻译响应为空。",
    "Google 翻譯回應為空。",
    "La respuesta de Google Translate está vacía."
  ],
  "로어북 데이터를 불러오지 못했습니다.": [
    "Could not load lorebook data.",
    "ロアブックのデータを読み込めませんでした。",
    "无法加载世界书数据。",
    "無法載入世界書資料。",
    "No se pudieron cargar los datos del lorebook."
  ],
  "로어북 항목을 불러오지 못했습니다.": [
    "Could not load lorebook entries.",
    "ロアブックの項目を読み込めませんでした。",
    "无法加载世界书条目。",
    "無法載入世界書條目。",
    "No se pudieron cargar las entradas del lorebook."
  ],
  "로어북 저장 결과를 확인하지 못했습니다. 최신 내용을 다시 확인해주세요.": [
    "Could not verify the saved lorebook. Check the latest content again.",
    "ロアブックの保存結果を確認できませんでした。最新の内容を確認してください。",
    "无法验证世界书保存结果。请重新检查最新内容。",
    "無法驗證世界書儲存結果。請重新檢查最新內容。",
    "No se pudo verificar el lorebook guardado. Comprueba de nuevo el contenido más reciente."
  ],
  "백업할 로어북을 먼저 선택해주세요.": [
    "Select a lorebook to back up first.",
    "先にバックアップするロアブックを選択してください。",
    "请先选择要备份的世界书。",
    "請先選擇要備份的世界書。",
    "Selecciona primero un lorebook para hacer una copia."
  ],
  "ZIP 생성 기능을 불러오지 못했습니다. SillyTavern을 새로고침한 뒤 다시 시도해주세요.": [
    "Could not load ZIP creation. Reload SillyTavern and try again.",
    "ZIP作成機能を読み込めませんでした。SillyTavernを再読み込みして再試行してください。",
    "无法加载 ZIP 生成功能。请刷新 SillyTavern 后重试。",
    "無法載入 ZIP 建立功能。請重新整理 SillyTavern 後重試。",
    "No se pudo cargar la función para crear ZIP. Recarga SillyTavern y vuelve a intentarlo."
  ],
  "복원 전 안전 백업을 완료하지 못했습니다.": [
    "Could not complete the safety backup before restoring.",
    "復元前の安全バックアップを完了できませんでした。",
    "无法在恢复前完成安全备份。",
    "無法在還原前完成安全備份。",
    "No se pudo completar la copia de seguridad previa a la restauración."
  ],
  "백업 파일이 100MB를 초과합니다.": [
    "The backup file exceeds 100 MB.",
    "バックアップファイルが100MBを超えています。",
    "备份文件超过 100 MB。",
    "備份檔案超過 100 MB。",
    "El archivo de copia supera los 100 MB."
  ],
  "올바른 JSON 백업 파일이 아닙니다.": [
    "This is not a valid JSON backup file.",
    "有効なJSONバックアップファイルではありません。",
    "这不是有效的 JSON 备份文件。",
    "這不是有效的 JSON 備份檔案。",
    "No es un archivo de copia JSON válido."
  ],
  "백업 파일의 항목 수가 올바르지 않습니다.": [
    "The backup file contains an invalid number of entries.",
    "バックアップファイルの項目数が不正です。",
    "备份文件的条目数量无效。",
    "備份檔案的條目數量無效。",
    "El archivo de copia contiene un número de entradas no válido."
  ],
  "파일에서 사용할 수 있는 로어북 백업을 찾지 못했습니다.": [
    "No usable lorebook backups were found in the file.",
    "ファイル内に利用可能なロアブックバックアップが見つかりませんでした。",
    "文件中未找到可用的世界书备份。",
    "檔案中找不到可用的世界書備份。",
    "No se encontraron copias de lorebooks utilizables en el archivo."
  ],
  "백업 원문을 읽을 수 없습니다.": [
    "Could not read the original content in the backup.",
    "バックアップの原文を読み取れませんでした。",
    "无法读取备份中的原文。",
    "無法讀取備份中的原文。",
    "No se pudo leer el contenido original de la copia."
  ],
  "내보낼 로어북 백업이 없습니다.": [
    "No lorebook backups to export.",
    "エクスポートするロアブックバックアップがありません。",
    "没有可导出的世界书备份。",
    "沒有可匯出的世界書備份。",
    "No hay copias de lorebooks para exportar."
  ],
  "프로필 응답 형식이 예상과 다릅니다.": [
    "The profile returned an unexpected response format.",
    "プロファイルの応答形式が想定と異なります。",
    "连接配置返回了意外的响应格式。",
    "連線設定傳回了非預期的回應格式。",
    "El perfil devolvió un formato de respuesta inesperado."
  ],
  "AI로 수정할 텍스트를 먼저 드래그해서 선택해주세요.": [
    "Select the text to edit with AI first.",
    "先にAIで編集するテキストをドラッグして選択してください。",
    "请先拖动选择要用 AI 编辑的文本。",
    "請先拖曳選取要用 AI 編輯的文字。",
    "Selecciona primero el texto que editarás con IA."
  ],
  "AI가 사용할 수 있는 키워드를 반환하지 않았습니다.": [
    "The AI did not return usable keywords.",
    "AIが使用可能なキーワードを返しませんでした。",
    "AI 未返回可用的关键词。",
    "AI 未傳回可用的關鍵詞。",
    "La IA no devolvió palabras clave utilizables."
  ],
  "번역 결과가 비어 있습니다.": [
    "The translation result is empty.",
    "翻訳結果が空です。",
    "翻译结果为空。",
    "翻譯結果為空。",
    "El resultado de la traducción está vacío."
  ],
  "이미지 파일을 읽지 못했습니다.": [
    "Could not read the image file.",
    "画像ファイルを読み取れませんでした。",
    "无法读取图片文件。",
    "無法讀取圖片檔案。",
    "No se pudo leer el archivo de imagen."
  ],
  "실리태번 이미지 서버에 저장하지 못했습니다.": [
    "Could not save to SillyTavern's image server.",
    "SillyTavernの画像サーバーに保存できませんでした。",
    "无法保存到 SillyTavern 图片服务器。",
    "無法儲存至 SillyTavern 圖片伺服器。",
    "No se pudo guardar en el servidor de imágenes de SillyTavern."
  ],
  "이미지 저장 경로가 올바르지 않습니다.": [
    "The image save path is invalid.",
    "画像の保存パスが不正です。",
    "图片保存路径无效。",
    "圖片儲存路徑無效。",
    "La ruta de guardado de la imagen no es válida."
  ],
  "AI 번역 응답이 비어 있습니다.": [
    "The AI translation response is empty.",
    "AI翻訳の応答が空です。",
    "AI 翻译响应为空。",
    "AI 翻譯回應為空。",
    "La respuesta de traducción de IA está vacía."
  ],
  "로어북을 내보내지 못했습니다.": [
    "Could not export the lorebook.",
    "ロアブックをエクスポートできませんでした。",
    "无法导出世界书。",
    "無法匯出世界書。",
    "No se pudo exportar el lorebook."
  ],
  "설정 파일 확인 요청 실패 ({0})": [
    "Settings file verification request failed ({0})",
    "設定ファイルの確認リクエストに失敗しました（{0}）",
    "设置文件验证请求失败（{0}）",
    "設定檔案驗證請求失敗（{0}）",
    "Falló la solicitud de verificación del archivo de ajustes ({0})"
  ],
  "AI 수정 결과에서 제목·괄호·태그 같은 구조가 바뀌어 적용하지 않았습니다.": [
    "The AI edit changed structural elements such as headings, brackets or tags; it was not applied.",
    "AI編集結果で見出し・括弧・タグなどの構造が変わったため適用しませんでした。",
    "AI 编辑结果改变了标题、括号或标签等结构，未应用。",
    "AI 編輯結果改變了標題、括號或標籤等結構，未套用。",
    "No se aplicó la edición de IA porque alteró elementos estructurales como títulos, corchetes o etiquetas."
  ],
  "AI 수정 결과에서 매크로 또는 태그가 바뀌어 적용하지 않았습니다.": [
    "The AI edit changed macros or tags; it was not applied.",
    "AI編集結果でマクロまたはタグが変わったため適用しませんでした。",
    "AI 编辑结果改变了宏或标签，未应用。",
    "AI 編輯結果改變了巨集或標籤，未套用。",
    "No se aplicó la edición de IA porque alteró macros o etiquetas."
  ],
  "수정 대상 밖의 원문이 달라져 반영을 중단했습니다. 원문은 변경하지 않았습니다.": [
    "Stopped because original text outside the edited region changed. The original was not modified.",
    "編集範囲外の原文が変わったため適用を中止しました。原文は変更していません。",
    "编辑范围之外的原文发生变化，已停止应用。原文未修改。",
    "編輯範圍之外的原文發生變化，已停止套用。原文未修改。",
    "Se detuvo la aplicación porque cambió el original fuera del área editada. El original no se modificó."
  ],
  "원문과 이전 번역본의 줄 구성이 맞지 않아 부분 반영할 수 없습니다. 먼저 다시 번역한 뒤 수정해주세요.": [
    "The original and previous translation have different line structures. Translate again before editing.",
    "原文と以前の翻訳の行構成が一致しないため部分適用できません。再翻訳してから編集してください。",
    "原文与旧译文的行结构不匹配，无法部分应用。请先重新翻译再编辑。",
    "原文與舊譯文的行結構不符，無法部分套用。請先重新翻譯再編輯。",
    "Las estructuras de líneas del original y de la traducción anterior no coinciden. Vuelve a traducir antes de editar."
  ],
  "제목·괄호·태그 같은 구조 줄이 삭제되어 원문 반영을 중단했습니다.": [
    "Stopped applying changes because structural lines such as headings, brackets or tags were removed.",
    "見出し・括弧・タグなどの構造行が削除されたため原文への適用を中止しました。",
    "标题、括号或标签等结构行被删除，已停止应用至原文。",
    "標題、括號或標籤等結構行遭刪除，已停止套用至原文。",
    "Se detuvo la aplicación al original porque se eliminaron líneas estructurales como títulos, corchetes o etiquetas."
  ],
  "부분 반영 결과의 줄 구성이 맞지 않습니다.": [
    "The partially applied result has an incompatible line structure.",
    "部分適用結果の行構成が一致しません。",
    "部分应用结果的行结构不匹配。",
    "部分套用結果的行結構不符。",
    "El resultado de la aplicación parcial tiene una estructura de líneas incompatible."
  ],
  "원문 부분 반영에 실패했습니다.": [
    "Could not apply partial changes to the original.",
    "原文への部分適用に失敗しました。",
    "无法将部分更改应用至原文。",
    "無法將部分變更套用至原文。",
    "No se pudieron aplicar cambios parciales al original."
  ],
  "항목이 삭제되었거나 UID가 변경되어 저장하지 않았습니다.": [
    "The entry was deleted or its UID changed; nothing was saved.",
    "項目が削除されたかUIDが変更されたため保存しませんでした。",
    "条目已删除或 UID 已改变，未保存。",
    "條目已刪除或 UID 已變更，未儲存。",
    "La entrada se eliminó o cambió su UID; no se guardó."
  ],
  "다른 화면에서 원문이 변경되었습니다. 최신 내용을 확인한 뒤 다시 수정하세요.": [
    "The original was changed in another view. Check the latest content before editing again.",
    "別の画面で原文が変更されました。最新の内容を確認して編集し直してください。",
    "原文已在其他界面中更改。请检查最新内容后重新编辑。",
    "原文已在其他畫面中變更。請確認最新內容後重新編輯。",
    "El original cambió en otra vista. Comprueba el contenido más reciente antes de volver a editar."
  ],
  "다른 화면에서 번역문이 변경되어 덮어쓰지 않았습니다.": [
    "The translation changed in another view; it was not overwritten.",
    "別の画面で翻訳が変更されたため上書きしませんでした。",
    "译文已在其他界面中更改，未覆盖。",
    "譯文已在其他畫面中變更，未覆寫。",
    "La traducción cambió en otra vista; no se sobrescribió."
  ],
  "원문이 변경되었습니다. 번역 편집을 다시 여세요.": [
    "The original has changed. Reopen the translation editor.",
    "原文が変更されました。翻訳編集を開き直してください。",
    "原文已更改。请重新打开译文编辑器。",
    "原文已變更。請重新開啟譯文編輯器。",
    "El original ha cambiado. Vuelve a abrir el editor de traducción."
  ],
  "확장 설정에서 AI 연결 프로필 또는 구글 번역을 먼저 설정하세요.": [
    "Configure an AI connection profile or Google Translate in the extension settings first.",
    "先に拡張機能設定でAI接続プロファイルまたはGoogle翻訳を設定してください。",
    "请先在扩展设置中配置 AI 连接或 Google 翻译。",
    "請先在擴充功能設定中設定 AI 連線或 Google 翻譯。",
    "Configura primero un perfil de conexión de IA o Google Translate en los ajustes de la extensión."
  ],
  "번역 결과가 비어 있어 기존 번역을 유지했습니다.": [
    "The result was empty; the existing translation was kept.",
    "翻訳結果が空のため既存の翻訳を保持しました。",
    "翻译结果为空，已保留原有译文。",
    "翻譯結果為空，已保留原有譯文。",
    "El resultado estaba vacío; se conservó la traducción existente."
  ],
  "번역 중 원문이 변경되어 새 결과를 저장하지 않았습니다.": [
    "The original changed during translation; the new result was not saved.",
    "翻訳中に原文が変更されたため新しい結果を保存しませんでした。",
    "翻译期间原文发生更改，未保存新结果。",
    "翻譯期間原文發生變更，未儲存新結果。",
    "El original cambió durante la traducción; no se guardó el nuevo resultado."
  ],
  "번역 중 다른 화면에서 번역이 변경되어 새 결과를 저장하지 않았습니다.": [
    "The translation changed in another view during the request; the new result was not saved.",
    "翻訳中に別の画面で翻訳が変更されたため新しい結果を保存しませんでした。",
    "翻译期间其他界面中的译文发生更改，未保存新结果。",
    "翻譯期間其他畫面中的譯文發生變更，未儲存新結果。",
    "La traducción cambió en otra vista durante la solicitud; no se guardó el nuevo resultado."
  ]
});
const MESSAGES = Object.freeze({ ...SETTINGS_UI, ...LIBRARY_UI, ...EDITOR_UI, ...EXTRA_UI, ...LANGUAGE_UI, ...STATUS_UI, ...TRANSLATION_STATUS_UI, ...NOTIFICATION_UI });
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
