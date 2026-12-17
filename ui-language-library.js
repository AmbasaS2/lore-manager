// Extension-authored library UI only. Variants: en, ja, zh-CN, zh-TW, es; missing variants fall back to English.
export const LIBRARY_UI = Object.freeze({
  "캐릭터, 태그, 페르소나별로 조건을 고르세요. OR은 하나 이상, AND는 모두 일치해야 하며 NOT은 일치하면 제외합니다.": ["Choose conditions for characters, tags and personas. Match at least one OR item and all AND items. A matching NOT item rules the entry out.", "キャラクター、タグ、ペルソナごとに指定します。OR はいずれか、AND はすべてに一致、NOT は一致すると除外します。", "可为角色、标签和用户角色设置条件。OR 至少匹配一项，AND 必须全部匹配，NOT 匹配即排除。", "可為角色、標籤和使用者角色設定條件。OR 至少符合一項，AND 必須全部符合，NOT 符合即排除。", "Elige condiciones por personaje, etiqueta y persona. Deben coincidir al menos un OR y todos los AND. Un NOT coincidente excluye la entrada."],
  "페르소나": ["Persona", "ペルソナ", "用户角色", "使用者角色", "Persona"],
  "원문 토큰": ["Original tokens", "原文のトークン", "原文词元", "原文權杖", "Tokens del original"],
  "사용 설명": ["User guide", "使い方", "使用说明", "使用說明", "Guía de uso"],
  "발동 설정": ["Activation settings", "発動設定", "触发设置", "觸發設定", "Ajustes de activación"],
  "상시: 키워드가 없어도 사용해요.\n키워드: 대화에 지정한 단어가 나오면 사용해요.\n벡터: 비슷한 내용을 찾아 사용해요.\n주입 안 함: 이 로어는 사용하지 않아요.": ["Always on: no keyword needed.\nKeywords: use it when a chosen keyword matches.\nVector: find similar content in the vector store.\nNo injection: do not use this lore.", "常時はキーワードなし、キーワードは検索に一致した場合に発動します。\nベクトルはベクトルストアの類似検索を使い、無効は項目を使用しません。", "常驻无需关键词；关键词模式需匹配关键词。\n向量使用向量库的相似度搜索；禁用则不使用该条目。", "常駐不需關鍵詞；關鍵詞模式須匹配關鍵詞。\n向量使用向量庫的相似度搜尋；停用則不使用該條目。", "Constante se activa sin palabras clave; Palabras clave requiere coincidencias.\nVector usa búsqueda por similitud; Desactivado excluye la entrada."],
  "AI에게 이 로어를 어디에 보여줄지 골라요.\n캐릭터 설정 전후, 작가 노트·예시 대화 전후, 채팅 깊이, 아웃렛 중 선택할 수 있어요.": ["Choose where AI receives the lore.\nBefore/after character settings, author’s note or examples; chat depth or an outlet.", "発動した内容をプロンプトのどこに入れるか選択します。\nキャラクター定義・作者ノート・会話例の前後、チャット深度、アウトレットが選べます。", "决定触发内容在提示词中的位置：角色定义、作者注释或示例消息前后、聊天深度或出口。", "決定觸發內容在提示詞中的位置：角色定義、作者註釋或範例訊息前後、聊天深度或出口。", "Elige dónde insertar el contenido: antes/después de la definición, nota del autor o ejemplos, a cierta profundidad o en un outlet."],
  "같은 삽입 위치에 있는 로어의 배치 순서예요.\n그룹 우선 선택이 겹치면 숫자가 큰 쪽이 먼저 선택돼요.": ["Orders lore at the same insertion position.\nIf several group overrides qualify, the higher number wins.", "同じ挿入位置の項目の並び順です。\nグループ優先が複数ある場合は数値の大きい項目が優先されます。", "设置同一插入位置的条目顺序。\n多个组优先项竞争时，数值较大的优先。", "設定同一插入位置的條目順序。\n多個群組優先項競爭時，數值較大的優先。", "Ordena las entradas en la misma posición.\nSi compiten varias prioridades de grupo, gana el orden mayor."],
  "조건에 맞아도 얼마나 자주 발동할지 정해요.\n100 = 매번, 50 = 약 절반, 0 = 발동 안 함.\n확률 사용을 끄면 확률 검사를 하지 않아요.": ["How often eligible lore passes the chance check.\n100 = always, 50 = about half, 0 = never.\nTurn probability off to skip this check.", "発動確率を有効にすると条件成立後に確率判定します。\n100は常に、50は約半分、0は通過しません。\nオフでは判定を省きます。", "启用概率后，满足条件的条目进行概率检查：100 总是通过，50 约一半，0 从不通过。\n关闭则跳过检查。", "啟用機率後，符合條件的條目進行機率檢查：100 一律通過，50 約一半，0 不通過。\n關閉則跳過檢查。", "Con la probabilidad activada, las entradas elegibles pasan una prueba: 100 siempre, 50 la mitad, 0 nunca.\nDesactivarla omite la prueba."],
  "채팅 깊이에 삽입할 때만 사용해요.\n0 = 최신 메시지 뒤, 2 = 최근 두 메시지 앞.": ["Only for chat-depth insertion.\n0 = after the newest message; 2 = before the latest two.", "チャット深度の場合だけ使用します。\n0は最新メッセージの後、2は最新2件の前に挿入します。", "仅在聊天深度位置生效：0 在最新消息之后，2 在最近两条消息之前。", "僅在聊天深度位置生效：0 在最新訊息之後，2 在最近兩則訊息之前。", "Solo para profundidad del chat: 0 inserta después del último mensaje; 2 antes de los dos últimos."],
  "채팅 깊이에 넣는 내용을 시스템 지시, 사용자 또는 AI 메시지 중 무엇으로 보낼지 정해요.": ["For chat-depth insertion, choose system, user or assistant as the message role.", "チャット深度で挿入する内容の役割をシステム・ユーザー・アシスタントから選びます。", "在聊天深度位置选择插入内容的角色：系统、用户或助手。", "在聊天深度位置選擇插入內容的角色：系統、使用者或助理。", "A profundidad del chat, elige el rol del contenido: sistema, usuario o asistente."],
  "삽입 위치가 아웃렛일 때만 사용해요.\n프롬프트에서 같은 이름의 outlet 매크로를 쓰면 그 자리에 로어가 들어가요.": ["Only for Outlet insertion.\nA matching outlet macro in your prompt receives the lore.", "アウトレット選択時に名前を設定し、プロンプトで同名のoutletマクロを使うとその位置に内容を挿入します。", "选择出口位置后设置名称，在提示词中使用同名的 outlet 宏即可在该位置插入内容。", "選擇出口位置後設定名稱，在提示詞中使用同名的 outlet 巨集即可在該位置插入內容。", "Al elegir Outlet, indica un nombre y usa una macro outlet del mismo nombre en el prompt para insertar allí el contenido."],
  "한 줄에 키워드 하나씩 적어요. 하나라도 일치하면 발동해요(키워드 방식).\n예: 호그와트, Hogwarts. 번역 키워드는 확인용이며 원문으로 검색해요.": ["One keyword per line. In keyword mode, at least one must match.\nTranslations are for reading; matching uses the original keywords.", "1行に1つ入力します。\nキーワード方式では1つ以上の一致が必要です。\n翻訳キーワードは閲覧用で、検索は原文を使います。", "每行输入一个关键词。\n关键词模式至少匹配一个主要关键词。\n下方译文仅供阅读，搜索使用原文。", "每行輸入一個關鍵詞。\n關鍵詞模式至少匹配一個主要關鍵詞。\n下方譯文僅供閱讀，搜尋使用原文。", "Escribe una palabra clave por línea.\nEl modo por palabras requiere al menos una coincidencia primaria.\nLas traducciones son de lectura; la búsqueda usa el original."],
  "기본 키워드가 맞으면 추가 조건을 확인해요.\n하나 이상 / 모두 일치 / 모두 일치하면 제외 / 하나라도 일치하면 제외.\n추가 키워드 사용을 끄면 확인하지 않아요.": ["After a primary match, check extra keywords.\nAny matches, all match, exclude if all match, or exclude if any match.\nTurn additional keywords off to skip this check.", "追加キーワードを有効にすると主キーワード一致後に、いずれか一致・すべて一致・すべて一致で除外・いずれか一致で除外を判定します。\nオフでは追加検索しません。", "启用次要关键词后，在主要关键词匹配时检查：任一匹配、全部匹配、全部匹配则排除、任一匹配则排除。\n关闭则不检查。", "啟用次要關鍵詞後，在主要關鍵詞匹配時檢查：任一匹配、全部匹配、全部匹配則排除、任一匹配則排除。\n關閉則不檢查。", "Activa las palabras secundarias para aplicar una regla tras una coincidencia primaria: cualquiera, todas, excluir si todas o excluir si alguna.\nApagado las ignora."],
  "최근 몇 개의 채팅에서 키워드를 찾아볼지 정해요.\n비워 두면 전체 로어북 설정을 따라가요.": ["How many recent messages to scan.\nBlank uses the global World Info setting.", "直近何件のメッセージを検索するか指定します。\n空欄なら全体の検索深度を使います。", "设定扫描最近几条消息。\n留空使用全局世界书搜索深度。", "設定掃描最近幾則訊息。\n留空使用全域世界書搜尋深度。", "Cuántos mensajes recientes buscar.\nEn blanco usa la profundidad global de World Info."],
  "켜면 Rose와 rose를 다른 단어로 봐요.\n끄면 같게 봐요. 기본값은 전체 설정을 따라가요.": ["On: Rose and rose are different.\nOff: they match. Default follows the global setting.", "オンはRoseとroseを区別し、オフは区別しません。\nデフォルトは全体設定に従います。", "开启时区分 Rose 和 rose；关闭时不区分。\n默认遵循全局设置。", "開啟時區分 Rose 和 rose；關閉時不區分。\n預設遵循全域設定。", "Activado distingue Rose de rose; desactivado ignora mayúsculas.\nPredeterminado sigue el ajuste global."],
  "켜면 king만 일치하고 liking은 일치하지 않아요.\n기본값은 전체 설정을 따라가요. 언어별 단어 구분에 따라 다를 수 있어요.": ["On: king matches the whole word, not liking.\nDefault follows the global setting. Word boundaries vary by language.", "オンではkingという単語全体に一致し、likingの一部には一致しません。\nデフォルトは全体設定です。\n言語の単語境界によって結果は異なります。", "开启时匹配独立单词 king，不匹配 liking 中的片段。\n默认遵循全局设置，结果取决于语言的词边界。", "開啟時匹配獨立單詞 king，不匹配 liking 中的片段。\n預設遵循全域設定，結果取決於語言的詞界線。", "Activado coincide con la palabra completa king, no dentro de liking.\nPredeterminado sigue el ajuste global.\nDepende de los límites de palabra del idioma."],
  "다른 로어에서 키워드를 발견해도 이 로어는 연쇄 발동하지 않아요.\n일반 채팅 검색은 그대로 해요.": ["Stops this lore from activating through another lore’s text.\nNormal chat scanning still applies.", "オンにすると他項目の本文内のキーワードだけでは発動しません。\n通常検索には参加します。", "开启后不会仅因其他条目的正文包含关键词而触发，仍参与普通搜索。", "開啟後不會僅因其他條目的正文包含關鍵詞而觸發，仍參與一般搜尋。", "Activado impide que se active solo por palabras clave de otra entrada.\nSigue participando en búsquedas normales."],
  "이 로어가 발동해도 본문으로 다른 로어를 연쇄 발동시키지 않아요.": ["Stops this lore’s text from triggering other lore.", "オンにすると発動した本文を使って他項目を連鎖的に発動させません。", "开启后，本条目触发的正文不会继续递归触发其他条目。", "開啟後，本條目觸發的正文不會繼續遞迴觸發其他條目。", "Activado impide que el contenido de esta entrada active otras de forma recursiva."],
  "1 이상이면 처음 채팅 검색에서는 제외하고 지정한 연쇄 검색 단계부터 발동해요.\n0 = 단계 제한 없음.": ["1 or more skips the initial chat scan and allows activation from that recursive step.\n0 = no step restriction.", "1以上を指定すると最初の会話検索では除外され、指定した再帰レベルから発動できます。\n0は制限なしです。", "设为 1 以上时跳过初次聊天搜索，从指定的递归层级起才可触发。\n0 不限制递归层级。", "設為 1 以上時跳過初次聊天搜尋，從指定的遞迴層級起才可觸發。\n0 不限制遞迴層級。", "Un valor de 1 o más omite la búsqueda inicial y permite activarse desde ese nivel recursivo.\n0 elimina la restricción."],
  "켜면 다른 조건을 만족했을 때 로어북 예산이 부족해도 넣을 수 있어요.\n모델의 실제 컨텍스트 한도가 늘어나는 건 아니에요.": ["Allows eligible lore even when the World Info token budget runs short.\nDoes not increase the model’s context limit.", "オンでは条件を満たせばWorld Infoのトークン予算を超えて含められます。\nモデルのコンテキスト上限は増えません。", "开启后，符合条件的条目可绕过世界书词元预算，但不会增加模型上下文上限。", "開啟後，符合條件的條目可略過世界書權杖預算，但不會增加模型上下文上限。", "Activado permite que las entradas elegibles omitan el presupuesto de World Info; no aumenta el contexto del modelo."],
  "빠른 응답(Quick Replies) 자동 실행 ID와 연결해요.\n자동화를 안 쓰면 비워 두세요.": ["Connects to a Quick Replies automation ID.\nLeave blank if you do not use it.", "Quick Repliesの自動実行IDに連携します。\n自動化を使わない場合は空欄にします。", "关联 Quick Replies 自动执行 ID。\n不使用自动化时留空。", "連結 Quick Replies 自動執行 ID。\n不使用自動化時留空。", "Vincula un ID de automatización de Quick Replies.\nDéjalo vacío si no usas automatización."],
  "같은 그룹의 로어 중 조건에 맞는 하나만 선택해요.\n예: 맑음·비를 weather 그룹으로 묶으면 두 날씨가 동시에 나오지 않아요.": ["Choose one qualifying lore from the same group.\nExample: group sunny and rainy as weather to avoid both at once.", "同じ名前のグループ内で条件を満たす項目から1つ選びます。\n晴れと雨をweatherにまとめれば重複挿入を防げます。", "同名组中的多个条目满足条件时选一个。\n例如将晴天和雨天放入 weather 组，避免同时插入两种天气。", "同名群組中的多個條目符合條件時選一個。\n例如將晴天和雨天放入 weather 群組，避免同時插入兩種天氣。", "Elige una entrada elegible de un mismo grupo.\nPor ejemplo, Sol y Lluvia en weather evitan inyectar ambos estados."],
  "우선 선택이 없는 그룹에서 뽑힐 비중이에요.\n200은 100의 두 배 비중이에요. 200% 확률이라는 뜻은 아니에요.": ["Selection weight when no group override applies.\n200 has twice the weight of 100, not a 200% chance.", "優先項目がないときの相対的な選択の重みです。\n200は100の2倍の重みで、200%の確率ではありません。", "没有组优先项时的相对选择权重。\n200 是 100 的两倍权重，并非 200% 的概率。", "沒有群組優先項時的相對選擇權重。\n200 是 100 的兩倍權重，並非 200% 的機率。", "Peso relativo si no hay prioridad de grupo.\n200 pesa el doble de 100; no es una probabilidad del 200%."],
  "같은 그룹에서 맞은 키워드가 더 많은 로어를 우선해요.\n기본값은 전체 설정, 사용 안 함은 점수 비교 끄기예요.": ["Prefers the group candidate with more matching keywords.\nDefault follows global settings; Off skips score comparison.", "同じグループ内で一致キーワードが多い候補を優先します。\nデフォルトは全体設定、オフはスコア比較を無効にします。", "优先同组中匹配关键词更多的候选项。\n默认遵循全局设置，关闭则不比较评分。", "優先同群組中匹配關鍵詞更多的候選項。\n預設遵循全域設定，關閉則不比較評分。", "Prioriza candidatos con más coincidencias en el grupo.\nPredeterminado sigue el ajuste global; desactivado omite la puntuación."],
  "켜면 같은 그룹의 다른 로어보다 먼저 선택해요.\n여러 개를 켰다면 순서 값이 높은 쪽이 우선이에요.": ["On: prefer this lore over other group candidates.\nIf several have priority, the higher Order wins.", "オンでは同じグループの他候補より優先されます。\n優先項目が複数なら順序の値が大きい項目を選びます。", "开启后优先选择该条目。\n多个优先项竞争时，顺序数值较大的优先。", "開啟後優先選擇該條目。\n多個優先項競爭時，順序數值較大的優先。", "Activado prioriza esta entrada sobre otras del grupo.\nSi hay varias, gana el orden mayor."],
  "발동한 로어를 몇 메시지 더 유지할지 정해요.\n3 = 키워드가 다시 안 나와도 3개 메시지 동안 유지. 비우면 꺼져요.": ["Keep activated lore for a set number of messages.\n3 = keep for three messages even without another match. Blank disables it.", "発動後に何件のメッセージの間維持するか指定します。\n例えば3ならその期間は再一致がなくても有効です。\n空欄で無効です。", "设定触发后持续的消息数。\n例如 3 表示持续期间无需再次匹配关键词。\n留空禁用持续。", "設定觸發後持續的訊息數。\n例如 3 表示持續期間無需再次匹配關鍵詞。\n留空停用持續。", "Cuántos mensajes sigue activa tras activarse.\nPor ejemplo, 3 la mantiene activa en ese período sin nuevas coincidencias.\nEn blanco desactiva persistencia."],
  "발동이 끝난 뒤 몇 메시지 동안 쉬게 할지 정해요.\n비우면 바로 다시 발동 조건을 확인해요.": ["Messages to wait after activation ends.\nBlank lets it qualify again immediately.", "発動終了後、指定したメッセージ数の間は再発動しません。\n空欄なら待機せず再判定できます。", "触发结束后，指定消息数内不能再次触发。\n留空则无需冷却即可重新检查。", "觸發結束後，指定訊息數內不能再次觸發。\n留空則無需冷卻即可重新檢查。", "Impide reactivarla durante esos mensajes tras terminar la activación.\nEn blanco permite comprobar sin espera."],
  "채팅이 몇 개 쌓인 뒤부터 발동할지 정해요.\n10 = 10개 쌓인 뒤부터. 비우면 제한 없어요.": ["Minimum number of chat messages before activation.\n10 = wait until ten messages. Blank removes this limit.", "チャットに指定件数以上のメッセージがたまってから発動できます。\n10なら10件未満では発動しません。\n空欄は制限なしです。", "聊天达到指定消息数后才允许触发。\n例如 10 表示不足 10 条时不触发。\n留空无限制。", "聊天達到指定訊息數後才允許觸發。\n例如 10 表示不足 10 則時不觸發。\n留空無限制。", "Permite activación solo cuando el chat alcanza esa cantidad de mensajes.\n10 exige al menos diez.\nEn blanco no hay restricción."],
  "드롭다운에서 원하는 캐릭터나 태그를 선택해요. ×로 제거할 수 있어요.\n아무것도 고르지 않으면 캐릭터 제한이 없습니다.": ["Pick characters or tags from the dropdown. Use × to remove one.\nNothing selected means no character restriction.", "ドロップダウンからキャラクターやタグを追加し、×で選択を取り消します。\n対象なしならキャラクター制限はありません。", "从下拉菜单选择角色，标签也同样添加；点击 × 移除选项。\n未选择任何目标时不限制角色。", "從下拉選單選擇角色，標籤也同樣新增；點擊 × 移除選項。\n未選擇任何目標時不限制角色。", "Elige personajes y etiquetas en sus listas.\nPulsa × para quitar una selección.\nSin objetivos no hay restricción de personajes."],
  "끄면 선택한 캐릭터·태그에만 적용해요.\n켜면 선택한 대상을 제외해요.": ["Off: allow selected characters or tags.\nOn: exclude the selected targets.", "オフでは選択したキャラクターやタグを許可し、オンではそれらを除外します。", "关闭时仅允许所选角色或标签，开启时反而排除这些目标。", "關閉時僅允許所選角色或標籤，開啟時反而排除這些目標。", "Desactivado permite los personajes o etiquetas seleccionados; activado los excluye."],
  "일반 답변, 이어쓰기, 스와이프, 재생성, 사용자 대사, 백그라운드 중 체크한 상황에서만 사용해요.\n아무것도 체크하지 않으면 모두 허용해요.": ["Use lore only for checked types: normal, continue, swipe, regenerate, impersonate or quiet.\nNothing checked means all types are allowed.", "通常・続き・スワイプ・再生成・ユーザー発言生成・バックグラウンド生成のうち選択した場合だけ許可します。\n未選択なら制限なしです。", "仅在所勾选的生成类型中允许触发：普通、继续、滑动、重新生成、代替用户发言、后台生成。\n全部不选则无限制。", "僅在所勾選的生成類型中允許觸發：一般、繼續、滑動、重新生成、代替使用者發言、背景生成。\n全部不選則無限制。", "Permite activación solo en los tipos marcados: normal, continuar, swipe, regenerar, suplantar o generación silenciosa.\nSin marcas no hay restricción."],
  "대화 외에도 키워드를 찾을 곳을 골라요.\n체크한 페르소나, 캐릭터 설명·성격·깊이 프롬프트, 시나리오, 제작자 노트도 검색해요.": ["Choose what else to scan besides chat.\nChecked persona/character descriptions, personality, depth prompt, scenario and creator notes are scanned too.", "選択したペルソナ説明、キャラクター説明・性格・深度プロンプト、シナリオ、作者ノートも検索します。\n未選択の対象は追加検索しません。", "同时扫描勾选的用户角色描述、角色描述/性格/深度提示词、场景、作者备注。\n未勾选的来源不加入额外搜索。", "同時掃描勾選的使用者角色描述、角色描述／性格／深度提示詞、情境、作者備註。\n未勾選的來源不加入額外搜尋。", "Busca también en las fuentes marcadas: descripción de persona, descripción/personalidad/prompt de profundidad del personaje, escenario y notas del creador.\nLas demás no se añaden."],
  "발동 방식": ["Activation mode", "発動方式", "触发方式", "觸發方式", "Modo de activación"],
  "삽입 위치": ["Insertion position", "挿入位置", "插入位置", "插入位置", "Posición de inserción"],
  "캐릭터 설정 전": ["Before character definitions", "キャラクター定義の前", "角色定义之前", "角色定義之前", "Antes de la definición del personaje"],
  "캐릭터 설정 후": ["After character definitions", "キャラクター定義の後", "角色定义之后", "角色定義之後", "Después de la definición del personaje"],
  "작가 노트 전": ["Before author's note", "作者ノートの前", "作者注释之前", "作者註釋之前", "Antes de la nota del autor"],
  "작가 노트 후": ["After author's note", "作者ノートの後", "作者注释之后", "作者註釋之後", "Después de la nota del autor"],
  "채팅 깊이": ["At chat depth", "チャット深度", "聊天深度", "聊天深度", "Profundidad del chat"],
  "예시 대화 전": ["Before example messages", "会話例の前", "示例消息之前", "範例訊息之前", "Antes de los ejemplos"],
  "예시 대화 후": ["After example messages", "会話例の後", "示例消息之后", "範例訊息之後", "Después de los ejemplos"],
  "아웃렛": ["Outlet", "アウトレット", "出口", "出口", "Outlet"],
  "아웃렛 이름": ["Outlet name", "アウトレット名", "出口名称", "出口名稱", "Nombre del outlet"],
  "발동 확률 (%)": ["Activation probability (%)", "発動確率 (%)", "触发概率 (%)", "觸發機率 (%)", "Probabilidad de activación (%)"],
  "발동 확률 사용": ["Use activation probability", "発動確率を使用", "使用触发概率", "使用觸發機率", "Usar probabilidad de activación"],
  "삽입 깊이": ["Insertion depth", "挿入深度", "插入深度", "插入深度", "Profundidad de inserción"],
  "역할": ["Role", "役割", "角色", "角色", "Rol"],
  "시스템": ["System", "システム", "系统", "系統", "Sistema"],
  "사용자": ["User", "ユーザー", "用户", "使用者", "Usuario"],
  "어시스턴트": ["Assistant", "アシスタント", "助手", "助理", "Asistente"],
  "기본 키워드": ["Primary keywords", "主キーワード", "主要关键词", "主要關鍵詞", "Palabras clave principales"],
  "추가 키워드": ["Secondary keywords", "追加キーワード", "次要关键词", "次要關鍵詞", "Palabras clave secundarias"],
  "번역된 기본 키워드": ["Translated primary keywords", "翻訳済み主キーワード", "已翻译主要关键词", "已翻譯主要關鍵詞", "Palabras clave principales traducidas"],
  "번역된 추가 키워드": ["Translated secondary keywords", "翻訳済み追加キーワード", "已翻译次要关键词", "已翻譯次要關鍵詞", "Palabras clave secundarias traducidas"],
  "한 줄에 하나씩": ["One per line", "1行に1つ", "每行一个", "每行一個", "Una por línea"],
  "추가 키워드 조건": ["Secondary keyword logic", "追加キーワード条件", "次要关键词条件", "次要關鍵詞條件", "Lógica de palabras secundarias"],
  "하나 이상 일치": ["Any match", "いずれか一致", "任一匹配", "任一匹配", "Coincide cualquiera"],
  "모두 일치": ["All match", "すべて一致", "全部匹配", "全部匹配", "Coinciden todas"],
  "모두 일치하면 제외": ["Exclude if all match", "すべて一致で除外", "全部匹配则排除", "全部匹配則排除", "Excluir si coinciden todas"],
  "하나라도 일치하면 제외": ["Exclude if any match", "いずれか一致で除外", "任一匹配则排除", "任一匹配則排除", "Excluir si coincide alguna"],
  "검색 깊이": ["Scan depth", "検索深度", "扫描深度", "掃描深度", "Profundidad de búsqueda"],
  "추가 키워드 사용": ["Use secondary keywords", "追加キーワードを使用", "使用次要关键词", "使用次要關鍵詞", "Usar palabras secundarias"],
  "세부 발동 조건": ["Advanced activation", "詳細発動条件", "高级触发条件", "進階觸發條件", "Activación avanzada"],
  "대소문자 구분": ["Case sensitive", "大文字・小文字を区別", "区分大小写", "區分大小寫", "Distinguir mayúsculas"],
  "단어 전체 일치": ["Match whole words", "単語全体に一致", "全词匹配", "全詞匹配", "Coincidir palabras completas"],
  "재귀 발동 제외": ["Exclude from recursion", "再帰発動から除外", "排除递归触发", "排除遞迴觸發", "Excluir de recursión"],
  "다른 로어의 재귀 발동 방지": ["Prevent triggering other entries", "他の項目の再帰発動を防止", "阻止触发其他条目", "阻止觸發其他條目", "Impedir que active otras entradas"],
  "토큰 예산 무시": ["Ignore token budget", "トークン予算を無視", "忽略令牌预算", "忽略權杖預算", "Ignorar presupuesto de tokens"],
  "재귀 발동 단계 (0 = 끔)": ["Recursion level (0 = off)", "再帰レベル (0 = オフ)", "递归级别 (0 = 关闭)", "遞迴級別 (0 = 關閉)", "Nivel de recursión (0 = no)"],
  "자동화 ID": ["Automation ID", "自動化 ID", "自动化 ID", "自動化 ID", "ID de automatización"],
  "포함 그룹": ["Inclusion group", "包含グループ", "包含组", "包含群組", "Grupo de inclusión"],
  "그룹 가중치": ["Group weight", "グループの重み", "组权重", "群組權重", "Peso del grupo"],
  "그룹 점수 사용": ["Use group scoring", "グループスコアを使用", "使用组评分", "使用群組評分", "Usar puntuación de grupo"],
  "그룹 우선 선택": ["Prioritize within group", "グループ内で優先", "组内优先", "群組內優先", "Priorizar en el grupo"],
  "유지": ["Sticky", "維持", "持续", "持續", "Persistencia"],
  "재발동 대기": ["Cooldown", "クールダウン", "冷却", "冷卻", "Enfriamiento"],
  "첫 발동 지연": ["Initial delay", "初回遅延", "初始延迟", "初始延遲", "Retardo inicial"],
  "선택 대상 제외": ["Exclude selected", "選択対象を除外", "排除所选对象", "排除所選對象", "Excluir selección"],
  "생성 유형": ["Generation types", "生成タイプ", "生成类型", "生成類型", "Tipos de generación"],
  "이어쓰기": ["Continue", "続き", "续写", "續寫", "Continuar"],
  "스와이프": ["Swipe", "スワイプ", "滑动", "滑動", "Deslizar"],
  "재생성": ["Regenerate", "再生成", "重新生成", "重新生成", "Regenerar"],
  "사용자 대사 생성": ["Impersonate", "ユーザーの発言を生成", "代写用户消息", "代寫使用者訊息", "Suplantar usuario"],
  "백그라운드 생성": ["Quiet generation", "バックグラウンド生成", "后台生成", "背景生成", "Generación silenciosa"],
  "추가 검색 대상": ["Additional matching sources", "追加の検索対象", "附加匹配来源", "附加匹配來源", "Fuentes de búsqueda adicionales"],
  "페르소나 설명": ["Persona description", "ペルソナ説明", "用户角色描述", "使用者角色描述", "Descripción de persona"],
  "캐릭터 설명": ["Character description", "キャラクター説明", "角色描述", "角色描述", "Descripción de personaje"],
  "캐릭터 성격": ["Character personality", "キャラクターの性格", "角色性格", "角色性格", "Personalidad del personaje"],
  "캐릭터 깊이 프롬프트": ["Character depth prompt", "キャラクター深度プロンプト", "角色深度提示词", "角色深度提示詞", "Prompt de profundidad del personaje"],
  "시나리오": ["Scenario", "シナリオ", "场景", "情境", "Escenario"],
  "제작자 노트": ["Creator notes", "制作者ノート", "创作者注释", "創作者註釋", "Notas del creador"],
  "숫자 범위를 확인해주세요.": ["Check the numeric range.", "数値の範囲を確認してください。", "请检查数字范围。", "請檢查數字範圍。", "Comprueba el rango numérico."],
  "기본값": ["Default", "デフォルト", "默认", "預設", "Predeterminado"],
  "사용": ["On", "使用", "开启", "開啟", "Activado"],
  "사용 안 함": ["Off", "使用しない", "关闭", "關閉", "Desactivado"],
  "선택": ["Select", "選択", "选择", "選擇", "Seleccionar"],
  "일반": ["Normal", "通常", "普通", "一般", "Normal"],
  "캐릭터": ["Character", "キャラクター", "角色", "角色", "Personaje"],
  "태그": ["Tag", "タグ", "标签", "標籤", "Etiqueta"],
  "로어북 전체와 연결된 번역 기록을 영구 삭제하시겠습니까?": ["Permanently delete this lorebook and its translations?", "ロアブック全体と翻訳記録を完全に削除しますか？", "永久删除世界书及其翻译记录？", "永久刪除世界書及其翻譯記錄？", "¿Eliminar permanentemente este lorebook y sus traducciones?"],
  "공유 중인 이미지와 공용 태그는 유지됩니다.": ["Shared images and common tags will be kept.", "共有画像と共通タグは保持されます。", "共享图片和公共标签将保留。", "共享圖片和共用標籤將保留。", "Se conservarán las imágenes compartidas y las etiquetas comunes."],
  "모든 로어북에서 이 태그를 삭제하시겠습니까?": ["Remove this tag from every lorebook?", "すべてのロアブックからこのタグを削除しますか？", "从所有世界书中删除此标签？", "從所有世界書中刪除此標籤？", "¿Eliminar esta etiqueta de todos los lorebooks?"],
  "삭제 중…": ["Deleting…", "削除中…", "正在删除…", "正在刪除…", "Eliminando…"],
  "이름 변경": ["Rename", "名前を変更", "重命名", "重新命名", "Cambiar nombre"],
  "로어북 삭제": ["Delete lorebook", "ロアブックを削除", "删除世界书", "刪除世界書", "Eliminar lorebook"],
  "로어북 이름 변경": ["Rename lorebook", "ロアブック名の変更", "重命名世界书", "重新命名世界書", "Cambiar nombre del lorebook"],
  "새 이름": ["New name", "新しい名前", "新名称", "新名稱", "Nuevo nombre"],
  " · 로어북 메뉴": [" · Lorebook menu", " · ロアブックメニュー", " · 世界书菜单", " · 世界書選單", " · Menú del lorebook"],
  "클릭하여 열기 · 우클릭 또는 길게 눌러 로어북 관리": ["Click to open; right-click or hold to manage", "クリックで開く、右クリックまたは長押しで管理", "点击打开，右键或长按管理", "點擊開啟，右鍵或長按管理", "Pulsa para abrir; clic derecho o pulsación larga para gestionar"],
  "'{0}' 로어북 전체와 연결된 번역 기록을 영구 삭제하시겠습니까? 공유 중인 이미지와 공용 태그는 유지됩니다.": ["Permanently delete the entire lorebook '{0}' and its translations? Shared images and common tags will be kept.", "ロアブック「{0}」全体と翻訳記録を完全に削除しますか？共有画像と共通タグは保持されます。", "永久删除世界书“{0}”及其翻译记录？共享图片和公共标签将保留。", "永久刪除世界書「{0}」及其翻譯記錄？共享圖片和共用標籤將保留。", "¿Eliminar permanentemente «{0}» y sus traducciones? Se conservarán las imágenes compartidas y las etiquetas comunes."],
  "로어북 이름을 변경했습니다.": ["Lorebook renamed.", "ロアブック名を変更しました。", "世界书已重命名。", "世界書已重新命名。", "Nombre del lorebook cambiado."],
  "로어북을 삭제했습니다.": ["Lorebook deleted.", "ロアブックを削除しました。", "世界书已删除。", "世界書已刪除。", "Lorebook eliminado."],
  "로어북 삭제 실패: ": ["Lorebook deletion failed: ", "ロアブックの削除に失敗しました：", "世界书删除失败：", "世界書刪除失敗：", "Error al eliminar el lorebook: "],
  "{0} 태그 이름 변경": ["Rename tag {0}", "タグ {0} の名前を変更", "重命名标签 {0}", "重新命名標籤 {0}", "Cambiar nombre de etiqueta {0}"],
  "태그 이름을 변경했습니다.": ["Tag renamed.", "タグ名を変更しました。", "标签已重命名。", "標籤已重新命名。", "Etiqueta renombrada."],
  "이미 사용 중인 태그 이름입니다.": ["This tag name is already used.", "このタグ名は使用済みです。", "此标签名称已存在。", "此標籤名稱已存在。", "Este nombre de etiqueta ya existe."],
  "로어북 파일은 변경됐지만 번역 기록 정리를 완료하지 못했습니다.": ["Lorebook file changed, but translation cleanup failed.", "ロアブックは変更されましたが翻訳記録の整理に失敗しました。", "世界书文件已更改，但翻译记录整理失败。", "世界書檔案已變更，但翻譯記錄整理失敗。", "Se cambió el lorebook, pero no se pudieron limpiar las traducciones."],
  "로어북 파일은 변경됐지만 서재 정보 저장을 완료하지 못했습니다.": ["Lorebook file changed, but shelf metadata could not be saved.", "ロアブックは変更されましたが書庫情報の保存に失敗しました。", "世界书文件已更改，但书库信息保存失败。", "世界書檔案已變更，但書庫資訊儲存失敗。", "Se cambió el lorebook, pero no se guardaron los datos de la biblioteca."],
  "로어북 파일은 삭제됐지만 실리태번 목록 갱신 중 오류가 발생했습니다.": ["Lorebook deleted, but SillyTavern's list could not be refreshed.", "ロアブックは削除されましたが、SillyTavernの一覧更新に失敗しました。", "世界书已删除，但 SillyTavern 列表刷新失败。", "世界書已刪除，但 SillyTavern 清單更新失敗。", "Lorebook eliminado, pero no se actualizó la lista de SillyTavern."],
  "로어북은 삭제됐지만 일부 캐릭터 연결을 정리하지 못했습니다.": ["Lorebook deleted, but some character links could not be cleaned up.", "ロアブックは削除されましたがキャラクターリンクの整理に失敗しました。", "世界书已删除，但部分角色关联未清理。", "世界書已刪除，但部分角色關聯未整理。", "Lorebook eliminado, pero algunos vínculos de personajes no se limpiaron."],
  "로어북 목록을 다시 불러와 주세요.": ["Reload the lorebook list.", "ロアブック一覧を再読み込みしてください。", "请重新加载世界书列表。", "請重新載入世界書清單。", "Vuelve a cargar la lista de lorebooks."],

  "인물 목록": ["People", "人物一覧", "人物列表", "人物列表", "Personajes"],
  "저장 시 번역문도 자동 갱신됩니다.": ["Saving also updates the translation automatically.", "保存すると翻訳文も自動更新されます。", "保存时也会自动更新译文。", "儲存時也會自動更新譯文。", "Al guardar se actualizará también la traducción."],
  "저장 시 원문만 변경됩니다.": ["Saving changes only the original.", "保存すると原文のみ変更されます。", "保存时仅修改原文。", "儲存時僅修改原文。", "Al guardar solo cambiará el original."],
  "저장 시 원문에도 자동 반영됩니다.": ["Saving also updates the original automatically.", "保存すると原文にも自動反映されます。", "保存时也会自动同步到原文。", "儲存時也會自動同步到原文。", "Al guardar se actualizará también el original."],
  "저장 시 번역문만 변경됩니다.": ["Saving changes only the translation.", "保存すると翻訳文のみ変更されます。", "保存时仅修改译文。", "儲存時僅修改譯文。", "Al guardar solo cambiará la traducción."],
  "원문 제목 수정": ["Edit original title", "原文タイトルを編集", "编辑原文标题", "編輯原文標題", "Editar título original"],
  "번역 제목 수정": ["Edit translated title", "翻訳タイトルを編集", "编辑译文标题", "編輯譯文標題", "Editar título traducido"],
  "제목 수정": ["Edit title", "タイトルを編集", "编辑标题", "編輯標題", "Editar título"],
  "항목 삭제": ["Delete entry", "項目を削除", "删除条目", "刪除項目", "Eliminar entrada"],
  "이 로어북 항목의 원문과 번역 기록을 함께 삭제하시겠습니까?": ["Delete this lorebook entry and its saved translations?", "このロアブック項目と保存済みの翻訳を削除しますか？", "同时删除此世界书条目及其翻译记录？", "同時刪除此世界書項目及其翻譯記錄？", "¿Eliminar esta entrada y sus traducciones guardadas?"],
  "이미지 삭제": ["Delete image", "画像を削除", "删除图片", "刪除圖片", "Eliminar imagen"],
  "이 로어의 이미지 파일을 삭제하시겠습니까?": ["Delete this entry's image file?", "この項目の画像ファイルを削除しますか？", "删除此条目的图片文件？", "刪除此項目的圖片檔案？", "¿Eliminar el archivo de imagen de esta entrada?"],
  "이미지가 삭제되었습니다.": ["Image deleted.", "画像を削除しました。", "图片已删除。", "圖片已刪除。", "Imagen eliminada."],
  "이미지 삭제 실패: ": ["Image deletion failed: ", "画像の削除に失敗しました：", "删除图片失败：", "刪除圖片失敗：", "Error al eliminar la imagen: "],
  "기존 이미지는 다른 곳에서 사용 중이거나 직접 업로드한 파일이 아니어서 유지했습니다.": ["The old image was retained because it is shared or was not uploaded by this extension.", "既存の画像は共有中、またはこの拡張機能からアップロードされていないため保持しました。", "旧图片正在其他位置使用，或并非由此扩展上传，因此已保留。", "舊圖片正在其他位置使用，或並非由此擴充功能上傳，因此已保留。", "Se conservó la imagen anterior porque está compartida o no fue subida por esta extensión."],
  "새 이미지는 저장했지만 기존 이미지 파일은 삭제하지 못했습니다.": ["The new image was saved, but the old file could not be deleted.", "新しい画像は保存されましたが、以前の画像ファイルを削除できませんでした。", "新图片已保存，但无法删除旧图片文件。", "新圖片已儲存，但無法刪除舊圖片檔案。", "Se guardó la imagen nueva, pero no se pudo eliminar el archivo anterior."],
  "원문 항목은 삭제되었지만 번역 기록 정리를 완료하지 못했습니다.": ["The original entry was deleted, but translation cleanup failed.", "原文項目は削除されましたが、翻訳記録の整理に失敗しました。", "原文条目已删除，但未能清理翻译记录。", "原文項目已刪除，但未能清理翻譯記錄。", "Se eliminó la entrada original, pero no se pudo limpiar su traducción."],
  "관리": ["Manage", "管理", "管理", "管理", "Gestionar"],
  "태그 관리": ["Manage tags", "タグを管理", "管理标签", "管理標籤", "Gestionar etiquetas"],
  "순서 변경: {0}": ["Reorder: {0}", "並び替え：{0}", "调整顺序：{0}", "調整順序：{0}", "Reordenar: {0}"],
  "{0} 태그 삭제": ["Delete tag {0}", "タグ {0} を削除", "删除标签 {0}", "刪除標籤 {0}", "Eliminar etiqueta {0}"],
  "'{0}' 태그를 모든 로어북에서 삭제하시겠습니까?": ["Delete the tag '{0}' from every lorebook?", "タグ「{0}」をすべてのロアブックから削除しますか？", "从所有世界书删除标签“{0}”？", "從所有世界書刪除標籤「{0}」？", "¿Eliminar la etiqueta «{0}» de todos los lorebooks?"],
  "완료": ["Done", "完了", "完成", "完成", "Listo"],
  "빠른 안내": ["Quick guide", "クイックガイド", "快速指南", "快速指南", "Guía rápida"],
  "주입 방식": ["Injection mode", "挿入方式", "注入方式", "注入方式", "Modo de inserción"],
  "상시": ["Always on", "常時", "始终启用", "永遠啟用", "Siempre activo"],
  "키워드": ["Keywords", "キーワード", "关键词", "關鍵字", "Palabras clave"],
  "벡터": ["Vector", "ベクトル", "向量", "向量", "Vector"],
  "주입 안 함": ["No injection", "挿入しない", "不注入", "不注入", "Sin inserción"],
  "편집 또는 저장을 마친 후 주입 방식을 변경해 주세요.": ["Finish editing or saving before changing the injection mode.", "編集または保存を終えてから挿入方式を変更してください。", "请先完成编辑或保存，再更改注入方式。", "請先完成編輯或儲存，再變更注入方式。", "Termina de editar o guardar antes de cambiar el modo de inserción."],
  "확인": ["Confirm", "確認", "确认", "確認", "Confirmar"],
  "번역문이 없습니다. 번역할까요?": ["No translation is saved. Translate now?", "翻訳文がありません。翻訳しますか？", "没有已保存的译文。现在翻译吗？", "沒有已儲存的譯文。現在翻譯嗎？", "No hay traducción guardada. ¿Traducir ahora?"],
  "번역문 직접 작성": ["Write translation manually", "翻訳文を手動で作成", "手动编写译文", "手動撰寫譯文", "Escribir traducción manualmente"],
  "서재": ["Shelf", "書庫", "书架", "書架", "Biblioteca"],
  "열람": ["Reader", "閲覧", "阅读", "閱讀", "Lectura"],
  "목차": ["Contents", "目次", "目录", "目錄", "Índice"],
  "카드파일": [
    "Card file",
    "カードファイル",
    "卡片档案",
    "卡片檔案",
    "Fichero"
  ],
  "메모리": [
    "Memory",
    "メモリー",
    "记忆",
    "記憶",
    "Memorias"
  ],
  "백과사전": [
    "Encyclopedia",
    "百科事典",
    "百科全书",
    "百科全書",
    "Enciclopedia"
  ],
  "인물록": [
    "People",
    "人物録",
    "人物录",
    "人物錄",
    "Personajes"
  ],
  "맥북": [
    "MacBook",
    "MacBook",
    "MacBook",
    "MacBook",
    "MacBook"
  ],
  "블랙베리": [
    "BlackBerry",
    "BlackBerry",
    "BlackBerry",
    "BlackBerry",
    "BlackBerry"
  ],
  "E북 서재": [
    "E-book library",
    "電子書籍の書庫",
    "电子书库",
    "電子書庫",
    "Biblioteca digital"
  ],
  "클래식 아카이브": [
    "Classic Archive",
    "クラシックアーカイブ",
    "经典档案馆",
    "經典檔案館",
    "Archivo clásico"
  ],
  "한 페이지에 표시할 항목 수": [
    "Entries per page",
    "1ページの項目数",
    "每页条目数",
    "每頁條目數",
    "Entradas por página"
  ],
  "목록 정렬 순서": [
    "List sort order",
    "一覧の並び順",
    "列表排序",
    "清單排序",
    "Orden de la lista"
  ],
  "Order(로어북 순서값) 또는 제목 기준 정렬": [
    "Sort by lorebook order value or title",
    "ロアブックの順序値またはタイトルで並べ替え",
    "按世界书顺序值或标题排序",
    "按世界書順序值或標題排序",
    "Ordenar por valor de orden o título"
  ],
  "제목↑": [
    "Title ↑",
    "タイトル↑",
    "标题↑",
    "標題↑",
    "Título ↑"
  ],
  "제목↓": [
    "Title ↓",
    "タイトル↓",
    "标题↓",
    "標題↓",
    "Título ↓"
  ],
  "페이지 번호를 눌러 이동": [
    "Tap page number to jump",
    "ページ番号を押して移動",
    "点击页码跳转",
    "點擊頁碼跳轉",
    "Pulsa el número para ir a la página"
  ],
  "첫 페이지": [
    "First page",
    "最初のページ",
    "第一页",
    "第一頁",
    "Primera página"
  ],
  "마지막 페이지": [
    "Last page",
    "最後のページ",
    "最后一页",
    "最後一頁",
    "Última página"
  ],
  "저장 작업이 완료된 후 이동할 수 있습니다.": [
    "Wait for saving to finish before navigating.",
    "保存が完了するまで移動できません。",
    "请等待保存完成后再移动。",
    "請等待儲存完成後再移動。",
    "Espera a que termine el guardado antes de navegar."
  ],
  "저장하지 않은 수정 사항이 있습니다. 변경 내용을 버리고 이동하시겠습니까?": [
    "There are unsaved changes. Discard them and continue?",
    "未保存の変更があります。破棄して移動しますか？",
    "有未保存的更改。放弃并继续？",
    "有未儲存的變更。捨棄並繼續？",
    "Hay cambios sin guardar. ¿Descartarlos y continuar?"
  ],
  "서재 설정": [
    "Library settings",
    "書庫設定",
    "书库设置",
    "書庫設定",
    "Ajustes de biblioteca"
  ],
  "서재 최소화": [
    "Minimize library",
    "書庫を最小化",
    "最小化书库",
    "最小化書庫",
    "Minimizar biblioteca"
  ],
  "서재 닫기": [
    "Close library",
    "書庫を閉じる",
    "关闭书库",
    "關閉書庫",
    "Cerrar biblioteca"
  ],
  "‹ 서재 목록": [
    "‹ Library",
    "‹ 書庫一覧",
    "‹ 书库列表",
    "‹ 書庫清單",
    "‹ Biblioteca"
  ],
  "연결된 로어북을 선택하세요.": [
    "Select a linked lorebook.",
    "関連ロアブックを選択",
    "选择关联的世界书",
    "選取連結的世界書",
    "Selecciona un lorebook vinculado."
  ],
  "보기 방식": [
    "Reading format",
    "閲覧方式",
    "阅读方式",
    "閱讀方式",
    "Formato de lectura"
  ],
  "검색": [
    "Search",
    "検索",
    "搜索",
    "搜尋",
    "Buscar"
  ],
  "로어북 내 검색": [
    "Search within book",
    "本の中を検索",
    "搜索此世界书",
    "搜尋此世界書",
    "Buscar dentro del libro"
  ],
  "테마": [
    "Theme",
    "テーマ",
    "主题",
    "主題",
    "Tema"
  ],
  "로어북 서재 설정": [
    "Lorebook library settings",
    "ロアブック書庫設定",
    "世界书书库设置",
    "世界書書庫設定",
    "Ajustes de la biblioteca"
  ],
  "서가 표시 줄 수": [
    "Shelf rows",
    "書架の段数",
    "书架显示行数",
    "書架顯示列數",
    "Filas de estantería"
  ],
  "메모리 보기 방식": [
    "Memory reading view",
    "メモリー表示方式",
    "记忆阅读方式",
    "記憶閱讀方式",
    "Vista de memorias"
  ],
  "연속 기록장": [
    "Continuous journal",
    "連続記録帳",
    "连续日志",
    "連續日誌",
    "Diario continuo"
  ],
  "타임라인": [
    "Timeline",
    "タイムライン",
    "时间线",
    "時間軸",
    "Cronología"
  ],
  "페이지 넘김": [
    "Page by page",
    "ページ送り",
    "逐页阅读",
    "逐頁閱讀",
    "Página a página"
  ],
  "즐겨찾기 사용": [
    "Enable favorites",
    "お気に入りを使用",
    "启用收藏",
    "啟用收藏",
    "Activar favoritos"
  ],
  "분류 방식": [
    "Classification",
    "分類方式",
    "分类方式",
    "分類方式",
    "Clasificación"
  ],
  "현재 캐릭터에 연결된 로어북만 보기": [
    "Show only books linked to current character",
    "現在のキャラクターに関連する本だけ表示",
    "仅显示当前角色关联的世界书",
    "僅顯示目前角色連結的世界書",
    "Mostrar solo libros del personaje actual"
  ],
  "현재 캐릭터": [
    "Current character",
    "現在のキャラクター",
    "当前角色",
    "目前角色",
    "Personaje actual"
  ],
  "즐겨찾기": [
    "Favorites",
    "お気に入り",
    "收藏",
    "我的最愛",
    "Favoritos"
  ],
  "로어북 서재": [
    "Lorebook library",
    "ロアブックの書庫",
    "世界书库",
    "世界書庫",
    "Biblioteca de lore"
  ],
  "상시 주입 (파랑)": [
    "Always active (blue)",
    "常時有効（青）",
    "始终启用（蓝）",
    "始終啟用（藍）",
    "Siempre activo (azul)"
  ],
  "키워드가 맞을 때 사용 (초록)": [
    "Keyword match (green)",
    "キーワード一致（緑）",
    "关键词匹配（绿）",
    "關鍵字比對（綠）",
    "Coincidencia de palabras clave (verde)"
  ],
  "비슷한 내용 찾기로 사용 (링크)": [
    "Vector similarity (link)",
    "ベクトル類似度（リンク）",
    "向量相似度（链接）",
    "向量相似度（連結）",
    "Similitud vectorial (enlace)"
  ],
  "연결된 로어북이 없으면 모든 책이 표시됩니다.": [
    "All books are shown if none are linked.",
    "関連する本がなければすべて表示します。",
    "没有关联世界书时显示全部。",
    "沒有連結的世界書時顯示全部。",
    "Si no hay libros vinculados, se muestran todos."
  ],
  "이어 읽기": [
    "Resume reading",
    "続きを読む",
    "继续阅读",
    "繼續閱讀",
    "Seguir leyendo"
  ],
  "창 크기 조절": [
    "Resize window",
    "ウィンドウサイズ変更",
    "调整窗口大小",
    "調整視窗大小",
    "Cambiar tamaño"
  ],
  "모서리를 끌어 창 크기 조절": [
    "Drag the corner to resize",
    "角をドラッグしてウィンドウのサイズを変更",
    "拖动边角调整窗口大小",
    "拖曳邊角調整視窗大小",
    "Arrastra la esquina para cambiar el tamaño."
  ],
  "서재 다시 열기": [
    "Reopen library",
    "書庫を再表示",
    "重新打开书库",
    "重新開啟書庫",
    "Reabrir biblioteca"
  ],
  "서재 창 위치를 저장하지 못했습니다.": [
    "Could not save the library window position.",
    "書庫ウィンドウの位置を保存できませんでした。",
    "无法保存书库窗口位置。",
    "無法儲存書庫視窗位置。",
    "No se pudo guardar la posición de la biblioteca."
  ],
  "서재 창 크기를 저장하지 못했습니다.": [
    "Could not save the library window size.",
    "書庫ウィンドウのサイズを保存できませんでした。",
    "无法保存书库窗口大小。",
    "無法儲存書庫視窗大小。",
    "No se pudo guardar el tamaño de la biblioteca."
  ],
  "표지 저장이 완료된 후 이동할 수 있습니다.": [
    "Wait for the cover to finish saving.",
    "表紙の保存が完了するまでお待ちください。",
    "请等待封面保存完成。",
    "請等待封面儲存完成。",
    "Espera a que termine el guardado de la portada."
  ],
  "저장하지 않은 표지 이미지가 있습니다. 변경을 취소하시겠습니까?": [
    "The cover image is unsaved. Discard the change?",
    "未保存の表紙があります。変更を取り消しますか？",
    "封面图片尚未保存。放弃更改？",
    "封面圖片尚未儲存。捨棄變更？",
    "La portada no se ha guardado. ¿Descartar el cambio?"
  ],
  "책 표지 설정": [
    "Book cover settings",
    "表紙設定",
    "书籍封面设置",
    "書籍封面設定",
    "Ajustes de portada"
  ],
  "기본 표지": [
    "Default cover",
    "既定の表紙",
    "默认封面",
    "預設封面",
    "Portada predeterminada"
  ],
  "표지 이미지는 서가에만 표시됩니다. 로어북 원문과 항목 이미지는 변경되지 않습니다.": [
    "Covers only appear on the shelf. Lorebook text and entry images remain unchanged.",
    "表紙は書棚にのみ表示されます。ロアブックの原文と項目画像は変更されません。",
    "封面仅显示在书架上，世界书原文和条目图片不会改变。",
    "封面僅顯示於書架，世界書原文和項目圖片不會變更。",
    "La portada solo aparece en la estantería. El texto original y las imágenes de las entradas no cambian."
  ],
  "이미지 선택": [
    "Choose image",
    "画像を選択",
    "选择图片",
    "選取圖片",
    "Elegir imagen"
  ],
  "PNG · JPG · WEBP / 최대 5MB": [
    "PNG · JPG · WEBP / Max 5 MB",
    "PNG / JPG / WEBP（最大5MB）",
    "PNG / JPG / WEBP（最大 5 MB）",
    "PNG / JPG / WEBP（最大 5 MB）",
    "PNG / JPG / WEBP (máx. 5 MB)"
  ],
  "기본 표지 복원": [
    "Restore default cover",
    "既定の表紙を復元",
    "恢复默认封面",
    "還原預設封面",
    "Restaurar portada"
  ],
  "취소": [
    "Cancel",
    "キャンセル",
    "取消",
    "取消",
    "Cancelar"
  ],
  "표지 저장": [
    "Save cover",
    "表紙を保存",
    "保存封面",
    "儲存封面",
    "Guardar portada"
  ],
  "PNG, JPG 또는 WEBP 형식의 5MB 이하 이미지를 선택하세요.": [
    "Choose a PNG, JPG or WEBP image no larger than 5 MB.",
    "5MB以下のPNG、JPG、WEBP画像を選択してください。",
    "请选择不超过 5 MB 的 PNG、JPG 或 WEBP 图片。",
    "請選擇不超過 5 MB 的 PNG、JPG 或 WEBP 圖片。",
    "Elige una imagen PNG, JPG o WEBP de hasta 5 MB."
  ],
  "선택한 표지 미리보기": [
    "Preview selected cover",
    "選択した表紙のプレビュー",
    "预览所选封面",
    "預覽所選封面",
    "Vista previa de la portada seleccionada"
  ],
  "표지를 저장하는 중입니다…": [
    "Saving cover…",
    "表紙を保存中…",
    "正在保存封面…",
    "正在儲存封面…",
    "Guardando portada…"
  ],
  "기본 표지로 복원되었습니다.": [
    "Default cover restored.",
    "既定の表紙に戻しました。",
    "已恢复默认封面。",
    "已恢復預設封面。",
    "Se restauró la portada predeterminada."
  ],
  "책 표지가 저장되었습니다.": [
    "Book cover saved.",
    "表紙を保存しました。",
    "已保存封面。",
    "已儲存封面。",
    "Se guardó la portada."
  ],
  "서재 테마가 저장되었습니다.": [
    "Library theme saved.",
    "書庫テーマを保存しました。",
    "已保存书库主题。",
    "已儲存書庫主題。",
    "Se guardó el tema de la biblioteca."
  ],
  "연결된 책 표시 설정이 저장되었습니다.": [
    "Linked-book display setting saved.",
    "連携書籍の表示設定を保存しました。",
    "已保存关联世界书显示设置。",
    "已儲存連結世界書顯示設定。",
    "Se guardó el ajuste de visualización de libros vinculados."
  ],
  "로어북 서가": [
    "Lorebook shelf",
    "ロアブック書架",
    "世界书书架",
    "世界書書架",
    "Estantería de lorebooks"
  ],
  "전체 로어북 검색": [
    "Search all lorebooks",
    "全ロアブックを検索",
    "搜索所有世界书",
    "搜尋所有世界書",
    "Buscar todos los lorebooks"
  ],
  "로어북 태그": [
    "Lorebook tags",
    "ロアブックのタグ",
    "世界书标签",
    "世界書標籤",
    "Etiquetas de lorebooks"
  ],
  "전체": [
    "All",
    "すべて",
    "全部",
    "全部",
    "Todo"
  ],
  "미분류": [
    "Untagged",
    "未分類",
    "未分类",
    "未分類",
    "Sin etiqueta"
  ],
  "저장된 로어북 태그 선택": [
    "Choose a saved lorebook tag",
    "保存済みロアブックタグを選択",
    "选择已保存的世界书标签",
    "選擇已儲存的世界書標籤",
    "Elige una etiqueta de lorebook guardada."
  ],
  "태그 선택": [
    "Choose tag",
    "タグを選択",
    "选择标签",
    "選取標籤",
    "Elegir etiqueta"
  ],
  "책등 목록": [
    "Book spine list",
    "背表紙一覧",
    "书脊列表",
    "書背列表",
    "Lista de lomos"
  ],
  "전자책 표지 목록": [
    "E-book cover list",
    "電子書籍の表紙一覧",
    "电子书封面列表",
    "電子書封面列表",
    "Lista de portadas de libros electrónicos"
  ],
  "폴더 목록": [
    "Folder list",
    "フォルダー一覧",
    "文件夹列表",
    "資料夾清單",
    "Lista de carpetas"
  ],
  "앱 목록": [
    "App list",
    "アプリ一覧",
    "应用列表",
    "應用程式列表",
    "Lista de aplicaciones"
  ],
  "클릭하여 열기 · 우클릭 또는 길게 눌러 표지 설정": [
    "Click to open · right-click or long-press for cover settings",
    "クリックして開く / 右クリックまたは長押しで表紙設定",
    "点击打开 / 右键或长按设置封面",
    "點選開啟 / 右鍵或長按設定封面",
    "Pulsa para abrir / clic derecho o pulsación larga para configurar la portada."
  ],
  "표지 교체": [
    "Change cover",
    "表紙を変更",
    "更换封面",
    "更換封面",
    "Cambiar portada"
  ],
  "표지 설정": [
    "Cover settings",
    "表紙設定",
    "封面设置",
    "封面設定",
    "Ajustes de portada"
  ],
  "저장된 로어북이 없습니다.": [
    "No saved lorebooks.",
    "保存されたロアブックがありません。",
    "没有保存的世界书。",
    "沒有儲存的世界書。",
    "No hay lorebooks guardados."
  ],
  "연결된 로어북이 없습니다. 설정에서 전체 보기를 선택하세요.": [
    "No linked lorebooks. Select Show all in settings.",
    "連携ロアブックがありません。設定で「すべて表示」を選択してください。",
    "没有关联世界书，请在设置中选择显示全部。",
    "沒有連結的世界書，請在設定中選擇顯示全部。",
    "No hay lorebooks vinculados. Selecciona Mostrar todo en los ajustes."
  ],
  "검색 또는 분류에 해당하는 로어북이 없습니다.": [
    "No lorebooks match your search or filter.",
    "検索や分類に一致する本がありません。",
    "没有符合搜索或筛选条件的世界书。",
    "沒有符合搜尋或篩選條件的世界書。",
    "Ningún lorebook coincide con la búsqueda o el filtro."
  ],
  "내 서재": [
    "My library",
    "マイライブラリ",
    "我的书库",
    "我的書庫",
    "Mi biblioteca"
  ],
  "폴더 분류": [
    "Folder categories",
    "フォルダー分類",
    "文件夹分类",
    "資料夾分類",
    "Categorías de carpetas"
  ],
  "선택한 태그 필터 · 하나라도 포함하면 표시": [
    "Selected tag filter · show books matching any selected tag.",
    "選択したタグで絞り込み / いずれかのタグを含む書籍を表示",
    "所选标签筛选 / 显示包含任一标签的世界书",
    "所選標籤篩選 / 顯示包含任一標籤的世界書",
    "Filtro de etiquetas seleccionadas / muestra los libros con alguna de ellas."
  ],
  "로어북 정보 및 설정": ["Lorebook information and settings", "ロアブック情報と設定", "世界书信息与设置", "世界書資訊與設定", "Información y ajustes del lorebook"],
  "현재 로어북 태그": [
    "Current lorebook tags",
    "現在のロアブックのタグ",
    "当前世界书标签",
    "目前世界書標籤",
    "Etiquetas del lorebook actual"
  ],
  "★ 즐겨찾기 해제": [
    "★ Remove favorite",
    "★ お気に入り解除",
    "★ 取消收藏",
    "★ 取消收藏",
    "★ Quitar favorito"
  ],
  "☆ 즐겨찾기 추가": [
    "☆ Add favorite",
    "☆ お気に入り追加",
    "☆ 添加收藏",
    "☆ 加入收藏",
    "☆ Añadir favorito"
  ],
  "기존 태그 선택": [
    "Choose existing tags",
    "既存タグを選択",
    "选择已有标签",
    "選取現有標籤",
    "Elegir etiquetas existentes"
  ],
  "쉼표로 구분 · 최대 8개": [
    "Separate by commas · max 8",
    "カンマ区切り・最大8個",
    "逗号分隔 · 最多8个",
    "逗號分隔 · 最多8個",
    "Separadas por comas · máximo 8"
  ],
  "로어북 태그 입력": [
    "Enter lorebook tags",
    "ロアブックのタグを入力",
    "输入世界书标签",
    "輸入世界書標籤",
    "Introduce etiquetas del lorebook."
  ],
  "태그 저장": [
    "Save tags",
    "タグを保存",
    "保存标签",
    "儲存標籤",
    "Guardar etiquetas"
  ],
  "태그는 최대 8개까지 지정할 수 있습니다.": [
    "Up to 8 tags are allowed.",
    "タグは最大8個まで指定できます。",
    "最多可设置 8 个标签。",
    "最多可設定 8 個標籤。",
    "Se permiten hasta 8 etiquetas."
  ],
  "태그는 최대 8개, 각 30자까지 지정할 수 있습니다.": [
    "Up to 8 tags, each up to 30 characters.",
    "タグは最大8個、各30文字まで指定できます。",
    "最多 8 个标签，每个不超过 30 字符。",
    "最多 8 個標籤，每個不超過 30 字元。",
    "Hasta 8 etiquetas de 30 caracteres cada una."
  ],
  "태그가 저장되었습니다.": [
    "Tags saved.",
    "タグを保存しました。",
    "已保存标签。",
    "已儲存標籤。",
    "Se guardaron las etiquetas."
  ],
  "책과 번역 기록을 여는 중…": [
    "Opening book and translations…",
    "本と翻訳を読み込み中…",
    "正在打开世界书及译文…",
    "正在開啟世界書及譯文…",
    "Abriendo libro y traducciones…"
  ],
  "선택한 로어북 파일을 불러오는 중입니다.": [
    "Loading the selected lorebook file.",
    "選択したロアブックを読み込み中です。",
    "正在加载所选世界书文件。",
    "正在載入所選世界書檔案。",
    "Cargando el archivo del lorebook seleccionado."
  ],
  "로어북 데이터가 비어 있거나 올바르지 않습니다.": [
    "Lorebook data is empty or invalid.",
    "ロアブックのデータが空か無効です。",
    "世界书数据为空或无效。",
    "世界書資料為空或無效。",
    "Los datos del lorebook están vacíos o no son válidos."
  ],
  "로어북 불러오기 실패 · 원본은 변경되지 않았습니다.": [
    "Could not open lorebook · original remains unchanged.",
    "ロアブックを開けませんでした。原本は変更されていません。",
    "无法打开世界书，原本未更改。",
    "無法開啟世界書，原本未變更。",
    "No se pudo abrir el lorebook. El original permanece intacto."
  ],
  "CONTENTS · 목차": [
    "CONTENTS",
    "CONTENTS · 目次",
    "CONTENTS · 目录",
    "CONTENTS · 目錄",
    "CONTENTS · Índice"
  ],
  "목차 펼치기": [
    "Expand contents",
    "目次を展開",
    "展开目录",
    "展開目錄",
    "Expandir índice"
  ],
  "목차 접기": [
    "Collapse contents",
    "目次を折りたたむ",
    "折叠目录",
    "摺疊目錄",
    "Contraer índice"
  ],
  "검색 결과가 없습니다.": [
    "No search results.",
    "検索結果がありません。",
    "没有搜索结果。",
    "沒有搜尋結果。",
    "No hay resultados."
  ],
  "‹ 카드함": [
    "‹ Card file",
    "‹ カードファイル",
    "‹ 卡片档案",
    "‹ 卡片檔案",
    "‹ Fichero"
  ],
  "카드 기록 탐색": [
    "Browse card records",
    "カード記録を閲覧",
    "浏览卡片记录",
    "瀏覽卡片記錄",
    "Explorar registros de tarjetas"
  ],
  "첫 기록": [
    "First record",
    "最初の記録",
    "第一条记录",
    "第一筆紀錄",
    "Primer registro"
  ],
  "이전 기록": [
    "Previous record",
    "前の記録",
    "上一条记录",
    "上一筆紀錄",
    "Registro anterior"
  ],
  "다음 기록": [
    "Next record",
    "次の記録",
    "下一条记录",
    "下一筆紀錄",
    "Registro siguiente"
  ],
  "마지막 기록": [
    "Last record",
    "最後の記録",
    "最后一条记录",
    "最後一筆紀錄",
    "Último registro"
  ],
  "카드 목록": [
    "Card list",
    "カード一覧",
    "卡片列表",
    "卡片清單",
    "Lista de fichas"
  ],
  "본문이 비어 있습니다.": [
    "Content is empty.",
    "本文が空です。",
    "正文为空。",
    "正文為空。",
    "El contenido está vacío."
  ],
  "본문 미리보기": [
    "Content preview",
    "本文プレビュー",
    "正文预览",
    "正文預覽",
    "Vista previa"
  ],
  "전문 읽기 ▾": [
    "Read full entry ▾",
    "全文を読む ▾",
    "阅读全文 ▾",
    "閱讀全文 ▾",
    "Leer entrada completa ▾"
  ],
  "전문 접기 ▴": [
    "Collapse full entry ▴",
    "全文を閉じる ▴",
    "收起全文 ▴",
    "收合全文 ▴",
    "Contraer entrada ▴"
  ],
  "이전 기록 더 보기": [
    "Show earlier records",
    "前の記録をさらに表示",
    "查看更多较早记录",
    "查看更多較早紀錄",
    "Ver registros anteriores"
  ],
  "더 보기": [
    "Show more",
    "もっと見る",
    "查看更多",
    "查看更多",
    "Ver más"
  ],
  "‹ 타임라인": [
    "‹ Timeline",
    "‹ タイムライン",
    "‹ 时间线",
    "‹ 時間軸",
    "‹ Cronología"
  ],
  "‹ 연속 기록장": [
    "‹ Continuous journal",
    "‹ 連続記録帳",
    "‹ 连续日志",
    "‹ 連續日誌",
    "‹ Diario continuo"
  ],
  "기록 목차": [
    "Record contents",
    "記録の目次",
    "记录目录",
    "紀錄目錄",
    "Índice de registros"
  ],
  "일기 페이지 탐색": [
    "Browse diary pages",
    "日記ページを閲覧",
    "浏览日记页面",
    "瀏覽日記頁面",
    "Explorar páginas del diario"
  ],
  "첫 일기 페이지": [
    "First diary page",
    "最初の日記ページ",
    "日记首页",
    "日記首頁",
    "Primera página del diario"
  ],
  "이전 일기 페이지": [
    "Previous diary page",
    "前の日記ページ",
    "上一页日记",
    "上一頁日記",
    "Página anterior del diario"
  ],
  "다음 일기 페이지": [
    "Next diary page",
    "次の日記ページ",
    "下一页日记",
    "下一頁日記",
    "Página siguiente del diario"
  ],
  "마지막 일기 페이지": [
    "Last diary page",
    "最後の日記ページ",
    "日记末页",
    "日記末頁",
    "Última página del diario"
  ],
  "세계관 목차": [
    "World contents",
    "世界観の目次",
    "世界观目录",
    "世界觀目錄",
    "Índice del mundo"
  ],
  "이전 목차": [
    "Previous contents",
    "前の目次",
    "上一页目录",
    "上一頁目錄",
    "Índice anterior"
  ],
  "다음 목차": [
    "Next contents",
    "次の目次",
    "下一页目录",
    "下一頁目錄",
    "Índice siguiente"
  ],
  "이전 인물": [
    "Previous person",
    "前の人物",
    "上一人物",
    "上一人物",
    "Personaje anterior"
  ],
  "다음 인물": [
    "Next person",
    "次の人物",
    "下一人物",
    "下一人物",
    "Personaje siguiente"
  ],
  "‹ 인물록": [
    "‹ People",
    "‹ 人物録",
    "‹ 人物录",
    "‹ 人物錄",
    "‹ Personajes"
  ],
  "번역 없음": [
    "No translation",
    "翻訳なし",
    "无译文",
    "無譯文",
    "Sin traducción"
  ],
  "원문이 비어 있습니다.": [
    "Original is empty.",
    "原文が空です。",
    "原文为空。",
    "原文為空。",
    "El original está vacío."
  ],
  "저장된 번역본이 없습니다. 수정 버튼으로 번역문을 작성할 수 있습니다.": [
    "No saved translation. Use Edit to write a translation.",
    "保存済みの翻訳がありません。編集ボタンから翻訳を入力できます。",
    "没有已保存译文，可使用编辑按钮撰写译文。",
    "沒有已儲存譯文，可使用編輯按鈕撰寫譯文。",
    "No hay traducción guardada. Usa Editar para escribirla."
  ],
  "원문 변경 이전에 저장된 번역입니다. 필요한 경우 다시 번역하세요.": [
    "This translation predates changes to the original. Retranslate if needed.",
    "原文の変更前に保存された翻訳です。必要に応じて再翻訳してください。",
    "此译文保存于原文修改前，必要时请重新翻译。",
    "此譯文儲存於原文變更前，必要時請重新翻譯。",
    "La traducción es anterior a los cambios del original. Vuelve a traducir si hace falta."
  ],
  "원문 보기": [
    "View original",
    "原文を表示",
    "查看原文",
    "查看原文",
    "Ver original"
  ],
  "번역 보기": [
    "View translation",
    "翻訳を表示",
    "查看译文",
    "查看譯文",
    "Ver traducción"
  ],
  "기록 추가 기능": [
    "More entry actions",
    "記録の追加操作",
    "记录更多操作",
    "紀錄更多操作",
    "Más acciones"
  ],
  "수정 · 번역 · 이미지 등 추가 기능": [
    "Edit, translate, add images and more",
    "編集、翻訳、画像などの追加機能",
    "编辑、翻译、添加图片等",
    "編輯、翻譯、新增圖片等",
    "Editar, traducir, añadir imágenes y más"
  ],
  "수정": [
    "Edit",
    "編集",
    "编辑",
    "編輯",
    "Editar"
  ],
  "AI 번역": [
    "AI translation",
    "AI翻訳",
    "AI 翻译",
    "AI 翻譯",
    "Traducción con IA"
  ],
  "로어북 바로가기": [
    "Open lorebook editor",
    "ロアブック編集画面を開く",
    "打开世界书编辑器",
    "開啟世界書編輯器",
    "Abrir editor de lorebooks"
  ],
  "로어 이미지 파일 선택": [
    "Choose lore image file",
    "ロア画像ファイルを選択",
    "选择条目图片文件",
    "選擇項目圖片檔案",
    "Elige una imagen para la entrada."
  ],
  "이미지 교체": [
    "Replace image",
    "画像を変更",
    "更换图片",
    "更換圖片",
    "Cambiar imagen"
  ],
  "참고 이미지 추가": [
    "Add reference image",
    "参考画像を追加",
    "添加参考图片",
    "新增參考圖片",
    "Añadir imagen de referencia"
  ],
  "이미지 저장": [
    "Save image",
    "画像を保存",
    "保存图片",
    "儲存圖片",
    "Guardar imagen"
  ],
  "이미지 연결 해제": [
    "Unlink image",
    "画像の関連付けを解除",
    "取消图片关联",
    "取消圖片連結",
    "Desvincular imagen"
  ],
  "로어 참고 이미지": [
    "Lore reference image",
    "ロアの参考画像",
    "条目参考图片",
    "項目參考圖片",
    "Imagen de referencia de la entrada"
  ],
  "이 로어의 키워드": [
    "Keywords for this entry",
    "この項目のキーワード",
    "此条目的关键词",
    "此項目的關鍵詞",
    "Palabras clave de esta entrada"
  ],
  "원문 수정 · 저장 전에는 실제 로어북에 반영되지 않습니다.": [
    "Edit original · the lorebook is not changed until you save.",
    "原文を編集 / 保存するまでロアブックに反映されません。",
    "编辑原文 / 保存前不会修改世界书。",
    "編輯原文 / 儲存前不會變更世界書。",
    "Editar original / el lorebook no cambia hasta guardar."
  ],
  "번역 수정 · 실리태번 원문은 변경되지 않습니다.": [
    "Edit translation · the SillyTavern original stays unchanged.",
    "翻訳を編集 / SillyTavern の原文は変更されません。",
    "编辑译文 / SillyTavern 原文保持不变。",
    "編輯譯文 / SillyTavern 原文維持不變。",
    "Editar traducción / el original de SillyTavern permanece intacto."
  ],
  "원문 수정": [
    "Edit original",
    "原文を編集",
    "编辑原文",
    "編輯原文",
    "Editar original"
  ],
  "번역 수정": [
    "Edit translation",
    "翻訳を編集",
    "编辑译文",
    "編輯譯文",
    "Editar traducción"
  ],
  "저장": [
    "Save",
    "保存",
    "保存",
    "儲存",
    "Guardar"
  ],
  "이미지를 저장하는 중입니다.": [
    "Saving image.",
    "画像を保存中です。",
    "正在保存图片。",
    "正在儲存圖片。",
    "Guardando imagen."
  ],
  "이미지가 연결되었습니다.": [
    "Image linked.",
    "画像を連携しました。",
    "已关联图片。",
    "已連結圖片。",
    "Se vinculó la imagen."
  ],
  "이 로어에서 이미지 연결을 해제하시겠습니까? 서버의 원본 이미지 파일은 삭제하지 않습니다.": [
    "Unlink the image from this entry? The original image on the server will not be deleted.",
    "画像の関連付けを解除しますか？サーバー上の原本は削除されません。",
    "取消此条目与图片的关联？不会删除服务器上的原始图片。",
    "取消此條目與圖片的連結？不會刪除伺服器上的原始圖片。",
    "¿Desvincular la imagen? No se borrará el archivo original del servidor."
  ],
  "이미지 연결이 해제되었습니다.": [
    "Image unlinked.",
    "画像の連携を解除しました。",
    "已解除图片关联。",
    "已解除圖片連結。",
    "Se desvinculó la imagen."
  ],
  "저장 중…": [
    "Saving…",
    "保存中…",
    "正在保存…",
    "正在儲存…",
    "Guardando…"
  ],
  "저장 완료 · 원본 로어북/번역 파일에 반영되었습니다.": [
    "Saved · applied to original lorebook or translation file.",
    "保存完了 / ロアブック原本または翻訳ファイルに反映されました。",
    "保存完成 / 已应用到原始世界书或译文文件。",
    "儲存完成 / 已套用至原始世界書或譯文檔案。",
    "Guardado / aplicado al lorebook original o al archivo de traducción."
  ],
  "번역할 원문이 없습니다.": [
    "No original text to translate.",
    "翻訳する原文がありません。",
    "没有可翻译的原文。",
    "沒有可翻譯的原文。",
    "No hay texto original que traducir."
  ],
  "이 항목의 원문을 AI로 번역하시겠습니까? 연결 방식에 따라 API 이용 요금이 발생할 수 있습니다.": [
    "Translate this entry with AI? API charges may apply depending on your connection.",
    "この項目をAIで翻訳しますか？接続方式によってAPI料金が発生する場合があります。",
    "使用 AI 翻译此条目？根据连接方式可能产生 API 费用。",
    "使用 AI 翻譯此條目？依連線方式可能產生 API 費用。",
    "¿Traducir la entrada con IA? Pueden aplicarse cargos de API."
  ],
  "AI 번역 중…": [
    "Translating with AI…",
    "AI で翻訳中…",
    "AI 正在翻译…",
    "AI 正在翻譯…",
    "Traduciendo con IA…"
  ],
  "AI 번역이 저장되었습니다.": [
    "AI translation saved.",
    "AI 翻訳を保存しました。",
    "已保存 AI 译文。",
    "已儲存 AI 譯文。",
    "Se guardó la traducción con IA."
  ],
  "검색 결과": [
    "Search results",
    "検索結果",
    "搜索结果",
    "搜尋結果",
    "Resultados de búsqueda"
  ],
  "서가로 돌아가기": [
    "Return to shelf",
    "書架に戻る",
    "返回书架",
    "返回書架",
    "Volver a la estantería"
  ],
  "검색 중…": [
    "Searching…",
    "検索中…",
    "搜索中…",
    "搜尋中…",
    "Buscando…"
  ],
  "책 이름": [
    "Book name",
    "本の名前",
    "书名",
    "書名",
    "Nombre del libro"
  ],
  "검색 결과의 로어를 열지 못했습니다.": [
    "Could not open the lore from the search results.",
    "検索結果のロアを開けませんでした。",
    "无法打开搜索结果中的条目。",
    "無法開啟搜尋結果中的項目。",
    "No se pudo abrir la entrada del resultado de búsqueda."
  ],
  "마지막으로 읽은 항목을 찾지 못했습니다.": [
    "Could not find the last entry you read.",
    "最後に読んだ項目が見つかりませんでした。",
    "找不到上次阅读的条目。",
    "找不到上次閱讀的項目。",
    "No se encontró la última entrada leída."
  ],
  "PNG, JPG, WEBP 또는 GIF 형식의 5MB 이하 이미지를 선택하세요.": [
    "Choose a PNG, JPG, WEBP or GIF no larger than 5 MB.",
    "5MB以下のPNG、JPG、WEBP、GIF画像を選択してください。",
    "请选择不超过 5 MB 的 PNG、JPG、WEBP 或 GIF 图片。",
    "請選擇不超過 5 MB 的 PNG、JPG、WEBP 或 GIF 圖片。",
    "Elige una imagen PNG, JPG, WEBP o GIF de hasta 5 MB."
  ],
  "다른 화면에서 로어북이 수정되었습니다. 현재 편집 내용을 확인하세요.": [
    "This lorebook was edited in another view. Review your current edits.",
    "別の画面でロアブックが編集されました。現在の編集内容を確認してください。",
    "世界书已在其他界面修改，请检查当前编辑内容。",
    "世界書已在其他畫面變更，請檢查目前編輯內容。",
    "El lorebook se editó en otra vista. Revisa los cambios actuales."
  ],
  "닫기": [
    "Close",
    "閉じる",
    "关闭",
    "關閉",
    "Cerrar"
  ],
  "항목 #": [
    "Entry #",
    "項目 #",
    "条目 #",
    "條目 #",
    "Entrada #"
  ],
  "표지 저장 실패: ": [
    "Could not save cover: ",
    "表紙の保存に失敗しました： ",
    "保存封面失败： ",
    "儲存封面失敗： ",
    "No se pudo guardar la portada: "
  ],
  "서재 테마 저장 실패: ": [
    "Could not save library theme: ",
    "書庫テーマの保存に失敗しました： ",
    "保存书库主题失败： ",
    "儲存書庫主題失敗： ",
    "No se pudo guardar el tema: "
  ],
  "목록 표시 개수 저장 실패: ": [
    "Could not save page size: ",
    "表示件数の保存に失敗しました： ",
    "保存列表数量失败： ",
    "儲存列表數量失敗： ",
    "No se pudo guardar el tamaño de página: "
  ],
  "정렬 순서 저장 실패: ": [
    "Could not save sort order: ",
    "並べ替え順の保存に失敗しました： ",
    "保存排序失败： ",
    "儲存排序失敗： ",
    "No se pudo guardar la ordenación: "
  ],
  "서가 표시 줄 수 저장 실패: ": [
    "Could not save shelf rows: ",
    "書棚の段数の保存に失敗しました： ",
    "保存书架行数失败： ",
    "儲存書架列數失敗： ",
    "No se pudo guardar el número de filas: "
  ],
  "표시 설정 저장 실패: ": [
    "Could not save display setting: ",
    "表示設定の保存に失敗しました： ",
    "保存显示设置失败： ",
    "儲存顯示設定失敗： ",
    "No se pudo guardar el ajuste de visualización: "
  ],
  "태그 저장 실패: ": [
    "Could not save tags: ",
    "タグの保存に失敗しました： ",
    "保存标签失败： ",
    "儲存標籤失敗： ",
    "No se pudieron guardar las etiquetas: "
  ],
  "로어북 불러오기 실패: ": [
    "Could not load lorebook: ",
    "ロアブックの読み込みに失敗しました： ",
    "加载世界书失败： ",
    "載入世界書失敗： ",
    "No se pudo cargar el lorebook: "
  ],
  "메모리 보기 저장 실패: ": [
    "Could not save memory view: ",
    "記憶の閲覧形式の保存に失敗しました： ",
    "保存记忆视图失败： ",
    "儲存記憶檢視失敗： ",
    "No se pudo guardar la vista de memoria: "
  ],
  "이미지 저장 실패: ": [
    "Could not save image: ",
    "画像の保存に失敗しました： ",
    "保存图片失败： ",
    "儲存圖片失敗： ",
    "No se pudo guardar la imagen: "
  ],
  "이미지 연결 해제 실패: ": [
    "Could not unlink image: ",
    "画像の連携解除に失敗しました： ",
    "解除图片关联失败： ",
    "解除圖片連結失敗： ",
    "No se pudo desvincular la imagen: "
  ],
  "저장 실패: ": [
    "Could not save: ",
    "保存に失敗しました： ",
    "保存失败： ",
    "儲存失敗： ",
    "No se pudo guardar: "
  ],
  "AI 번역 실패: ": [
    "AI translation failed: ",
    "AI 翻訳に失敗しました： ",
    "AI 翻译失败： ",
    "AI 翻譯失敗： ",
    "Falló la traducción con IA: "
  ],
  "즐겨찾기 저장 실패: ": [
    "Could not save favorite: ",
    "お気に入りの保存に失敗しました： ",
    "保存收藏失败： ",
    "儲存收藏失敗： ",
    "No se pudo guardar el favorito: "
  ],
  "페이지 이동 · ": [
    "Jump to page · ",
    "ページ移動 / ",
    "跳转页面 / ",
    "跳轉頁面 / ",
    "Ir a página / "
  ],
  "이동할 페이지 번호 (1–": [
    "Page to jump to (1–",
    "移動するページ番号（1–",
    "跳转页码（1–",
    "跳轉頁碼（1–",
    "Página a la que ir (1–"
  ],
  " 페이지 · ": [
    " pages · ",
    " ページ / ",
    " 页 / ",
    " 頁 / ",
    " páginas / "
  ],
  "개 항목": [
    " entries",
    " 件",
    " 个条目",
    " 個項目",
    " entradas"
  ],
  "이전 ": [
    "Previous ",
    "前の ",
    "上一 ",
    "上一 ",
    "Anterior "
  ],
  "다음 ": [
    "Next ",
    "次の ",
    "下一 ",
    "下一 ",
    "Siguiente "
  ],
  "개": [
    " entries",
    "件",
    "条",
    "筆",
    " entradas"
  ],
  "줄 보기": [
    " rows",
    "段",
    "行",
    "列",
    " filas"
  ],
  " · 현재 책 표지": [
    " · Current cover",
    " / 現在の表紙",
    " / 当前封面",
    " / 目前封面",
    " / Portada actual"
  ],
  " · 폴더 열기": [
    " · Open folder",
    " / フォルダーを開く",
    " / 打开文件夹",
    " / 開啟資料夾",
    " / Abrir carpeta"
  ],
  " · 앱 열기": [
    " · Open app",
    " / アプリを開く",
    " / 打开应用",
    " / 開啟應用程式",
    " / Abrir aplicación"
  ],
  " · 로어북 열기": [
    " · Open lorebook",
    " / ロアブックを開く",
    " / 打开世界书",
    " / 開啟世界書",
    " / Abrir lorebook"
  ],
  " 표지 이미지": [
    " cover image",
    " の表紙画像",
    " 封面图片",
    " 封面圖片",
    " imagen de portada"
  ],
  " · 표지 메뉴": [
    " · Cover menu",
    " / 表紙メニュー",
    " / 封面菜单",
    " / 封面選單",
    " / Menú de portada"
  ],
  " · 표지 설정": [
    " · Cover settings",
    " / 表紙設定",
    " / 封面设置",
    " / 封面設定",
    " / Ajustes de portada"
  ],
  " 필터 해제": [
    " · Remove filter",
    " フィルター解除",
    " 移除筛选",
    " 移除篩選",
    " / Quitar filtro"
  ],
  "권 중 ": [
    " books · ",
    " 冊中 ",
    " 本中 ",
    " 本中 ",
    " libros / "
  ],
  "권 표시": [
    " shown",
    " 冊表示",
    " 本显示",
    " 本顯示",
    " visibles"
  ],
  "더 보기 (": [
    "Show more (",
    "さらに表示（",
    "显示更多（",
    "顯示更多（",
    "Mostrar más ("
  ],
  "권": [
    " books",
    "冊",
    "本",
    "本",
    " libros"
  ],
  "기록 ": [
    "Record ",
    "記録 ",
    "记录 ",
    "記錄 ",
    "Registro "
  ],
  "으로 돌아가기": [
    " · Return",
    " に戻る",
    " / 返回",
    " / 返回",
    " / Volver"
  ],
  "세계관 목차 페이지 · ": [
    "World contents pages · ",
    "世界観目次ページ / ",
    "世界观目录页 / ",
    "世界觀目錄頁 / ",
    "Páginas del índice del mundo / "
  ],
  "인물록 페이지 · ": [
    "People pages · ",
    "人物録ページ / ",
    "人物录页面 / ",
    "人物錄頁面 / ",
    "Páginas de personajes / "
  ],
  "원문 · ": [
    "Original · ",
    "原文 / ",
    "原文 / ",
    "原文 / ",
    "Original / "
  ],
  "번역 · ": [
    "Translation · ",
    "翻訳 / ",
    "译文 / ",
    "譯文 / ",
    "Traducción / "
  ],
  "책 ": [
    "Books: ",
    "書籍： ",
    "书籍： ",
    "書籍： ",
    "Libros: "
  ],
  "권 · ": [
    " · ",
    " 冊 / ",
    " 本 / ",
    " 本 / ",
    " / "
  ],
  "처음 ": [
    "First ",
    "最初の ",
    "第一个 ",
    "第一個 ",
    "Primer "
  ],
  "항목 ": [
    "Entries: ",
    "項目： ",
    "条目： ",
    "項目： ",
    "Entradas: "
  ],
  " · 읽지 못한 책 ": [
    " · Books not read: ",
    " / 読み込めなかった書籍： ",
    " / 未读取世界书： ",
    " / 未讀取世界書： ",
    " / Libros no leídos: "
  ],
  " · 번역 기록 읽기 실패 ": [
    " · Translations not read: ",
    " / 翻訳を読み込めませんでした： ",
    " / 未读取译文： ",
    " / 未讀取譯文： ",
    " / Traducciones no leídas: "
  ]
});
