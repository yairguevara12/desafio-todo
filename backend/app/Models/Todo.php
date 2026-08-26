<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Todo extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'completed',
        'sync_token',
        'deleted_at_client',
        'updated_at_client',
    ];

    protected $casts = [
        'completed' => 'boolean',
        'deleted_at_client' => 'datetime',
        'updated_at_client' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
