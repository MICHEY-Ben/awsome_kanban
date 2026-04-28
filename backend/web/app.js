const api = {
  async listTasks(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const res = await fetch(`/api/tasks?${params.toString()}`);
    if (!res.ok) throw new Error("load tasks failed");
    return res.json();
  },

  async createTask(payload) {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("create failed");
    return res.json();
  },

  async updateTask(id, payload) {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("update failed");
    return res.json();
  },

  async deleteTask(id) {
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("delete failed");
  },

  async getStats() {
    const res = await fetch("/api/stats");
    if (!res.ok) throw new Error("stats failed");
    return res.json();
  },
};

const state = {
  filters: { status: "", priority: "", search: "" },
};

const el = {
  stats: document.getElementById("stats"),
  tasks: document.getElementById("tasks"),
  form: document.getElementById("create-form"),
  title: document.getElementById("title"),
  description: document.getElementById("description"),
  status: document.getElementById("status"),
  priority: document.getElementById("priority"),
  dueDate: document.getElementById("due_date"),
  fStatus: document.getElementById("filter_status"),
  fPriority: document.getElementById("filter_priority"),
  fSearch: document.getElementById("search"),
  fBtn: document.getElementById("search-btn"),
};

function renderStats(stats) {
  const cards = [
    ["总任务", stats.total],
    ["待办", stats.todo],
    ["进行中", stats.doing],
    ["已完成", stats.done],
    ["高优先级", stats.high_priority],
    ["逾期", stats.overdue],
  ];
  el.stats.innerHTML = cards
    .map(([label, value]) => `<div class="stat-card"><span>${label}</span><b>${value}</b></div>`)
    .join("");
}

function taskCard(task) {
  const due = task.due_date ? `截止: ${task.due_date}` : "无截止日期";
  return `
    <article class="task">
      <div class="task-top">
        <h3>${escapeHtml(task.title)}</h3>
        <div class="task-actions">
          <button data-action="cycle" data-id="${task.id}">切换状态</button>
          <button data-action="delete" data-id="${task.id}">删除</button>
        </div>
      </div>
      <div class="meta">
        <span class="badge status-${task.status}">${task.status}</span>
        <span class="badge priority-${task.priority}">${task.priority}</span>
      </div>
      <p>${escapeHtml(task.description || "无描述")}</p>
      <small>${due}</small>
    </article>
  `;
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function nextStatus(status) {
  if (status === "todo") return "doing";
  if (status === "doing") return "done";
  return "todo";
}

async function refresh() {
  const [tasks, stats] = await Promise.all([
    api.listTasks(state.filters),
    api.getStats(),
  ]);
  renderStats(stats);
  if (!tasks.length) {
    el.tasks.innerHTML = '<div class="empty">暂无任务，先创建一个。</div>';
    return;
  }
  el.tasks.innerHTML = tasks.map(taskCard).join("");
}

el.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    title: el.title.value.trim(),
    description: el.description.value.trim(),
    status: el.status.value,
    priority: el.priority.value,
    due_date: el.dueDate.value || null,
  };
  if (!payload.title) return;
  await api.createTask(payload);
  el.form.reset();
  el.status.value = "todo";
  el.priority.value = "medium";
  await refresh();
});

el.fBtn.addEventListener("click", async () => {
  state.filters = {
    status: el.fStatus.value,
    priority: el.fPriority.value,
    search: el.fSearch.value.trim(),
  };
  await refresh();
});

el.tasks.addEventListener("click", async (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const id = Number(target.dataset.id);
  if (!id) return;

  const action = target.dataset.action;
  if (action === "delete") {
    await api.deleteTask(id);
    await refresh();
    return;
  }

  if (action === "cycle") {
    const card = target.closest(".task");
    const statusBadge = card?.querySelector(".badge");
    const old = statusBadge?.textContent || "todo";
    await api.updateTask(id, { status: nextStatus(old) });
    await refresh();
  }
});

refresh().catch((err) => {
  console.error(err);
  el.tasks.innerHTML = '<div class="empty">加载失败，请刷新页面。</div>';
});

