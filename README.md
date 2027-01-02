# 네이버 블로그 카드뉴스

뉴스와 레시피를 1080×1080 카드 이미지로 만들어 네이버 블로그에 올리기 위한 저장소입니다.

- `posts/<날짜-주제>/post.json`: 카드에 들어갈 글
- `posts/<날짜-주제>/post.txt`: 블로그에 붙여넣을 제목, 본문, 태그. `[슬라이드 01.png~07.png]` 자리에는 카드 전체를 슬라이드로, `[카드 02.png]` 자리에는 그 카드 한 장을 넣습니다
- `posts/<날짜-주제>/preview.html`: 카드가 들어간 글 미리보기
- `posts/<날짜-주제>/cards/`: 완성된 카드 이미지

카드 만들기 (Node.js와 Playwright 필요):

    node make-cards.js posts/2027-01-01-tteokguk

`post.json`에 `single`을 적으면 한 장짜리 카드 `one-card.png`(1080×1350)도 함께 만듭니다.

글 미리보기 만들기:

    node make-preview.js posts/2027-01-01-tteokguk

사진을 쓰려면 글 폴더에 넣고 `cover` 또는 `step` 카드에 `"image": "파일명.jpg"`를 적습니다.
뉴스는 기사 문장이나 보도사진을 그대로 쓰지 않고, 사실만 새로 정리해 출처를 적습니다.

글꼴: Pretendard (SIL OFL 1.1, `fonts/Pretendard-LICENSE.txt`)
