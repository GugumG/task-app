<?php

namespace App\Http\Controllers;

use App\Models\MeetingNote;
use Illuminate\Http\Request;

class MeetingNoteController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'date' => 'required|date',
        ]);

        $request->user()->meetingNotes()->create($validated);

        return redirect()->back()->with('message', 'Meeting note created successfully.');
    }

    public function update(Request $request, MeetingNote $meetingNote)
    {
        if ($request->user()->id !== $meetingNote->user_id && !$request->user()->isAdmin()) {
            abort(403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'date' => 'required|date',
        ]);

        $meetingNote->update($validated);

        return redirect()->back()->with('message', 'Meeting note updated successfully.');
    }

    public function destroy(MeetingNote $meetingNote)
    {
        if (request()->user()->id !== $meetingNote->user_id && !request()->user()->isAdmin()) {
            abort(403);
        }

        $meetingNote->delete();

        return redirect()->back()->with('message', 'Meeting note deleted successfully.');
    }
}
