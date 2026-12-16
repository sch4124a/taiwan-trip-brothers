# 대만여행 형제편

2026년 12월 8일부터 11일까지 형제 둘이 가는 타이베이 3박 4일 여행 페이지예요.

- 페이지: https://sch4124a.github.io/taiwan-trip-brothers/
- 같이 고친 계획, 바라는 점, 바뀐 기록은 Supabase 프로젝트 '대만여행 형제편'에 저장돼요.
- 같이 고칠 수 있는 링크(주소 끝에 열쇠가 붙은 것)는 따로 받아요. 열쇠는 이 저장소에 없어요.
- `fn/replan.js`는 Supabase Edge Function `replan`이 불러 쓰는 코드예요. 바라는 점과 '다른 날 원함'을 Claude가 페이지와 같은 일정 계산기로 확인해서 계획에 넣어요. Anthropic API 키는 Supabase 비밀 값으로만 두고, 이 저장소에는 없어요.
- 우리 평점과 리뷰는 Supabase `reviews` 표에 있어요. 이것만은 열쇠 없는 일반 링크로도 읽고 쓸 수 있고, 바뀐 것은 따로 기록돼요.
- `index.html`은 일반 버전(대만 국기 책 아이콘), `edit.html`은 열쇠 버전(같은 책에 초록 체크)이에요. 열쇠 버전은 주소 끝에 열쇠(#k=)를 붙여 열어요.

## 부모님 여행 (parents/)

2027년 1월 25일부터 29일까지 부모님 두 분이 가는 타이베이 4박 5일 페이지예요. 형제가 2026년 12월에 다녀온 길을 하루 늘려 다시 짰어요.

- 페이지: https://sch4124a.github.io/taiwan-trip-brothers/parents/
- 일정은 가족 넷이 같이 고쳐요. 계획, 바라는 점, 바뀐 기록은 같은 Supabase 프로젝트의 `plan_p`, `wishes_p`, `history_p`, `cfg_p` 표에 따로 있어요.
- 평점, 리뷰, 사진은 형제 여행 것(`reviews`, `photos`)을 같이 봐요. 부모님 화면에서는 보기만 하고, 형제는 두 페이지 어디서 고쳐도 양쪽에 반영돼요.
- `parents/fn/replan.js`는 Edge Function `replan-p`가 불러 쓰는 코드예요.
- 열쇠는 형제 여행과 같은 가족 열쇠이고, 이 저장소에는 없어요.
- 화면 색과 모양은 형제 페이지와 구분되게 따로 입혔어요(밝은 바탕, 하늘색 단추, 남색 띠, 명조 글꼴 탭). 구성과 기능은 같아요.
- 맨 위 탭 글꼴은 Noto Serif CJK KR Bold에서 탭 글자만 뽑아 페이지 안에 넣은 조각이에요. 글꼴 라이선스는 SIL Open Font License 1.1이에요.
- 일정의 식당, 가게 줄에는 대안 찾기가 있어요. 대안의 이걸로 바꾸기를 누르면 그 자리가 바뀌고, 같은 줄의 다른 대안 찾기에서 원래대로 돌려요.

### 앱에서 못 넣은 바라는 점

새 장소를 찾아 넣거나 일정을 새로 짜야 하는 부탁처럼 앱의 Claude(`replan-p`)가 못 하는 것은, 답에 넘김 표시가 붙고 화면에 "큰아들에게 카톡을 보내 주세요" 알림이 떠요. 큰아들이 Claude 대화에서 "반영해줘"라고 하면 대화의 Claude가 그 글을 읽고 페이지를 고쳐 올려요.

- `wishes_p.ho`: 넘긴 부탁이면 true (서버가 적어요)
- `wishes_p.hd`, `wishes_p.hr`: 대화에서 반영한 때와 무엇을 했는지. 적으면 화면의 알림이 "큰아들이 Claude와 반영했어요"로 바뀌어요.
- 기다리는 부탁 보기: `select id, at, who, t, st, re from wishes_p where ho and hd is null order by at;`
- 반영한 뒤: `update wishes_p set hd = now(), hr = '무엇을 했는지 한두 문장' where id = '...';`
