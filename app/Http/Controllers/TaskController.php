<?php

namespace App\Http\Controllers;

use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        
        // Base query for tasks the user is involved in
        $baseQuery = Task::with('users');

        // All Roles: "My Tasks" contains all tasks where user is listed (Owner, Editor, or Viewer)
        $myTasks = (clone $baseQuery)->whereHas('users', function($q) use ($user) {
            $q->where('user_id', $user->id);
        })->where('status', 'pending')->get();

        if ($user->isAdmin() || $user->isManager()) {
            // Team Tasks for Admin/Manager: Tasks where they are NOT involved
            $teamTasks = (clone $baseQuery)->whereDoesntHave('users', function($q) use ($user) {
                $q->where('user_id', $user->id);
            })->where('status', 'pending')->get();
        } else {
            // Members have no team tasks (tab is hidden in frontend)
            $teamTasks = collect();
        }

        $completedTasks = (clone $baseQuery)->whereHas('users', function($q) use ($user) {
            $q->where('user_id', $user->id);
        })->where('status', 'completed')->get();

        return Inertia::render('Dashboard', [
            'myTasks' => $myTasks,
            'teamTasks' => $teamTasks,
            'completedTasks' => $completedTasks,
            'allUsers' => User::all(['id', 'name']),
            'meetingNotes' => \App\Models\MeetingNote::with('user')->orderBy('date', 'desc')->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $user = $request->user();
        
        $rules = [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'due_date' => 'nullable|date',
            'priority' => 'required|in:low,medium,high',
        ];

        if ($user->isAdmin() || $user->isManager()) {
            $rules['members'] = 'nullable|array';
            $rules['members.*.id'] = 'exists:users,id';
            $rules['members.*.role'] = 'in:editor,viewer';
        }

        $validated = $request->validate($rules);

        $task = Task::create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'due_date' => $validated['due_date'] ?? now()->format('Y-m-d'), // Default to today
            'priority' => $validated['priority'],
        ]);

        // Assign owner
        $task->users()->attach($user->id, ['role' => 'owner']);

        // Assign members if allowed
        if (($user->isAdmin() || $user->isManager()) && !empty($validated['members'])) {
            foreach ($validated['members'] as $member) {
                $task->users()->attach($member['id'], ['role' => $member['role']]);
            }
        }

        return redirect()->back()->with('message', 'Task created successfully.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Task $task)
    {
        $user = $request->user();
        $pivot = $task->users()->where('user_id', $user->id)->first()?->pivot;
        
        // Admin or Owner can do everything
        $isOwnerOrAdmin = $user->isAdmin() || ($pivot && $pivot->role === 'owner');
        $isEditor = $pivot && $pivot->role === 'editor';
        $isAssigned = $pivot !== null;

        if (!$isOwnerOrAdmin && !$isEditor && !$isAssigned) {
            abort(403);
        }

        // Permission for status update
        $canUpdateStatus = $isOwnerOrAdmin || $isEditor || $isAssigned;

        $rules = [];
        if ($canUpdateStatus) {
            $rules['status'] = 'nullable|in:pending,completed';
            $rules['submission_link'] = 'nullable|string';
            $rules['submission_file'] = 'nullable|string'; // Placeholder for file path
            $rules['submission_image'] = 'nullable|string'; // Placeholder for image path
        }

        // Permissions to edit core details
        if ($isOwnerOrAdmin || $isEditor) {
            $rules['title'] = 'nullable|string|max:255';
            $rules['description'] = 'nullable|string';
            $rules['due_date'] = 'nullable|date';
            $rules['priority'] = 'nullable|in:low,medium,high';
        }

        // Permissions to manage members
        if ($isOwnerOrAdmin || ($user->isManager() && $pivot && $pivot->role === 'owner')) {
            $rules['members'] = 'nullable|array';
            $rules['members.*.id'] = 'exists:users,id';
            $rules['members.*.role'] = 'in:editor,viewer';
        }

        $validated = $request->validate($rules);

        $updateData = collect($validated)->except('members')->toArray();
        if (isset($validated['status']) && $validated['status'] === 'completed' && $task->status !== 'completed') {
            $updateData['completed_at'] = now();
        }

        $task->update($updateData);

        if (isset($validated['members']) && ($isOwnerOrAdmin || $user->isManager())) {
            $syncData = [];
            $owner = $task->users()->wherePivot('role', 'owner')->first();
            if ($owner) {
                $syncData[$owner->id] = ['role' => 'owner'];
            }
            
            foreach ($validated['members'] as $member) {
                if ($owner && $member['id'] == $owner->id) continue;
                $syncData[$member['id']] = ['role' => $member['role']];
            }
            $task->users()->sync($syncData);
        }

        return redirect()->back()->with('message', 'Task updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Task $task)
    {
        $task->delete();
        return redirect()->back()->with('message', 'Task deleted successfully.');
    }
}
