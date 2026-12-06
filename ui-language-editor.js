// Additional extension-authored editor status strings. Untranslated language variants use English.
export const EDITOR_UI = Object.freeze({
  "수정할 원문이 없습니다.": ["There is no original text to edit.", "編集する原文がありません。", "没有可编辑的原文。", "沒有可編輯的原文。", "No hay texto original que editar."],
  "수정할 번역문이 없습니다.": ["There is no translation to edit.", "編集する翻訳文がありません。", "没有可编辑的译文。", "沒有可編輯的譯文。", "No hay traducción que editar."],
  "현재 항목에서 무엇을 수정할까요?": ["What should be changed in the current entry?", "現在の項目のどこを修正しますか？", "要修改当前条目的哪些内容？", "要修改目前項目的哪些內容？", "¿Qué quieres cambiar en la entrada actual?"],
  "선택한 부분을 어떻게 수정할까요?": ["How should the selected text be changed?", "選択部分をどのように修正しますか？", "如何修改选中的内容？", "如何修改選取的內容？", "¿Cómo quieres modificar el texto seleccionado?"],
  "AI 수정안 확인": ["Review AI edits", "AI修正案の確認", "确认 AI 修改方案", "確認 AI 修改方案", "Revisar cambios de IA"],
  "변경 전": ["Before", "変更前", "修改前", "修改前", "Antes"],
  "변경 후": ["After", "変更後", "修改后", "修改後", "Después"],
  "적용 결과": ["Result after applying", "適用結果", "应用结果", "套用結果", "Resultado de los cambios"],
  "주변 문장과 겹치는 표현이 있습니다. 변경 전후와 적용 결과를 확인해주세요.": ["The result may repeat neighboring text. Review the before, after, and combined result.", "周辺の文と重複する表現があります。変更前後と適用結果を確認してください。", "可能与周围文本重复。请确认修改前后及应用结果。", "可能與周圍文字重複。請確認修改前後及套用結果。", "El resultado puede repetir texto cercano. Revisa el antes, el después y el resultado combinado."],
  "변경 전후를 확인해주세요.": ["Review the changes before applying.", "変更前後を確認してください。", "请确认修改前后的内容。", "請確認修改前後的內容。", "Revisa los cambios antes de aplicarlos."],
  "적용 후 자동 번역이 이어집니다.": ["Automatic translation will follow after applying.", "適用後に自動翻訳が続きます。", "应用后将自动翻译。", "套用後將自動翻譯。", "Se ejecutará la traducción automática después de aplicar los cambios."],
  "적용 후 자동 원문 반영이 이어집니다.": ["Automatic source synchronization will follow after applying.", "適用後に原文への自動反映が続きます。", "应用后将自动同步原文。", "套用後將自動同步原文。", "Se sincronizará automáticamente el original después de aplicar los cambios."],
  "AI 수정안이 적용되었습니다.": ["AI edits applied.", "AI修正案を適用しました。", "已应用 AI 修改。", "已套用 AI 修改。", "Cambios de IA aplicados."],
  "저장하기 전까지 실제 로어북에는 반영되지 않습니다.": ["The actual lorebook will not change until you save.", "保存するまで実際のロアブックには反映されません。", "保存前不会更改实际世界书。", "儲存前不會變更實際世界書。", "El lorebook no cambiará hasta que guardes."],
  "AI 수정 중…": ["AI editing…", "AIで修正中…", "AI 修改中…", "AI 修改中…", "Editando con IA…"],
  "AI 수정안 형식이 올바르지 않아 적용하지 않았습니다. 다시 시도해주세요.": ["The AI edit format was invalid. Nothing was applied. Please try again.", "AI修正案の形式が正しくないため適用しませんでした。もう一度お試しください。", "AI 修改格式无效，未应用。请重试。", "AI 修改格式無效，未套用。請重試。", "El formato de los cambios de IA no es válido. No se aplicó nada. Inténtalo de nuevo."],
  "AI 수정안 형식이나 수정 개수가 올바르지 않아 적용하지 않았습니다.": ["The edit format or number of edits was invalid. Nothing was applied.", "修正案の形式または修正数が正しくないため適用しませんでした。", "修改格式或数量无效，未应用。", "修改格式或數量無效，未套用。", "El formato o el número de cambios no es válido. No se aplicó nada."],
  "수정할 원문이 정확히 지정되지 않아 적용하지 않았습니다.": ["The exact text to change was not specified. Nothing was applied.", "修正対象の原文が正確に指定されていないため適用しませんでした。", "未准确指定要修改的文本，未应用。", "未準確指定要修改的文字，未套用。", "No se indicó el texto exacto que debía cambiarse. No se aplicó nada."],
  "AI가 찾은 문장이 현재 내용과 일치하지 않아 적용하지 않았습니다. 다시 요청하거나 직접 선택해주세요.": ["The proposed text did not match the entry. Try again or select it manually.", "AIが見つけた文が現在の内容と一致しません。再度指示するか直接選択してください。", "AI 找到的文本与当前内容不符。请重新请求或手动选择。", "AI 找到的文字與目前內容不符。請重新請求或手動選取。", "El texto propuesto no coincide con la entrada. Inténtalo de nuevo o selecciónalo manualmente."],
  "같은 문장이 여러 곳에 있어 위치를 확정할 수 없습니다. 수정할 부분을 더 구체적으로 설명하거나 직접 선택해주세요.": ["The same text appears more than once. Describe the target more precisely or select it manually.", "同じ文が複数箇所にあり、位置を特定できません。修正対象を詳しく説明するか直接選択してください。", "相同文本出现在多处，无法确定位置。请更具体地描述或手动选择。", "相同文字出現在多處，無法確定位置。請更具體地描述或手動選取。", "El mismo texto aparece varias veces. Describe mejor el fragmento o selecciónalo manualmente."],
  "수정할 부분을 찾지 못했습니다. 요청을 더 구체적으로 적어주세요.": ["No edit target was found. Please make your request more specific.", "修正対象が見つかりませんでした。指示をより具体的にしてください。", "未找到修改目标。请提供更具体的请求。", "未找到修改目標。請提供更具體的請求。", "No se encontró el fragmento que cambiar. Especifica mejor tu solicitud."],
  "AI 수정 범위가 서로 겹쳐 적용하지 않았습니다. 다시 시도해주세요.": ["The proposed edit ranges overlap. Nothing was applied. Please try again.", "AI修正の範囲が重複するため適用しませんでした。もう一度お試しください。", "AI 修改范围重叠，未应用。请重试。", "AI 修改範圍重疊，未套用。請重試。", "Los rangos de cambios se superponen. No se aplicó nada. Inténtalo de nuevo."],
  "선택 항목 변경에 실패했습니다. 설정을 확인하고 다시 시도해주세요.": [
    "Could not change the selected entries. Check the settings and try again.",
    "選択項目を変更できませんでした。設定を確認して再試行してください。",
    "无法修改所选条目，请检查设置后重试。",
    "無法變更所選項目，請檢查設定後再試。",
    "No se pudieron modificar las entradas seleccionadas. Revisa los ajustes y vuelve a intentarlo."
  ],
  "번역 저장소에 접근할 수 없습니다. 번역 기록은 메모리에 유지됩니다.": [
    "Cannot access translation storage. Translation records remain in memory.",
    "翻訳ストレージにアクセスできません。翻訳記録はメモリーに保持されます。",
    "无法访问翻译存储，翻译记录保留在内存中。",
    "無法存取翻譯儲存空間，翻譯記錄保留於記憶體。",
    "No se puede acceder al almacenamiento de traducciones. Los registros permanecen en memoria."
  ],
  "저장된 번역을 불러왔습니다.": [
    "Loaded saved translations.",
    "保存済みの翻訳を読み込みました。",
    "已加载保存的译文。",
    "已載入儲存的譯文。",
    "Se cargaron las traducciones guardadas."
  ],
  "Foldy 로어북 기능을 찾지 못해 기본 화면를 유지했습니다.": [
    "Foldy's lorebook feature was not found. The native view remains active.",
    "Foldy のロアブック機能が見つからないため標準画面を維持しました。",
    "找不到 Foldy 世界书功能，保留原生界面。",
    "找不到 Foldy 世界書功能，保留原生畫面。",
    "No se encontró la función de lorebooks de Foldy. Se mantiene la vista nativa."
  ],
  "Foldy 연동 화면으로 전환되었습니다.": [
    "Switched to Foldy integration.",
    "Foldy 連携画面に切り替えました。",
    "已切换至 Foldy 联动界面。",
    "已切換至 Foldy 連動畫面。",
    "Se cambió a la integración con Foldy."
  ],
  "실리태번 기본 로어북 화면으로 전환되었습니다.": [
    "Switched to the native SillyTavern editor.",
    "SillyTavern 標準のロアブック画面に切り替えました。",
    "已切换至 SillyTavern 原生世界书编辑器。",
    "已切換至 SillyTavern 原生世界書編輯器。",
    "Se cambió al editor nativo de SillyTavern."
  ],
  "로어북 매니저 통합 화면으로 전환되었습니다.": [
    "Switched to the integrated Lorebook Manager.",
    "統合ロアブックマネージャー画面に切り替えました。",
    "已切换至集成世界书管理器。",
    "已切換至整合世界書管理器。",
    "Se cambió al gestor de lorebooks integrado."
  ],
  "AI 번역 결과는 표시하지만 일부 원문 형식·숫자를 확인해야 합니다. 원문에 반영하기 전 비교해주세요.": [
    "The AI translation is shown, but some original formatting or numbers need checking. Compare before applying to the original.",
    "AI の翻訳は表示しますが、原文の書式や数値の一部に確認が必要です。原文に反映する前に比較してください。",
    "显示 AI 译文，但部分原文格式或数字需要检查。应用到原文前请对照。",
    "顯示 AI 譯文，但部分原文格式或數字需要確認。套用至原文前請比對。",
    "Se muestra la traducción de IA, pero debes comprobar parte del formato o los números. Compara antes de aplicarla al original."
  ],
  "0개": [
    "0 items",
    "0件",
    "0项",
    "0項",
    "0 elementos"
  ],
  "번역본이 없습니다.": [
    "No saved translation.",
    "保存済みの翻訳がありません。",
    "没有已保存译文。",
    "沒有已儲存譯文。",
    "No hay traducción guardada."
  ],
  "선택한 로어북 내보내기에 실패했습니다.": [
    "Could not export the selected lorebooks.",
    "選択したロアブックをエクスポートできませんでした。",
    "无法导出所选世界书。",
    "無法匯出所選世界書。",
    "No se pudieron exportar los lorebooks seleccionados."
  ],
  "새 로어북 이름을 입력해주세요.": [
    "Enter a new lorebook name.",
    "新しいロアブック名を入力してください。",
    "请输入新世界书名称。",
    "請輸入新世界書名稱。",
    "Introduce un nuevo nombre de lorebook."
  ],
  "현재 선택된 로어북을 이 백업 시점으로 복원합니다. 복원 전에 안전 백업을 만듭니다.": [
    "Restore the selected lorebook to this backup. A safety backup will be made first.",
    "選択したロアブックをこのバックアップ時点に復元します。復元前に安全バックアップを作成します。",
    "将当前所选世界书恢复到此备份，恢复前将创建安全备份。",
    "將目前所選世界書還原至此備份，還原前將建立安全備份。",
    "Restaura el lorebook seleccionado a esta copia. Se creará antes una copia de seguridad."
  ],
  "기존 로어북은 그대로 두고 새 이름으로 이 백업을 복원합니다.": [
    "Restore this backup under a new name, leaving the existing lorebook unchanged.",
    "既存のロアブックを変更せず、新しい名前でこのバックアップを復元します。",
    "保持现有世界书不变，以新名称恢复此备份。",
    "保持現有世界書不變，以新名稱還原此備份。",
    "Restaura esta copia con un nombre nuevo sin modificar el lorebook existente."
  ],
  "이 백업 전체를 JSON 파일로 저장합니다.": [
    "Export the entire backup as a JSON file.",
    "このバックアップ全体を JSON ファイルとしてエクスポートします。",
    "将此完整备份导出为 JSON 文件。",
    "將此完整備份匯出為 JSON 檔案。",
    "Exporta toda esta copia como archivo JSON."
  ],
  "이 브라우저에 보관한 이 백업만 삭제합니다.": [
    "Delete only this backup stored in this browser.",
    "このブラウザーに保存されたこのバックアップのみ削除します。",
    "仅删除存储在此浏览器中的此备份。",
    "僅刪除此瀏覽器中的這份備份。",
    "Elimina solo esta copia almacenada en el navegador."
  ],
  "백업 복원에 실패했습니다.": [
    "Could not restore backup.",
    "バックアップを復元できませんでした。",
    "无法恢复备份。",
    "無法還原備份。",
    "No se pudo restaurar la copia."
  ],
  "새 로어북 복원에 실패했습니다.": [
    "Could not restore as a new lorebook.",
    "新しいロアブックとして復元できませんでした。",
    "无法恢复为新世界书。",
    "無法還原為新世界書。",
    "No se pudo restaurar como un nuevo lorebook."
  ],
  "개별 백업 내보내기에 실패했습니다.": [
    "Could not export this backup.",
    "個別バックアップをエクスポートできませんでした。",
    "无法导出此备份。",
    "無法匯出此備份。",
    "No se pudo exportar esta copia."
  ],
  "백업 삭제에 실패했습니다.": [
    "Could not delete backup.",
    "バックアップを削除できませんでした。",
    "无法删除备份。",
    "無法刪除備份。",
    "No se pudo eliminar la copia."
  ],
  "백업 목록을 불러오는 중…": [
    "Loading backups…",
    "バックアップ一覧を読み込み中…",
    "正在加载备份列表…",
    "正在載入備份列表…",
    "Cargando copias…"
  ],
  "아직 저장된 로어북 백업이 없습니다.": [
    "No saved lorebook backups yet.",
    "保存済みのロアブックバックアップはありません。",
    "没有已保存的世界书备份。",
    "沒有已儲存的世界書備份。",
    "Aún no hay copias de lorebooks guardadas."
  ],
  "백업 목록을 불러오지 못했습니다.": [
    "Could not load backup list.",
    "バックアップ一覧を読み込めませんでした。",
    "无法加载备份列表。",
    "無法載入備份列表。",
    "No se pudo cargar la lista de copias."
  ],
  "로어북 AI 전용 프로필이 저장되었습니다.": [
    "Dedicated AI profile saved.",
    "ロアブック専用 AI プロファイルを保存しました。",
    "已保存世界书专用 AI 配置。",
    "已儲存世界書專用 AI 設定檔。",
    "Se guardó el perfil de IA dedicado."
  ],
  "전용 프로필을 선택해주세요.": [
    "Select a dedicated profile.",
    "専用プロファイルを選択してください。",
    "请选择专用配置。",
    "請選擇專用設定檔。",
    "Selecciona un perfil dedicado."
  ],
  "로어북 자동 백업을 켰습니다.": [
    "Automatic lorebook backup enabled.",
    "ロアブックの自動バックアップを有効にしました。",
    "已启用世界书自动备份。",
    "已啟用世界書自動備份。",
    "Se activó la copia automática de lorebooks."
  ],
  "로어북 자동 백업을 껐습니다.": [
    "Automatic lorebook backup disabled.",
    "ロアブックの自動バックアップを無効にしました。",
    "已关闭世界书自动备份。",
    "已停用世界書自動備份。",
    "Se desactivó la copia automática de lorebooks."
  ],
  "현재 로어북을 백업했습니다.": [
    "Current lorebook backed up.",
    "現在のロアブックをバックアップしました。",
    "已备份当前世界书。",
    "已備份目前世界書。",
    "Se creó una copia del lorebook actual."
  ],
  "로어북 백업에 실패했습니다.": [
    "Could not back up lorebook.",
    "ロアブックをバックアップできませんでした。",
    "无法备份世界书。",
    "無法備份世界書。",
    "No se pudo crear una copia del lorebook."
  ],
  "전체 백업 내보내기에 실패했습니다.": [
    "Could not export all backups.",
    "全バックアップをエクスポートできませんでした。",
    "无法导出全部备份。",
    "無法匯出全部備份。",
    "No se pudieron exportar todas las copias."
  ],
  "백업 파일 가져오기에 실패했습니다.": [
    "Could not import backup file.",
    "バックアップファイルをインポートできませんでした。",
    "无法导入备份文件。",
    "無法匯入備份檔案。",
    "No se pudo importar el archivo de copia."
  ],
  "번역본 초기화에 실패했습니다.": [
    "Could not reset translations.",
    "翻訳を初期化できませんでした。",
    "无法重置译文。",
    "無法重設譯文。",
    "No se pudieron restablecer las traducciones."
  ],
  "백업 초기화에 실패했습니다.": [
    "Could not reset backups.",
    "バックアップを初期化できませんでした。",
    "无法重置备份。",
    "無法重設備份。",
    "No se pudieron restablecer las copias."
  ],
  "전체 데이터 초기화에 실패했습니다.": [
    "Could not reset all extension data.",
    "全データを初期化できませんでした。",
    "无法重置扩展的全部数据。",
    "無法重設擴充功能的全部資料。",
    "No se pudieron restablecer todos los datos."
  ],
  "전용 프로필 연결 성공 · 메인 연결 프로필은 변경되지 않았습니다.": [
    "Dedicated profile connection succeeded · main connection profile unchanged.",
    "専用プロファイルの接続に成功しました。メインの接続プロファイルは変更していません。",
    "专用配置连接成功，主连接配置保持不变。",
    "專用設定檔連線成功，主要連線設定檔保持不變。",
    "Conexión del perfil dedicado correcta. El perfil principal no se ha modificado."
  ],
  "연결 테스트에 실패했습니다.": [
    "Connection test failed.",
    "接続テストに失敗しました。",
    "连接测试失败。",
    "連線測試失敗。",
    "Falló la prueba de conexión."
  ],
  "번역할 로어북이 없습니다.": [
    "No lorebooks to translate.",
    "翻訳するロアブックがありません。",
    "没有可翻译的世界书。",
    "沒有可翻譯的世界書。",
    "No hay lorebooks que traducir."
  ],
  "연결된 로어북이 없습니다. 모든 로어북 보기를 선택해주세요.": [
    "No linked lorebooks. Select Show all lorebooks.",
    "連携ロアブックがありません。「すべてのロアブックを表示」を選択してください。",
    "没有关联世界书，请选择显示全部世界书。",
    "沒有連結的世界書，請選擇顯示全部世界書。",
    "No hay lorebooks vinculados. Selecciona Mostrar todos."
  ],
  "번역할 로어북을 하나 이상 선택해주세요.": [
    "Select at least one lorebook to translate.",
    "翻訳するロアブックを1冊以上選択してください。",
    "请至少选择一本要翻译的世界书。",
    "請至少選擇一本要翻譯的世界書。",
    "Selecciona al menos un lorebook para traducir."
  ],
  "확장 탭에서 번역할 항목을 선택해주세요.": [
    "Select translation targets in Extensions settings.",
    "拡張設定で翻訳対象を選択してください。",
    "请在扩展设置中选择翻译目标字段。",
    "請在擴充功能設定中選擇翻譯目標欄位。",
    "Selecciona los campos que traducir en los ajustes de Extensiones."
  ],
  "확장 탭에서 번역 방식과 연결 프로필을 먼저 설정해주세요.": [
    "Set the translation method and connection profile in Extensions settings first.",
    "拡張設定で翻訳方式と接続プロファイルを設定してください。",
    "请先在扩展设置中设置翻译方式和连接配置。",
    "請先在擴充功能設定中設定翻譯方式和連線設定檔。",
    "Configura primero el método de traducción y el perfil de conexión en Extensiones."
  ],
  "먼저 번역할 로어북을 선택해주세요.": [
    "Select a lorebook to translate first.",
    "先に翻訳するロアブックを選択してください。",
    "请先选择要翻译的世界书。",
    "請先選擇要翻譯的世界書。",
    "Selecciona primero un lorebook para traducir."
  ],
  "로어북 전체 번역에 실패했습니다.": [
    "Could not translate the entire lorebook.",
    "ロアブック全体を翻訳できませんでした。",
    "无法翻译整本世界书。",
    "無法翻譯整本世界書。",
    "No se pudo traducir todo el lorebook."
  ],
  "항목 순서를 저장했습니다.": [
    "Entry order saved.",
    "項目の順序を保存しました。",
    "已保存条目顺序。",
    "已儲存項目順序。",
    "Se guardó el orden de las entradas."
  ],
  "항목 순서 저장에 실패했습니다.": [
    "Could not save entry order.",
    "項目の順序を保存できませんでした。",
    "无法保存条目顺序。",
    "無法儲存項目順序。",
    "No se pudo guardar el orden de las entradas."
  ],
  "본문과 제목·키워드를 함께 번역 중…": [
    "Translating content, title and keywords…",
    "本文、タイトル、キーワードをまとめて翻訳中…",
    "正在翻译正文、标题和关键词…",
    "正在翻譯本文、標題和關鍵詞…",
    "Traduciendo contenido, título y palabras clave…"
  ],
  "번역 도중 원문 또는 설정이 바뀌어 이전 결과를 적용하지 않았습니다.": [
    "Original text or settings changed during translation; the outdated result was not applied.",
    "翻訳中に原文または設定が変更されたため、以前の結果は適用しませんでした。",
    "翻译期间原文或设置已更改，未应用过时结果。",
    "翻譯期間原文或設定已變更，未套用過時結果。",
    "El original o los ajustes cambiaron durante la traducción. No se aplicó el resultado anterior."
  ],
  "본문·제목·키워드 번역본을 저장했습니다.": [
    "Saved translations of content, title and keywords.",
    "本文、タイトル、キーワードの翻訳を保存しました。",
    "已保存正文、标题和关键词译文。",
    "已儲存本文、標題和關鍵詞譯文。",
    "Se guardaron las traducciones del contenido, título y palabras clave."
  ],
  "로어북 번역에 실패했습니다.": [
    "Lorebook translation failed.",
    "ロアブックの翻訳に失敗しました。",
    "世界书翻译失败。",
    "世界書翻譯失敗。",
    "Falló la traducción del lorebook."
  ],
  "번역 중 제목·키워드나 언어 방향이 변경되어 이전 결과를 적용하지 않았습니다.": [
    "Title, keywords or language direction changed during translation. The outdated result was not applied.",
    "翻訳中にタイトル、キーワード、言語の方向が変更されたため、以前の結果は適用しませんでした。",
    "翻译期间标题、关键词或语言方向已更改，未应用过时结果。",
    "翻譯期間標題、關鍵詞或語言方向已變更，未套用過時結果。",
    "El título, las palabras clave o la dirección cambiaron durante la traducción. No se aplicó el resultado anterior."
  ],
  "제목·호출 키워드의 읽기용 번역을 저장했습니다.": [
    "Saved reading-only translations of title and trigger keywords.",
    "閲覧用のタイトルと発動キーワードの翻訳を保存しました。",
    "已保存供阅读的标题和激活关键词译文。",
    "已儲存供閱讀的標題和啟用關鍵詞譯文。",
    "Se guardaron las traducciones de lectura del título y las palabras clave de activación."
  ],
  "제목·키워드 번역에 실패했습니다.": [
    "Could not translate title or keywords.",
    "タイトルまたはキーワードの翻訳に失敗しました。",
    "标题或关键词翻译失败。",
    "標題或關鍵詞翻譯失敗。",
    "No se pudieron traducir el título o las palabras clave."
  ],
  "확장 탭에서 번역 방식(전용 프로필 또는 구글 번역)을 설정해주세요.": [
    "Set the translation provider (dedicated profile or Google Translate) in Extensions.",
    "拡張設定で翻訳方式（専用プロファイルまたは Google 翻訳）を設定してください。",
    "请在扩展设置中选择翻译方式（专用配置或 Google 翻译）。",
    "請在擴充功能設定中選擇翻譯方式（專用設定檔或 Google 翻譯）。",
    "Configura el método de traducción (perfil dedicado o Google Translate) en Extensiones."
  ],
  "번역 중 내용이나 EN/KO 방향이 변경되어 이전 결과를 적용하지 않았습니다.": [
    "Content or language direction changed during translation. The outdated result was not applied.",
    "翻訳中に内容または言語の方向が変更されたため、以前の結果は適用しませんでした。",
    "翻译期间内容或语言方向已更改，未应用过时结果。",
    "翻譯期間內容或語言方向已變更，未套用過時結果。",
    "El contenido o la dirección cambiaron durante la traducción. No se aplicó el resultado anterior."
  ],
  "번역에 실패했습니다.": [
    "Translation failed.",
    "翻訳に失敗しました。",
    "翻译失败。",
    "翻譯失敗。",
    "Falló la traducción."
  ],
  "반영 중 내용이나 EN/KO 방향이 변경되어 이전 결과를 적용하지 않았습니다.": [
    "Content or language direction changed during sync. The outdated result was not applied.",
    "反映中に内容または言語の方向が変更されたため、以前の結果は適用しませんでした。",
    "同步期间内容或语言方向已更改，未应用过时结果。",
    "同步期間內容或語言方向已變更，未套用過時結果。",
    "El contenido o la dirección cambiaron durante la sincronización. No se aplicó el resultado anterior."
  ],
  "이전 번역본과 달라진 부분이 없습니다.": [
    "No changes from the previous translation.",
    "以前の翻訳から変更された部分がありません。",
    "与先前译文相比没有变化。",
    "與先前譯文相比沒有變更。",
    "No hay cambios respecto a la traducción anterior."
  ],
  "원문 반영에 실패했습니다.": [
    "Could not apply changes to original.",
    "原文への反映に失敗しました。",
    "无法将更改应用到原文。",
    "無法將變更套用至原文。",
    "No se pudieron aplicar los cambios al original."
  ],
  "AI로 수정할 원문을 먼저 드래그해서 선택해주세요.": [
    "Select the original text you want AI to edit first.",
    "AI で編集する原文を先に選択してください。",
    "请先选中要用 AI 编辑的原文。",
    "請先選取要用 AI 編輯的原文。",
    "Selecciona primero el texto original que quieres editar con IA."
  ],
  "선택한 원문을 어떻게 수정할까요?": [
    "How should the selected original text be edited?",
    "選択した原文をどのように編集しますか？",
    "如何编辑选中的原文？",
    "如何編輯選取的原文？",
    "¿Cómo quieres editar el original seleccionado?"
  ],
  "수정 중 원문이 다시 변경되어 이전 결과를 적용하지 않았습니다.": [
    "The original changed during editing. The outdated result was not applied.",
    "編集中に原文が変更されたため、以前の結果は適用しませんでした。",
    "编辑期间原文已更改，未应用过时结果。",
    "編輯期間原文已變更，未套用過時結果。",
    "El original cambió durante la edición. No se aplicó el resultado anterior."
  ],
  "선택한 원문만 AI 수정되었습니다.": [
    "Only the selected original text was edited with AI.",
    "選択した原文のみ AI で編集しました。",
    "仅使用 AI 编辑了所选原文。",
    "僅使用 AI 編輯所選原文。",
    "Solo se editó con IA el original seleccionado."
  ],
  "AI 원문 수정에 실패했습니다.": [
    "AI editing of original failed.",
    "AI による原文編集に失敗しました。",
    "AI 编辑原文失败。",
    "AI 編輯原文失敗。",
    "Falló la edición del original con IA."
  ],
  "AI로 수정할 번역문을 먼저 드래그해서 선택해주세요.": [
    "Select the translated text you want AI to edit first.",
    "AI で編集する翻訳文を先に選択してください。",
    "请先选中要用 AI 编辑的译文。",
    "請先選取要用 AI 編輯的譯文。",
    "Selecciona primero la traducción que quieres editar con IA."
  ],
  "선택한 번역문을 어떻게 수정할까요?": [
    "How should the selected translation be edited?",
    "選択した翻訳文をどのように編集しますか？",
    "如何编辑选中的译文？",
    "如何編輯選取的譯文？",
    "¿Cómo quieres editar la traducción seleccionada?"
  ],
  "수정 중 번역본이 다시 변경되어 이전 결과를 적용하지 않았습니다.": [
    "Translation changed during editing. The outdated result was not applied.",
    "編集中に翻訳が変更されたため、以前の結果は適用しませんでした。",
    "编辑期间译文已更改，未应用过时结果。",
    "編輯期間譯文已變更，未套用過時結果。",
    "La traducción cambió durante la edición. No se aplicó el resultado anterior."
  ],
  "선택한 번역문만 AI 수정되었습니다.": [
    "Only the selected translation was edited with AI.",
    "選択した翻訳文のみ AI で編集しました。",
    "仅使用 AI 编辑了所选译文。",
    "僅使用 AI 編輯所選譯文。",
    "Solo se editó con IA la traducción seleccionada."
  ],
  "AI 번역 수정에 실패했습니다.": [
    "AI editing of translation failed.",
    "AI による翻訳編集に失敗しました。",
    "AI 编辑译文失败。",
    "AI 編輯譯文失敗。",
    "Falló la edición de la traducción con IA."
  ],
  "진행 중인 번역이 끝난 뒤 EN/KO 방향을 바꿔주세요.": [
    "Wait for translation to finish before changing language direction.",
    "翻訳が完了してから言語の方向を変更してください。",
    "请等待翻译完成后再切换语言方向。",
    "請等待翻譯完成後再切換語言方向。",
    "Espera a que termine la traducción antes de cambiar la dirección."
  ],
  "캐릭터 및 태그 연결 필터": [
    "Character and tag filter",
    "キャラクター・タグ連携フィルター",
    "角色和标签筛选",
    "角色與標籤篩選",
    "Filtro de personajes y etiquetas"
  ],
  "생성 유형 연결 필터": [
    "Generation type filter",
    "生成タイプ連携フィルター",
    "生成类型筛选",
    "生成類型篩選",
    "Filtro de tipos de generación"
  ],
  "추천할 원문 내용이 없습니다.": [
    "No original text to suggest keywords for.",
    "キーワードを提案する原文がありません。",
    "没有可用于推荐关键词的原文。",
    "沒有可用於推薦關鍵詞的原文。",
    "No hay original para sugerir palabras clave."
  ],
  "AI가 후보를 다시 검토하는 중…": [
    "AI is reviewing candidates…",
    "AI が候補を再検討中…",
    "AI 正在重新审核候选词…",
    "AI 正在重新審查候選詞…",
    "La IA está revisando las sugerencias…"
  ],
  "AI가 원문을 읽고 키워드를 추천하는 중…": [
    "AI is reading the original and suggesting keywords…",
    "AI が原文を読み、キーワードを提案中…",
    "AI 正在读取原文并推荐关键词…",
    "AI 正在讀取原文並推薦關鍵詞…",
    "La IA está leyendo el original y sugiriendo palabras clave…"
  ],
  "추천 중 원문이 변경되어 이전 결과를 적용하지 않았습니다.": [
    "The original changed while generating suggestions. The outdated result was not applied.",
    "提案中に原文が変更されたため、以前の結果は適用しませんでした。",
    "生成推荐期间原文已更改，未应用过时结果。",
    "產生推薦期間原文已變更，未套用過時結果。",
    "El original cambió al generar sugerencias. No se aplicó el resultado anterior."
  ],
  "키워드 추천에 실패했습니다.": [
    "Keyword suggestion failed.",
    "キーワードの提案に失敗しました。",
    "关键词推荐失败。",
    "關鍵詞推薦失敗。",
    "Falló la sugerencia de palabras clave."
  ],
  "추천 키워드를 어떻게 다시 고칠까요?": [
    "How should the suggested keywords be revised?",
    "提案したキーワードをどのように修正しますか？",
    "如何修改推荐的关键词？",
    "如何修改推薦的關鍵詞？",
    "¿Cómo quieres revisar las palabras clave sugeridas?"
  ],
  "키워드 삽입에 실패했습니다.": [
    "Could not insert keywords.",
    "キーワードを挿入できませんでした。",
    "无法插入关键词。",
    "無法插入關鍵詞。",
    "No se pudieron insertar las palabras clave."
  ],
  "일부 로어북 항목의 화면 구성을 완료하지 못했습니다. 원본 편집 화면으로 표시합니다.": [
    "Could not render some entries in the integrated layout. Showing the native editor instead.",
    "一部の項目を統合画面で表示できませんでした。標準の編集画面を表示します。",
    "部分条目无法在集成布局中显示，改为显示原生编辑器。",
    "部分項目無法在整合版面顯示，改為顯示原生編輯器。",
    "No se pudieron mostrar algunas entradas en el diseño integrado. Se muestra el editor nativo."
  ],
  "원본 로어북에서 해당 항목을 찾을 수 없습니다.": [
    "Could not find the entry in the original lorebook.",
    "元のロアブック内に項目が見つかりませんでした。",
    "原始世界书中找不到该条目。",
    "原始世界書中找不到該項目。",
    "No se encontró la entrada en el lorebook original."
  ],
  "독립 서재를 열지 못했습니다.": [
    "Could not open the standalone library.",
    "独立書庫を開けませんでした。",
    "无法打开独立书库。",
    "無法開啟獨立書庫。",
    "No se pudo abrir la biblioteca independiente."
  ],
  "현재 로어북의 항목을 불러오지 못했습니다.": [
    "Could not load the current lorebook's entries.",
    "現在のロアブックの項目を読み込めませんでした。",
    "无法加载当前世界书的条目。",
    "無法載入目前世界書的項目。",
    "No se pudieron cargar las entradas del lorebook actual."
  ],
  "항목 순서를 저장하지 못했습니다. 서버 연결을 확인해 주세요.": [
    "Could not save entry order. Check the server connection.",
    "項目の順序を保存できませんでした。サーバー接続を確認してください。",
    "无法保存条目顺序，请检查服务器连接。",
    "無法儲存項目順序，請檢查伺服器連線。",
    "No se pudo guardar el orden de las entradas. Comprueba la conexión al servidor."
  ],
  "번역이 취소되었습니다.": [
    "Translation canceled.",
    "翻訳をキャンセルしました。",
    "已取消翻译。",
    "已取消翻譯。",
    "Se canceló la traducción."
  ],
  "선택한 로어북 미번역 항목 번역": [
    "Translate missing entries in selected books",
    "選択した本の未翻訳項目を翻訳",
    "翻译所选书的未翻译条目",
    "翻譯所選書的未翻譯條目",
    "Traducir entradas pendientes de los libros seleccionados"
  ],
  "선택한 로어북 전체 재번역": [
    "Retranslate all entries in selected books",
    "選択した本の全項目を再翻訳",
    "重新翻译所选书的全部条目",
    "重新翻譯所選書的全部條目",
    "Volver a traducir todas las entradas seleccionadas"
  ],
  "토큰": [
    "Tokens",
    "トークン",
    "词元",
    "權杖",
    "Tokens"
  ],
  "눌러서 변경": [
    "Tap to change",
    "押して変更",
    "点击更改",
    "點擊變更",
    "Pulsa para cambiar"
  ]
});
