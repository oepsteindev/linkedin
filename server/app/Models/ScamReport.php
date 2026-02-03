<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ScamReport extends Model
{
    protected $fillable = [
        'reported_profile_url',
        'reported_name',
        'message_excerpt',
        'notes',
        'reporter_identifier',
        'status',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    const STATUS_NEW = 'new';
    const STATUS_VERIFIED = 'verified';
    const STATUS_REJECTED = 'rejected';
}
