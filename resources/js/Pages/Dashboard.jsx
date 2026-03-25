import React, { useState, useMemo } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';

export default function Dashboard({ auth, myTasks, teamTasks, completedTasks, allUsers, meetingNotes }) {
    const user = auth?.user;
    const [activeTab, setActiveTab] = useState('my');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const [detailTask, setDetailTask] = useState(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [submissionTask, setSubmissionTask] = useState(null);
    const [isSubmissionModalOpen, setIsSubmissionModalOpen] = useState(false);
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
    const [editingNote, setEditingNote] = useState(null);

    const [dayTasksModal, setDayTasksModal] = useState({ show: false, tasks: [], date: '' });
    const [viewingNote, setViewingNote] = useState(null);
    const [isViewNoteModalOpen, setIsViewNoteModalOpen] = useState(false);

    const { data: taskData, setData: setTaskData, post: postTask, patch: patchTask, processing: taskProcessing, errors: taskErrors, reset: resetTask } = useForm({
        title: '',
        description: '',
        due_date: new Date().toISOString().split('T')[0],
        priority: 'medium',
        members: [],
    });

    const { data: subData, setData: setSubData, patch: patchSub, processing: subProcessing, reset: resetSub } = useForm({
        status: 'completed',
        submission_link: '',
        submission_file: '',
        submission_image: '',
    });

    const { data: noteData, setData: setNoteData, post: postNote, patch: patchNote, processing: noteProcessing, reset: resetNote } = useForm({
        title: '',
        content: '',
        date: new Date().toISOString().split('T')[0],
    });

    const openCreateModal = () => {
        resetTask();
        setTaskData('due_date', new Date().toISOString().split('T')[0]);
        setIsCreateModalOpen(true);
    };

    const handleCreateSubmit = (e) => {
        e.preventDefault();
        postTask(route('tasks.store'), {
            onSuccess: () => {
                setIsCreateModalOpen(false);
                resetTask();
            },
        });
    };

    const openEditModal = (task) => {
        setEditingTask(task);
        setTaskData({
            title: task.title,
            description: task.description || '',
            due_date: task.due_date || '',
            priority: task.priority,
            members: task.users?.filter(u => u.pivot.role !== 'owner').map(u => ({ id: u.id, role: u.pivot.role })) || [],
        });
        setIsEditModalOpen(true);
    };

    const handleUpdateSubmit = (e) => {
        e.preventDefault();
        patchTask(route('tasks.update', editingTask.id), {
            onSuccess: () => {
                setIsEditModalOpen(false);
                resetTask();
            },
        });
    };

    const handleSubmissionSubmit = (e) => {
        e.preventDefault();
        patchSub(route('tasks.update', submissionTask.id), {
            onSuccess: () => {
                setIsSubmissionModalOpen(false);
                resetSub();
            },
        });
    };

    const openNoteModal = (note = null) => {
        if (note) {
            setEditingNote(note);
            setNoteData({
                title: note.title,
                content: note.content,
                date: note.date,
            });
        } else {
            setEditingNote(null);
            resetNote();
            setNoteData('date', new Date().toISOString().split('T')[0]);
        }
        setIsNoteModalOpen(true);
    };

    const handleNoteSubmit = (e) => {
        e.preventDefault();
        if (editingNote) {
            patchNote(route('meeting-notes.update', editingNote.id), {
                onSuccess: () => setIsNoteModalOpen(false),
            });
        } else {
            postNote(route('meeting-notes.store'), {
                onSuccess: () => setIsNoteModalOpen(false),
            });
        }
    };

    const NoData = () => (
        <div className="col-span-full py-20 text-center border-2 border-dashed border-gray-50 rounded-[2rem] text-gray-400 italic font-medium">
            No data available in this section.
        </div>
    );

    const TaskCard = ({ task }) => {
        const pivot = task.users?.find(u => u.id === user?.id)?.pivot || null;
        const isOwner = pivot?.role === 'owner' || user?.role === 'admin';
        const isEditor = pivot?.role === 'editor';
        const isAssigned = pivot !== null;
        const canUpdateStatus = isOwner || isEditor || isAssigned;
        const canEditDetails = isOwner || isEditor;
        const canDelete = isOwner || user.role === 'admin';

        return (
            <div className="bg-white p-6 rounded-2xl border border-gray-100 group hover:shadow-lg transition-all duration-500 relative flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-widest ${task.priority === 'high' ? 'bg-red-50 text-red-600' :
                        task.priority === 'medium' ? 'bg-amber-50 text-amber-600' :
                            'bg-emerald-50 text-emerald-600'
                        }`}>
                        {task.priority}
                    </span>
                    <div className="flex items-center space-x-5">
                        {canEditDetails && (
                            <button onClick={() => openEditModal(task)} >
                                <img src="/assets/pencil.png" alt="" className="w-5 h-5 object-contain" />
                            </button>
                        )}
                        {canDelete && (
                            <button onClick={() => { if (confirm('Are you sure?')) router.delete(route('tasks.destroy', task.id)) }} >
                                <img src="/assets/delete.png" alt="" className="w-5 h-5 object-contain" />
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex-1">
                    <h3 className={`font-bold text-custom-dark mb-2 line-clamp-1 group-hover:text-[#7a8d75] transition-colors ${task.status === 'completed' ? 'line-through opacity-50' : ''}`}>
                        {task.title}
                    </h3>
                    <p className="text-gray-400 text-xs mb-6 line-clamp-2 leading-relaxed h-8">
                        {task.description || 'No additional description provided.'}
                    </p>
                </div>

                <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-[10px] text-gray-400 font-bold">
                        📅 {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No date'}
                    </div>

                    <div className="flex items-center space-x-2">
                        <button
                            onClick={() => { setDetailTask(task); setIsDetailModalOpen(true); }}
                        >
                            <img src="/assets/visible.png" alt="" className="w-5 h-5 object-contain" />
                        </button>
                        {task.status === 'pending' && canUpdateStatus && (
                            <button
                                onClick={() => { setSubmissionTask(task); setIsSubmissionModalOpen(true); }}
                                className="bg-[#7a8d75] text-white px-3 py-1.5 rounded-xl text-[10px] font-bold hover:bg-[#6a7d65] hover:scale-105 transition-all shadow-sm shadow-[#7a8d75]/20"
                            >
                                Complete
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const TaskList = ({ tasks, title }) => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tasks.length > 0 ? tasks.map(t => <TaskCard key={t.id} task={t} />) : <NoData />}
        </div>
    );

    const CalendarMonthView = () => {
        const [currDate, setCurrDate] = useState(new Date());
        const allCurrentTasks = useMemo(() => [...myTasks, ...teamTasks, ...completedTasks], [myTasks, teamTasks, completedTasks]);
        const daysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
        const startDay = new Date(currDate.getFullYear(), currDate.getMonth(), 1).getDay();
        const days = [];
        for (let i = 0; i < startDay; i++) days.push(null);
        for (let i = 1; i <= daysInMonth(currDate.getMonth(), currDate.getFullYear()); i++) days.push(i);
        const nextMonth = () => setCurrDate(new Date(currDate.getFullYear(), currDate.getMonth() + 1, 1));
        const prevMonth = () => setCurrDate(new Date(currDate.getFullYear(), currDate.getMonth() - 1, 1));

        return (
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <h3 className="font-bold text-custom-dark capitalize">
                        {currDate.toLocaleString('default', { month: 'long' })} {currDate.getFullYear()}
                    </h3>
                    <div className="flex space-x-2">
                        <button onClick={prevMonth} className="p-2 hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all">◀️</button>
                        <button onClick={nextMonth} className="p-2 hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all">▶️</button>
                    </div>
                </div>
                <div className="grid grid-cols-7 text-center py-4 border-b border-gray-50">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{d}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-px bg-gray-50">
                    {days.map((day, idx) => {
                        const dateStr = day ? `${currDate.getFullYear()}-${String(currDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : null;
                        const dayTasks = dateStr ? allCurrentTasks.filter(t => t.due_date === dateStr) : [];
                        const displayTasks = dayTasks.slice(0, 4);
                        const remainingCount = dayTasks.length - 4;

                        return (
                            <div key={idx} className="bg-white min-h-[120px] p-2 hover:bg-gray-50 transition-colors border-r border-b border-gray-100 last:border-r-0">
                                <span className={`text-[10px] font-bold ${day === new Date().getDate() && currDate.getMonth() === new Date().getMonth() ? 'text-[#7a8d75] underline' : 'text-gray-300'}`}>
                                    {day}
                                </span>
                                <div className="mt-2 space-y-1">
                                    {displayTasks.map(t => (
                                        <div
                                            key={t.id}
                                            onClick={() => { setDetailTask(t); setIsDetailModalOpen(true); }}
                                            className="text-[8px] p-1.5 rounded-lg truncate cursor-pointer bg-gray-50 border border-gray-100 hover:border-[#7a8d75] transition-all"
                                        >
                                            {t.title}
                                        </div>
                                    ))}
                                    {remainingCount > 0 && (
                                        <div
                                            onClick={() => setDayTasksModal({ show: true, tasks: dayTasks, date: dateStr })}
                                            className="text-[8px] p-1 font-bold text-[#7a8d75] cursor-pointer hover:underline text-center"
                                        >
                                            + {remainingCount} more
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    const MeetingNotesView = () => (
        <div className="space-y-6">
            <div className="flex justify-between items-center px-2">
                <h3 className="text-lg font-bold text-custom-dark">Meeting Notes</h3>
                <PrimaryButton onClick={() => openNoteModal()} className="text-xs">
                    + Take Note
                </PrimaryButton>
            </div>
            {meetingNotes.length === 0 ? (
                <div className="py-16 text-center border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 italic">
                    No notes recorded yet.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {meetingNotes.map(note => (
                        <div key={note.id} className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center text-xs text-indigo-500 font-bold">
                                    <img src="/assets/calendar.png" alt="" className='w-5 h-5 object-contain' /> &nbsp; {note.date}
                                </div>
                                {(note.user_id === user?.id || user?.role === 'admin') && (
                                    <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => openNoteModal(note)} className="text-indigo-400 hover:text-indigo-600"><img src="/assets/pencil.png" alt="" className='w-5 h-5 object-contain' /></button>
                                        <button onClick={() => { if (confirm('Delete note?')) router.delete(route('meeting-notes.destroy', note.id)) }} className="text-rose-400 hover:text-rose-600"><img src="/assets/delete.png" alt="" className='w-5 h-5 object-contain' /></button>
                                    </div>
                                )}
                            </div>
                            <h4 className="text-lg font-bold text-custom-dark mb-2">{note.title}</h4>
                            <div 
                                className="text-gray-500 text-sm whitespace-pre-wrap line-clamp-4 rte-content"
                                dangerouslySetInnerHTML={{ __html: note.content }}
                            />
                            <div className="mt-4 pt-4 border-t border-gray-50 text-[10px] text-gray-400 flex justify-between items-center">
                                <span>Created by {note.user?.name}</span>
                                <button 
                                    onClick={() => { setViewingNote(note); setIsViewNoteModalOpen(true); }}
                                    className="text-indigo-500 font-bold hover:underline"
                                >
                                    Lihat Selengkapnya
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <AuthenticatedLayout
            user={user}
            header="Dashboard Overview"
        >
            <Head title="Dashboard" />

            <div className="space-y-8">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: 'My Tasks', value: myTasks.length, icon: '📦', color: 'blue' },
                        { label: 'Collaborative', value: teamTasks.length, icon: '📄', color: 'indigo' },
                        { label: 'Finished', value: completedTasks.length, icon: '🏠', color: 'orange' },
                        { label: 'Notes', value: meetingNotes.length, icon: '📖', color: 'purple' },
                    ].map((stat, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between group hover:shadow-md transition-all duration-300">
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                                <h3 className="text-3xl font-bold text-custom-dark">{stat.value}</h3>
                            </div>
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl bg-${stat.color}-50 text-${stat.color}-500 transition-transform group-hover:scale-110`}>
                                {stat.icon}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                    {/* Main Content Area */}
                    <div className="xl:col-span-8 bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 min-h-[600px]">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex space-x-8 border-b border-gray-100">
                                {[
                                    { id: 'my', label: 'My Tasks' },
                                    { id: 'team', label: 'Team Tasks', hide: user?.role === 'member' },
                                    { id: 'completed', label: 'Completed' },
                                    { id: 'calendar', label: 'Calendar' },
                                    { id: 'notes', label: 'Notes' },
                                ].filter(t => !t.hide).map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`pb-4 text-sm font-bold transition-all duration-300 relative ${activeTab === tab.id
                                            ? 'text-[#7a8d75]'
                                            : 'text-gray-400 hover:text-gray-600'
                                            }`}
                                    >
                                        {tab.label}
                                        {activeTab === tab.id && (
                                            <div className="absolute bottom-0 left-0 w-full h-1 bg-[#7a8d75] rounded-full"></div>
                                        )}
                                    </button>
                                ))}
                            </div>

                            <div className="flex space-x-2">
                                {activeTab === 'notes' ? (
                                    <PrimaryButton onClick={() => openNoteModal()} className="!rounded-xl !bg-[#7a8d75] hover:!bg-[#6a7d65]">
                                        + New Note
                                    </PrimaryButton>
                                ) : activeTab !== 'calendar' && (
                                    <PrimaryButton onClick={openCreateModal} className="!rounded-xl !bg-[#7a8d75] hover:!bg-[#6a7d65]">
                                        + New Task
                                    </PrimaryButton>
                                )}
                            </div>
                        </div>

                        {/* Tab Content */}
                        <div className="transition-all duration-300">
                            {activeTab === 'my' && <TaskList tasks={myTasks} />}
                            {activeTab === 'team' && <TaskList tasks={teamTasks} />}
                            {activeTab === 'completed' && <TaskList tasks={completedTasks} />}
                            {activeTab === 'calendar' && <CalendarMonthView />}
                            {activeTab === 'notes' && <MeetingNotesView />}
                        </div>
                    </div>

                    {/* Quick Actions & Sidebar */}
                    <div className="xl:col-span-4 space-y-8">
                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
                            <div className="flex items-center space-x-2 mb-6">
                                <span className="text-[#a855f7]">⚡</span>
                                <h3 className="font-bold text-custom-dark">Quick Actions</h3>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { label: 'New Task', icon: '➕', onClick: openCreateModal },
                                    { label: 'New Note', icon: '📝', onClick: () => openNoteModal() },
                                    { label: 'Profile', icon: '👤', onClick: () => router.get(route('profile.edit')) },
                                    { label: 'Users', icon: '👥', onClick: () => router.get(route('users.index')), hide: user?.role !== 'admin' },
                                ].filter(a => !a.hide).map((action, i) => (
                                    <button
                                        key={i}
                                        onClick={action.onClick}
                                        className="p-4 bg-gray-50 rounded-2xl flex flex-col items-center justify-center space-y-2 hover:bg-[#7a8d75] hover:text-white transition-all duration-300 group"
                                    >
                                        <span className="text-xl transition-transform group-hover:scale-125">{action.icon}</span>
                                        <span className="text-[10px] font-bold uppercase tracking-wider">{action.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
                            <div className="flex justify-between items-center mb-4">
                                <div className="flex items-center space-x-2">
                                    <span className="text-gray-400">📊</span>
                                    <h3 className="font-bold text-xs text-custom-dark">Progress Tracker</h3>
                                </div>
                                <span className="text-xs font-bold text-[#7a8d75]">
                                    {Math.round((completedTasks.length / (myTasks.length + teamTasks.length + completedTasks.length || 1)) * 100)}%
                                </span>
                            </div>
                            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-[#7a8d75] transition-all duration-1000"
                                    style={{ width: `${(completedTasks.length / (myTasks.length + teamTasks.length + completedTasks.length || 1)) * 100}%` }}
                                ></div>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-4 leading-relaxed italic">
                                💡 Balanced task distribution improves team efficiency.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Task Modal */}
            <Modal show={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)}>
                <form onSubmit={handleCreateSubmit} className="p-8">
                    <h2 className="text-xl font-bold text-custom-dark mb-6">Create New Project Task</h2>
                    <div className="space-y-5">
                        <div>
                            <InputLabel htmlFor="title" value="Title" />
                            <TextInput id="title" value={taskData.title} onChange={(e) => setTaskData('title', e.target.value)} className="mt-1 block w-full" required />
                            <InputError message={taskErrors.title} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel htmlFor="description" value="Description" />
                            <textarea id="description" value={taskData.description} onChange={(e) => setTaskData('description', e.target.value)} className="mt-1 block w-full border-gray-200 rounded-xl" rows="4" />
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <InputLabel htmlFor="due_date" value="Due Date" />
                                <TextInput id="due_date" type="date" value={taskData.due_date} onChange={(e) => setTaskData('due_date', e.target.value)} className="mt-1 block w-full" />
                            </div>
                            <div>
                                <InputLabel htmlFor="priority" value="Priority Level" />
                                <select id="priority" value={taskData.priority} onChange={(e) => setTaskData('priority', e.target.value)} className="mt-1 block w-full border-gray-200 rounded-xl">
                                    <option value="low">Low Priority</option>
                                    <option value="medium">Medium Priority</option>
                                    <option value="high">High Priority</option>
                                </select>
                            </div>
                        </div>
                        {(user?.role === 'admin' || user?.role === 'manager') && (
                            <div>
                                <InputLabel value="Collaborators" />
                                <div className="mt-3 grid grid-cols-1 gap-2 max-h-48 overflow-y-auto p-2 border border-gray-100 rounded-xl">
                                    {allUsers?.filter(u => u.id !== user?.id).map(u => (
                                        <div key={u.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
                                            <div className="flex items-center space-x-3">
                                                <input type="checkbox" checked={taskData.members.some(m => m.id === u.id)} onChange={(e) => {
                                                    if (e.target.checked) setTaskData('members', [...taskData.members, { id: u.id, role: 'viewer' }]);
                                                    else setTaskData('members', taskData.members.filter(m => m.id !== u.id));
                                                }} className="rounded-md border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                                                <span className="text-sm">{u.name}</span>
                                            </div>
                                            {taskData.members.some(m => m.id === u.id) && (
                                                <select value={taskData.members.find(m => m.id === u.id)?.role} onChange={(e) => {
                                                    setTaskData('members', taskData.members.map(m => m.id === u.id ? { ...m, role: e.target.value } : m));
                                                }} className="text-[10px] py-1 border-none bg-indigo-50 rounded-lg">
                                                    <option value="viewer">Viewer</option>
                                                    <option value="editor">Editor</option>
                                                </select>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="mt-8 flex justify-end space-x-4">
                        <SecondaryButton onClick={() => setIsCreateModalOpen(false)}>Cancel</SecondaryButton>
                        <PrimaryButton disabled={taskProcessing}>Launch Task</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal (Keeping current structure but with standard styles) */}
            <Modal show={isEditModalOpen} onClose={() => setIsEditModalOpen(false)}>
                <form onSubmit={handleUpdateSubmit} className="p-8">
                    <h2 className="text-xl font-bold mb-6">Edit Task Details</h2>
                    {/* Reuse structure from Create Modal but tailored for edit */}
                    <div className="space-y-4">
                        <div>
                            <InputLabel value="Title" />
                            <TextInput value={taskData.title} onChange={(e) => setTaskData('title', e.target.value)} className="w-full" />
                        </div>
                        <div>
                            <InputLabel value="Description" />
                            <textarea value={taskData.description} onChange={(e) => setTaskData('description', e.target.value)} className="w-full rounded-xl border-gray-200 text-custom-dark" rows="3" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><InputLabel value="Due Date" /><TextInput type="date" value={taskData.due_date} onChange={(e) => setTaskData('due_date', e.target.value)} className="w-full" /></div>
                            <div><InputLabel value="Priority" /><select value={taskData.priority} onChange={(e) => setTaskData('priority', e.target.value)} className="w-full rounded-xl border-gray-200 text-custom-dark"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
                        </div>
                        {/* Member management logic here */}
                    </div>
                    <div className="mt-8 flex justify-end space-x-3">
                        <SecondaryButton onClick={() => setIsEditModalOpen(false)}>Cancel</SecondaryButton>
                        <PrimaryButton disabled={taskProcessing}>Update Task</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Task Detail Modal */}
            <Modal show={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)}>
                {detailTask && (
                    <div className="p-8">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-custom-dark">{detailTask.title}</h2>
                                <p className="text-sm text-gray-400 mt-1 flex items-center">
                                    📅 Due: {detailTask.due_date || 'N/A'} • <span className="ml-2 uppercase font-bold text-indigo-500">{detailTask.priority} Priority</span>
                                </p>
                            </div>
                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${detailTask.status === 'completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}`}>
                                {detailTask.status}
                            </span>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Description</h4>
                                <div className="p-4 bg-gray-50 rounded-2xl text-custom-dark whitespace-pre-wrap min-h-[100px]">
                                    {detailTask.description || 'No detailed description.'}
                                </div>
                            </div>
                            {detailTask.status === 'completed' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="p-4 rounded-2xl border border-gray-100">
                                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Submission Info</h4>
                                        <p className="text-sm">Link: <a href={detailTask.submission_link} target="_blank" className="text-indigo-500 underline">{detailTask.submission_link || 'N/A'}</a></p>
                                        <p className="text-[10px] text-gray-400 mt-2">Completed at: {detailTask.completed_at}</p>
                                    </div>
                                </div>
                            )}
                            <div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Team Assigned</h4>
                                <div className="flex flex-wrap gap-2">
                                    {detailTask.users?.map(u => (
                                        <span key={u.id} className="inline-flex items-center px-3 py-1 bg-white border border-gray-100 rounded-full text-xs">
                                            <span className="w-2 h-2 rounded-full bg-indigo-500 mr-2"></span>
                                            {u.name} <span className="ml-1 text-[10px] text-gray-400 capitalize">({u.pivot.role})</span>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="mt-10 flex justify-end">
                            <SecondaryButton onClick={() => setIsDetailModalOpen(false)}>Close Window</SecondaryButton>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Submission / Completion Modal */}
            <Modal show={isSubmissionModalOpen} onClose={() => setIsSubmissionModalOpen(false)}>
                <form onSubmit={handleSubmissionSubmit} className="p-8">
                    <h2 className="text-xl font-bold mb-2">Submit Results</h2>
                    <p className="text-sm text-gray-500 mb-6 font-medium">Please provide the necessary results to mark this task as complete.</p>

                    <div className="space-y-5">
                        <div>
                            <InputLabel value="Submission Link (URL)" />
                            <TextInput value={subData.submission_link} onChange={e => setSubData('submission_link', e.target.value)} className="w-full" placeholder="https://..." />
                        </div>
                        <div>
                            <InputLabel value="Document Reference / Note" />
                            <textarea value={subData.submission_file} onChange={e => setSubData('submission_file', e.target.value)} className="w-full rounded-xl border-gray-200" placeholder="Paste doc ID or notes here" />
                        </div>
                        <div>
                            <InputLabel value="Image / Screenshot Link" />
                            <TextInput value={subData.submission_image} onChange={e => setSubData('submission_image', e.target.value)} className="w-full" placeholder="Link to screenshot/mockup" />
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end space-x-3">
                        <SecondaryButton onClick={() => setIsSubmissionModalOpen(false)}>Go Back</SecondaryButton>
                        <PrimaryButton disabled={subProcessing} className="bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20">Finalize & Complete</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Meeting Note Modal */}
            <Modal show={isNoteModalOpen} onClose={() => setIsNoteModalOpen(false)}>
                <form onSubmit={handleNoteSubmit} className="p-8">
                    <h2 className="text-xl font-bold mb-6">{editingNote ? 'Update Note' : 'New Meeting Note'}</h2>
                    <div className="space-y-4">
                        <div>
                            <InputLabel value="Subject / Title" />
                            <TextInput value={noteData.title} onChange={e => setNoteData('title', e.target.value)} className="w-full" required />
                        </div>
                        <div>
                            <InputLabel value="Note Content" />
                            <div className="mt-1 bg-white">
                                <ReactQuill
                                    theme="snow"
                                    value={noteData.content}
                                    onChange={(content) => setNoteData('content', content)}
                                    className="h-64 mb-12"
                                    modules={{
                                        toolbar: [
                                            [{ 'header': [1, 2, false] }],
                                            ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                                            [{'list': 'ordered'}, {'list': 'bullet'}],
                                            ['link', 'clean']
                                        ],
                                    }}
                                />
                            </div>
                        </div>
                        <div>
                            <InputLabel value="Date" />
                            <TextInput type="date" value={noteData.date} onChange={e => setNoteData('date', e.target.value)} className="w-full" required />
                        </div>
                    </div>
                    <div className="mt-8 flex justify-end space-x-3">
                        <SecondaryButton onClick={() => setIsNoteModalOpen(false)}>Discard</SecondaryButton>
                        <PrimaryButton disabled={noteProcessing}>{editingNote ? 'Update' : 'Save Note'}</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Day Tasks Detail Modal */}
            <Modal show={dayTasksModal.show} onClose={() => setDayTasksModal({ ...dayTasksModal, show: false })}>
                <div className="p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-custom-dark">Tasks for {dayTasksModal.date}</h2>
                        <span className="bg-[#7a8d75] text-white text-[10px] px-3 py-1 rounded-full font-bold">
                            {dayTasksModal.tasks.length} {dayTasksModal.tasks.length === 1 ? 'Task' : 'Tasks'}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                        {dayTasksModal.tasks.map(t => (
                            <div
                                key={t.id}
                                onClick={() => {
                                    setDayTasksModal({ ...dayTasksModal, show: false });
                                    setDetailTask(t);
                                    setIsDetailModalOpen(true);
                                }}
                                className="p-4 bg-white border border-gray-100 rounded-2xl hover:border-[#7a8d75] hover:shadow-sm transition-all cursor-pointer group"
                            >
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-sm text-custom-dark group-hover:text-[#7a8d75]">{t.title}</span>
                                    <span className={`text-[8px] px-2 py-1 rounded-full uppercase font-black tracking-tighter ${
                                        t.priority === 'high' ? 'bg-rose-50 text-rose-500' :
                                        t.priority === 'medium' ? 'bg-amber-50 text-amber-500' :
                                        'bg-blue-50 text-blue-500'
                                    }`}>
                                        {t.priority}
                                    </span>
                                </div>
                                <p className="text-[10px] text-gray-400 mt-1 line-clamp-1">{t.description}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 flex justify-end">
                        <SecondaryButton onClick={() => setDayTasksModal({ ...dayTasksModal, show: false })}>
                            Close
                        </SecondaryButton>
                    </div>
                </div>
            </Modal>

            {/* View Meeting Note Modal */}
            <Modal show={isViewNoteModalOpen} onClose={() => setIsViewNoteModalOpen(false)}>
                {viewingNote && (
                    <div className="p-8">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-custom-dark">{viewingNote.title}</h2>
                                <p className="text-xs text-gray-400 mt-1 flex items-center">
                                    📅 Date: {viewingNote.date} • Created by: {viewingNote.user?.name}
                                </p>
                            </div>
                            <div className="flex space-x-2">
                                {(viewingNote.user_id === user?.id || user?.role === 'admin') && (
                                    <button 
                                        onClick={() => { setIsViewNoteModalOpen(false); openNoteModal(viewingNote); }}
                                        className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all"
                                    >
                                        Edit Note
                                    </button>
                                )}
                            </div>
                        </div>
                        
                        <div className="p-6 bg-gray-50 rounded-[2rem] min-h-[300px] overflow-y-auto max-h-[60vh] custom-scrollbar">
                            <div 
                                className="rte-content text-custom-dark"
                                dangerouslySetInnerHTML={{ __html: viewingNote.content }}
                            />
                        </div>

                        <div className="mt-8 flex justify-end">
                            <SecondaryButton onClick={() => setIsViewNoteModalOpen(false)}>
                                Tutup
                            </SecondaryButton>
                        </div>
                    </div>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
