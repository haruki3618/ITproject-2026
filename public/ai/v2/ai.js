// AI質問アプリ V2 の画面
(() => {
  const API = '/api/ai/v2/conversations';
  const $ = (id) => document.getElementById(id);
  const promptEl = $('prompt');
  const titleEl = $('title');
  const updateCount = bindCounter(promptEl, $('count'));

  let conversations = [];
  let selectedId = null;
  let historyLoaded = false;
  let busy = false;
  const drafts = new Map(); // 会話ごとの未送信の入力（別の会話へ誤送信しないように）

  // 通信中は操作を止め、終わったら必ず戻す
  async function run(task, progress = '読み込み中…') {
    if (busy) return;
    busy = true;
    showMessage(progress);
    updateControls();
    try {
      await task();
      showMessage('');
    } catch (error) {
      showMessage(error.message, true);
    } finally {
      busy = false;
      updateControls();
    }
  }

  function updateControls() {
    $('create').disabled = busy;
    $('reload').disabled = busy;
    titleEl.readOnly = busy;
    $('send').disabled = busy || !historyLoaded;
    promptEl.readOnly = busy;
    promptEl.disabled = selectedId === null;
    for (const button of $('conversations').querySelectorAll('button')) button.disabled = busy;
  }

  function renderConversations() {
    $('conversations').replaceChildren(...conversations.map((conversation) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = conversation.title;
      button.setAttribute('aria-current', String(conversation.id === selectedId));
      button.disabled = busy;
      button.addEventListener('click', () => run(() => select(conversation.id)));
      const li = document.createElement('li');
      li.append(button);
      return li;
    }));
    $('no-conversations').hidden = conversations.length > 0;
  }

  // 選び直すたびにサーバーから履歴を取り直す
  async function select(id) {
    if (selectedId !== null) drafts.set(selectedId, promptEl.value);
    selectedId = id;
    historyLoaded = false;
    promptEl.value = drafts.get(id) ?? '';
    updateCount();
    $('current').textContent = conversations.find((c) => c.id === id)?.title ?? '';
    $('turns').replaceChildren(); // 前の会話の表示を先に消す
    $('empty').hidden = true;
    renderConversations();
    const { items } = await requestJson(`${API}/${id}/turns`);
    $('turns').replaceChildren(...items.map(turnElement));
    $('empty').hidden = items.length > 0;
    historyLoaded = true;
  }

  async function loadConversations() {
    ({ items: conversations } = await requestJson(API));
    renderConversations();
    if (selectedId !== null) await select(selectedId);
  }

  $('conversation-form').addEventListener('submit', (event) => {
    event.preventDefault();
    run(async () => {
      const { item } = await requestJson(API, { title: titleEl.value });
      titleEl.value = '';
      conversations.unshift(item);
      await select(item.id);
    }, '会話を作成しています…');
  });

  $('ask-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!historyLoaded) return;
    run(async () => {
      const { item } = await requestJson(`${API}/${selectedId}/turns`, { prompt: promptEl.value });
      $('turns').append(turnElement(item));
      while ($('turns').children.length > 20) $('turns').firstElementChild.remove();
      $('empty').hidden = true;
      promptEl.value = ''; // 成功したときだけ入力を消す
      drafts.delete(selectedId);
      updateCount();
    }, 'AIが回答しています…');
  });

  $('reload').addEventListener('click', () => run(loadConversations));

  run(loadConversations);
})();
