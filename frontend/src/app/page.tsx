"use client";

import { useEffect, useState } from "react";
import { fetchTasks, fetchUsers } from "@/lib/api";
import { TaskCard, TaskType, UserType } from "@/components/TaskCard";
import { TaskModal } from "@/components/TaskModal";
import { CreateTaskModal } from "@/components/CreateTaskModal";
import { Avatar } from "@/components/ui/Avatar";

export default function Home() {
  const [tasks, setTasks] = useState<TaskType[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterAssignee, setFilterAssignee] = useState<string>("");

  // Modals
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<TaskType | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [fetchedTasks, fetchedUsers] = await Promise.all([
        fetchTasks(filterStatus, filterAssignee),
        fetchUsers()
      ]);
      setTasks(fetchedTasks);
      setUsers(fetchedUsers);

      if (!currentUser && fetchedUsers.length > 0) {
        setCurrentUser(fetchedUsers[0]);
      }

      // Update selected task if it's currently open
      if (selectedTask) {
        const updatedTask = fetchedTasks.find((t: TaskType) => t.id === selectedTask.id);
        setSelectedTask(updatedTask || null);
      }

    } catch (err) {
      console.error("Failed to load data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterStatus, filterAssignee]);

  const columns = [
    { id: 'to-do', title: 'To Do', accent: 'bg-amber-400' },
    { id: 'in-progress', title: 'In Progress', accent: 'bg-brand-500' },
    { id: 'done', title: 'Done', accent: 'bg-emerald-500' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold shadow-md shadow-brand-500/30">
            TM
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-500 dark:from-white dark:to-slate-400">
            Task Master
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-lg transition-colors shadow-sm shadow-brand-500/20"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            New Task
          </button>

          <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Acting as:</span>
            <select
              value={currentUser?.id || ""}
              onChange={(e) => setCurrentUser(users.find(u => u.id === e.target.value) || null)}
              className="pl-2 pr-8 py-1.5 text-sm rounded bg-slate-100 dark:bg-slate-800 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-semibold outline-none appearance-none cursor-pointer"
            >
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            {currentUser && <Avatar src={currentUser.avatar} alt={currentUser.name} size="sm" />}
          </div>
        </div>
      </header>

      {/* Main Board */}
      <main className="flex-1 p-6 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex flex-col h-full">

          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-8">
            <div className="flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
              <select
                value={filterAssignee}
                onChange={e => setFilterAssignee(e.target.value)}
                className="bg-transparent text-sm font-medium outline-none cursor-pointer text-slate-700 dark:text-slate-200"
              >
                <option value="">All Assignees</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="bg-transparent text-sm font-medium outline-none cursor-pointer text-slate-700 dark:text-slate-200"
              >
                <option value="">All Statuses</option>
                <option value="to-do">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            {(filterAssignee || filterStatus) && (
              <button
                onClick={() => { setFilterAssignee(""); setFilterStatus(""); }}
                className="text-sm font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors px-2"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Kanban Columns */}
          <div className="flex gap-6 flex-1 min-h-0 items-start overflow-x-auto pb-4">
            {isLoading ? (
              <div className="w-full flex items-center justify-center h-64">
                <div className="w-8 h-8 rounded-full border-4 border-brand-200 border-t-brand-600 animate-spin"></div>
              </div>
            ) : (
              columns.map(col => {
                const columnTasks = tasks.filter(t => t.status === col.id);
                return (
                  <div key={col.id} className="bg-slate-100/50 dark:bg-slate-800/20 rounded-2xl w-80 shrink-0 flex flex-col p-4 border border-slate-200/50 dark:border-slate-700/30">
                    <div className="flex items-center justify-between mb-4 px-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-2.5 h-2.5 rounded-full ${col.accent}`}></div>
                        <h2 className="font-bold text-slate-800 dark:text-slate-100">{col.title}</h2>
                      </div>
                      <span className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold px-2 py-0.5 rounded-full">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="flex flex-col gap-3">
                      {columnTasks.length === 0 ? (
                        <div className="py-8 text-center text-sm font-medium text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/10">
                          Empty
                        </div>
                      ) : (
                        columnTasks.map(task => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            assignee={users.find(u => u.id === task.assigneeId)}
                            onClick={() => setSelectedTask(task)}
                          />
                        ))
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>

      {/* Modals */}
      <CreateTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setCreateModalOpen(false)}
        users={users}
        onSuccess={() => {
          setCreateModalOpen(false);
          loadData();
        }}
      />

      <TaskModal
        isOpen={!!selectedTask}
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        users={users}
        currentUser={currentUser}
        onSuccess={loadData}
      />
    </div>
  );
}
