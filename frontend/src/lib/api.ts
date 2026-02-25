const API_BASE_URL = 'http://localhost:3001/api';

export async function fetchUsers() {
    const res = await fetch(`${API_BASE_URL}/users`);
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
}

export async function fetchTasks(status?: string, assigneeId?: string) {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (assigneeId) params.append('assigneeId', assigneeId);
    const qs = params.toString() ? `?${params.toString()}` : '';

    const res = await fetch(`${API_BASE_URL}/tasks${qs}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch tasks');
    return res.json();
}

export async function createTask(data: { title: string; dueDate?: string; assigneeId?: string }) {
    const res = await fetch(`${API_BASE_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create task');
    return res.json();
}

export async function updateTask(id: string, data: Partial<{ title: string; dueDate: string; status: string; assigneeId: string }>) {
    const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update task');
    return res.json();
}

export async function addComment(taskId: string, userId: string, text: string) {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, text }),
    });
    if (!res.ok) throw new Error('Failed to add comment');
    return res.json();
}
