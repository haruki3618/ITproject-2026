// AI質問アプリ V1 の画面
(() => {
  const API = '/api/ai/v1/questions';
  const $ = (id) => document.getElementById(id);
  const promptEl = $('prompt');
  const updateCount = bindCounter(promptEl, $('count'));
  let busy = false;

  function setBusy(value) {
    busy = value;
    $('send').disabled = value;
    promptEl.readOnly = value;
  }

  async function load() {
    try {
      const { items } = await requestJson(API);
      $('turns').replaceChildren(...items.map(turnElement));
      $('empty').hidden = items.length > 0;
    } catch (error) {
      showMessage(error.message, true);
    }
  }

  $('ask-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    showMessage('AIが回答しています…');
    try {
      const { item } = await requestJson(API, { prompt: promptEl.value });
      $('turns').append(turnElement(item));
      $('empty').hidden = true;
      promptEl.value = ''; // 成功したときだけ入力を消す
      updateCount();
      showMessage('');
    } catch (error) {
      showMessage(error.message, true);
    } finally {
      setBusy(false);
    }
  });

  // 履歴の読み込み中は送信を止める（後から届いた一覧で新しい回答が消えないように）
  setBusy(true);
  load().finally(() => setBusy(false));
})();
