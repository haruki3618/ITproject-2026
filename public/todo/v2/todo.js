// ブラウザ用JavaScript。APIとの通信はTodoApi、画面の更新は下のUI関数が担当する。
class TodoApi {
  constructor(baseUrl = '/api/todo/v2/todos') {
    this.baseUrl = baseUrl;
  }

  // 共通のfetch。失敗時は error.message にAPIのメッセージを入れて throw する
  async request(path, options = {}) {
    let res;
    try {
      res = await fetch(this.baseUrl + path, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
      });
    } catch (e) {
      throw new Error('通信に失敗しました。ネットワークを確認してください');
    }
    if (res.status === 204) return null;
    let body = null;
    try {
      body = await res.json();
    } catch (e) {
      // 本文がJSONでない場合は下で汎用メッセージにする
    }
    if (!res.ok) {
      throw new Error(body?.error?.message ?? `エラーが発生しました (${res.status})`);
    }
    return body.data;
  }

  list(status, priority) { return this.request('?' + new URLSearchParams({ status, priority })); }
  create(title, priority) { return this.request('', { method: 'POST', body: JSON.stringify({ title, priority }) }); }
  setCompleted(id, completed) {                                         // REQ-03 PATCH
    return this.request(`/${id}`, { method: 'PATCH', body: JSON.stringify({ completed }) });
  }
  setPriority(id, priority) {
    return this.request(`/${id}`, { method: 'PATCH', body: JSON.stringify({ priority }) });
  }
  remove(id) { return this.request(`/${id}`, { method: 'DELETE' }); }   // REQ-04 DELETE
}

const api = new TodoApi();
const priorityEl = document.getElementById('priority');
const statusFilter = document.getElementById('filter-status');
const priorityFilter = document.getElementById('filter-priority');
const PRIORITY_LABELS = { high: '高', medium: '中', low: '低' };
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const addButton = document.getElementById('add-button');
const listEl = document.getElementById('todo-list');
const emptyEl = document.getElementById('empty');
const messageEl = document.getElementById('message');

function showMessage(text, isError = false) {
  messageEl.textContent = text;
  messageEl.className = isError ? 'error' : '';
}

function render(tasks) {
  listEl.replaceChildren();
  emptyEl.hidden = tasks.length > 0;
  for (const task of tasks) {
    const li = document.createElement('li');
    if (task.completed) li.className = 'done';

    const left = document.createElement('div');
    left.className = 'left';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', '完了');
    checkbox.addEventListener('change', () => run(() => api.setCompleted(task.id, checkbox.checked)));
    const title = document.createElement('span');
    title.className = 'title';
    title.textContent = task.title; // textContentでXSSを防ぐ
    left.append(checkbox, title);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'delete';
    del.textContent = '削除';
    del.addEventListener('click', () => run(() => api.remove(task.id)));

    const select = document.createElement('select');
    select.setAttribute('aria-label', '優先度の変更');
    for (const [value, label] of Object.entries(PRIORITY_LABELS)) {
      select.add(new Option(label, value, false, value === task.priority));
    }
    select.addEventListener('change', () => run(() => api.setPriority(task.id, select.value)));

    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(select, del);

    li.append(left, actions);
    listEl.append(li);
  }
}

async function reload() {
  const filtered = statusFilter.value !== 'all' || priorityFilter.value !== 'all';
  const tasks = await api.list(statusFilter.value, priorityFilter.value);
  emptyEl.textContent = filtered ? '条件に合うTODOはありません' : 'TODOがありません';
  render(tasks);
}

// 操作 → 一覧の再取得 → エラー表示を共通化
async function run(action) {
  showMessage('');
  try {
    await action();
    await reload();
  } catch (e) {
    showMessage(e.message, true);
    try { await reload(); } catch (_) { /* 一覧取得も失敗なら表示はそのまま */ }
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (title.length < 1 || title.length > 100) {
    showMessage('TODOは前後の空白を除いて1〜100文字で入力してください', true);
    return;
  }
  addButton.disabled = true;
  await run(async () => {
    await api.create(title, priorityEl.value);
    input.value = '';
  });
  addButton.disabled = false;
});

for (const el of [statusFilter, priorityFilter]) el.addEventListener('change', () => run(async () => {}));

showMessage('読み込み中...');
reload().then(() => showMessage('')).catch((e) => showMessage(e.message, true));
