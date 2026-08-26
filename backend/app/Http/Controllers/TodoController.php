<?php

namespace App\Http\Controllers;

use App\Models\Todo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class TodoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $todos = $request->user()->todos()->latest('updated_at')->get();

        return response()->json($todos);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'completed' => ['sometimes', 'boolean'],
        ]);

        $todo = $request->user()->todos()->create([
            'title' => $validated['title'],
            'completed' => $validated['completed'] ?? false,
            'sync_token' => (string) Str::uuid(),
            'updated_at_client' => now(),
        ]);

        return response()->json($todo, 201);
    }

    public function show(Request $request, Todo $todo): JsonResponse
    {
        abort_unless($todo->user_id === $request->user()->id, 404);

        return response()->json($todo);
    }

    public function update(Request $request, Todo $todo): JsonResponse
    {
        abort_unless($todo->user_id === $request->user()->id, 404);

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'completed' => ['sometimes', 'boolean'],
            'updated_at_client' => ['sometimes', 'date'],
        ]);

        $todo->fill($validated);
        $todo->save();

        return response()->json($todo);
    }

    public function destroy(Request $request, Todo $todo): JsonResponse
    {
        abort_unless($todo->user_id === $request->user()->id, 404);
        $todo->delete();

        return response()->json([], 204);
    }
}
