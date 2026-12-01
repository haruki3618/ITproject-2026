// V1・V2の画面で使う共通処理
const PROMPT_MAX = 2000;

// 失敗時は Error を投げる。自動再送はしない
async function requestJson(url, body) {
  const options = body === undefined
    ? {}
    : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
  let res;
  try {
    res = await fetch(url, options);
  } catch {
    throw new Error('通信に失敗しました。ネットワークを確認してください');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    throw new Error(data?.error?.message ?? `エラーが発生しました (${res.status})`);
  }
  return data;
}

function showMessage(text, isError = false) {
  const el = document.getElementById('message');
  el.textContent = text;
  el.className = isError ? 'message error' : 'message';
}

// 文字列は textContent で描画する（XSS対策）
function turnElement(turn) {
  const el = document.createElement('div');
  el.className = 'turn';
  for (const [label, text] of [['あなた', turn.prompt], ['AI', turn.response_text]]) {
    const strong = document.createElement('strong');
    strong.textContent = label;
    const p = document.createElement('p');
    p.textContent = text;
    el.append(strong, p);
  }
  return el;
}

// サーバーと同じ数え方（前後の空白を除くコードポイント数）
function bindCounter(textarea, countEl) {
  const update = () => {
    countEl.textContent = `${[...textarea.value.trim()].length} / ${PROMPT_MAX}`;
  };
  textarea.addEventListener('input', update);
  update();
  return update;
}
