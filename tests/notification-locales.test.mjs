import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { configureUiLocale, uiText } from '../ui-language.js';

test('notification templates follow ST locale and preserve counts and user-owned text', () => {
    const keys = ["저장된 로어북을 기본 편집기에 다시 연결하지 못했습니다. 편집하기 전에 로어북을 다시 열어주세요.","{0}개는 내보냈지만 {1}개는 실패했습니다: {2}","{0}개 로어북을 ZIP으로 내보냈습니다.","내보낼 로어북이 없습니다.","{0}개 로어북을 준비하고 있습니다.","전체 로어북 내보내기에 실패했습니다.","선택할 로어북이 없습니다.","로어북 준비 중 · {0} / {1}","“{0}” 로어북을 복원했습니다.","AI 출력 토큰을 {0}으로 저장했습니다.","{0}개 로어북 백업을 내보냈습니다.","{0}개 로어북 백업을 가져왔습니다.","{0}개 로어북 백업을 삭제했습니다.","로어북 매니저 데이터를 모두 초기화했습니다. 화면을 새로고침합니다.","구글 번역 연결 성공 · 예시: {0}","선택한 {0}개 항목을 삭제했습니다.","기본 키워드에 {0}개를 추가했습니다.","로어북 매니저가 두 번 설치되어 있습니다. extensions 폴더에서 중복 폴더를 삭제하고 하나만 남겨주세요.","{0}개 로어북 번역 완료 · 성공 {1}개, 부분 성공 {2}개, 실패 {3}개, 건너뜀 {4}개","{0} {1} 완료 · 성공 {2}개, 부분 성공 {3}개, 실패 {4}개, 건너뜀 {5}개","{0}{1} · {2} {3}/{4} (완료 {5}, 부분 성공 {6}, 실패 {7}, 건너뜀 {8})","{0}으로 번역본을 저장했습니다.","{0}으로 선택한 번역본을 저장했습니다.","[{0}/{1}] {2} · 준비 중…","로어북 항목을 불러오는 중…","번역할 미번역 항목이 없습니다.","번역할 항목이 없습니다.","선택 항목 번역","번역 안 된 항목만 번역","전체 번역","현재 월드 인포 검색 또는 필터에 가려진 항목입니다. 필터를 해제한 뒤 다시 열어 주세요.","원본 로어북 항목을 아직 표시하지 못했습니다. 로딩 상태를 확인하세요.","원본 로어북을 불러오지 못했습니다.","API 요청 실패 · {0}","API 서버가 요청을 거부했습니다. 연결 프로필의 API 키·모델·사용량 제한을 확인해주세요.","API 요청에 실패했습니다.","오류 상세: {0}","로어북 AI 전용 연결 프로필을 먼저 선택해주세요.","AI 응답이 출력 토큰 한도에서 잘렸습니다. AI 출력 토큰을 늘려 다시 시도해주세요.","AI 응답이 비어 있습니다.","구글 번역 서버 응답 오류 ({0})","구글 번역 응답이 비어 있습니다.","로어북 데이터를 불러오지 못했습니다.","로어북 항목을 불러오지 못했습니다.","로어북 저장 결과를 확인하지 못했습니다. 최신 내용을 다시 확인해주세요.","백업할 로어북을 먼저 선택해주세요.","ZIP 생성 기능을 불러오지 못했습니다. SillyTavern을 새로고침한 뒤 다시 시도해주세요.","복원 전 안전 백업을 완료하지 못했습니다.","백업 파일이 100MB를 초과합니다.","올바른 JSON 백업 파일이 아닙니다.","백업 파일의 항목 수가 올바르지 않습니다.","파일에서 사용할 수 있는 로어북 백업을 찾지 못했습니다.","백업 원문을 읽을 수 없습니다.","내보낼 로어북 백업이 없습니다.","프로필 응답 형식이 예상과 다릅니다.","AI로 수정할 텍스트를 먼저 드래그해서 선택해주세요.","AI가 사용할 수 있는 키워드를 반환하지 않았습니다.","번역 결과가 비어 있습니다.","이미지 파일을 읽지 못했습니다.","실리태번 이미지 서버에 저장하지 못했습니다.","이미지 저장 경로가 올바르지 않습니다.","AI 번역 응답이 비어 있습니다.","로어북을 내보내지 못했습니다.","설정 파일 확인 요청 실패 ({0})","AI 수정 결과에서 제목·괄호·태그 같은 구조가 바뀌어 적용하지 않았습니다.","AI 수정 결과에서 매크로 또는 태그가 바뀌어 적용하지 않았습니다.","수정 대상 밖의 원문이 달라져 반영을 중단했습니다. 원문은 변경하지 않았습니다.","원문과 이전 번역본의 줄 구성이 맞지 않아 부분 반영할 수 없습니다. 먼저 다시 번역한 뒤 수정해주세요.","제목·괄호·태그 같은 구조 줄이 삭제되어 원문 반영을 중단했습니다.","부분 반영 결과의 줄 구성이 맞지 않습니다.","원문 부분 반영에 실패했습니다.","항목이 삭제되었거나 UID가 변경되어 저장하지 않았습니다.","다른 화면에서 원문이 변경되었습니다. 최신 내용을 확인한 뒤 다시 수정하세요.","다른 화면에서 번역문이 변경되어 덮어쓰지 않았습니다.","원문이 변경되었습니다. 번역 편집을 다시 여세요.","확장 설정에서 AI 연결 프로필 또는 구글 번역을 먼저 설정하세요.","번역 결과가 비어 있어 기존 번역을 유지했습니다.","번역 중 원문이 변경되어 새 결과를 저장하지 않았습니다.","번역 중 다른 화면에서 번역이 변경되어 새 결과를 저장하지 않았습니다."];
    for (const locale of ['ko-kr','en-us','ja-jp','zh-cn','zh-tw','es-es']) {
        configureUiLocale(() => locale);
        for (const key of keys) {
            const args = Array.from({ length: 9 }, (_, i) => 'ARG' + i + '_Book_日本語');
            const value = uiText(key, ...args);
            assert.ok(value.trim(), locale + ': ' + key);
            assert.doesNotMatch(value, /\{\d+\}/);
            for (const m of key.matchAll(/\{(\d+)\}/g)) assert.ok(value.includes(args[Number(m[1])]), locale + ': ' + key);
            if (locale !== 'ko-kr') assert.notEqual(value, key, locale + ': ' + key);
        }
    }
    configureUiLocale(() => 'ko-kr');
    assert.equal(uiText('오류 상세: {0}', 'HTTP 429: Too many requests'), '오류 상세: HTTP 429: Too many requests');
    configureUiLocale(() => 'en-us');
    assert.equal(uiText('오류 상세: {0}', 'HTTP 429: Too many requests'), 'Error details: HTTP 429: Too many requests');
    configureUiLocale(() => 'ko');
});
test('direct toast emissions no longer contain untranslated string literals', () => {
    const source = readFileSync(new URL('../index.js', import.meta.url), 'utf8');
    assert.doesNotMatch(source, /toastr\.(?:error|warning|success|info)\(\s*['"`]/);
    assert.match(source, /notify\(uiText\("저장된 로어북을 기본 편집기에 다시 연결하지 못했습니다/);
    assert.match(source, /const summary = uiText\("\{0\}개 로어북 번역 완료/);
});
