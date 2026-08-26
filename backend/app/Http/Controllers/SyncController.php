<?php

namespace App\Http\Controllers;

use App\Models\Todo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class SyncController extends Controller
{
    public function sync(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'changes' => ['required', 'array'],
            'changes.*.action' => ['required', 'in:create,update,delete'],
            'changes.*.sync_token' => ['required', 'string', 'max:64'],
            'changes.*.title' => ['nullable', 'string', 'max:255'],
            'changes.*.completed' => ['nullable', 'boolean'],
            'changes.*.updated_at_client' => ['nullable', 'date'],
        ]);

        $user = $request->user();

        foreach ($validated['changes'] as $change) {
            $todo = $user->todos()->where('sync_token', $change['sync_token'])->first();

            if ($change['action'] === 'create') {
                if ($todo) {
                    continue;
                }

                $user->todos()->create([
                    'sync_token' => $change['sync_token'],
                    'title' => $change['title'] ?? 'Nueva tarea',
                    'completed' => $change['completed'] ?? false,
                    'updated_at_client' => isset($change['updated_at_client']) ? Carbon::parse($change['updated_at_client']) : now(),
                ]);

                continue;
            }

            if (! $todo) {
                continue;
            }

            if ($change['action'] === 'update') {
                $todo->fill([
                    'title' => $change['title'] ?? $todo->title,
                    'completed' => $change['completed'] ?? $todo->completed,
                    'updated_at_client' => isset($change['updated_at_client']) ? Carbon::parse($change['updated_at_client']) : now(),
                ]);
                $todo->save();
            }

            if ($change['action'] === 'delete') {
                $todo->delete();
            }
        }

        $todos = $user->todos()->latest('updated_at')->get();

        return response()->json([
            'server_time' => now()->toISOString(),
            'todos' => $todos,
            'sync_id' => (string) Str::uuid(),
        ]);
    }
}
