<?php

namespace App\Models;

use App\Enums\PriorityEnum;
use App\Enums\StatusEnum;
use Hidehalo\Nanoid\Client;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ticket extends Model
{
    public const ID_PREFIX = 'TCK-';

    public const ID_SUFFIX_LENGTH = 4;

    public const ID_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['title', 'organisation_id', 'status', 'priority', 'assignee_id'];

    protected static function booted(): void
    {
        static::creating(function (Ticket $ticket): void {
            if ($ticket->id === null) {
                $ticket->id = static::generateId();
            }
        });
    }

    public static function generateId(): string
    {
        $suffix = (new Client)->formattedId(static::ID_ALPHABET, static::ID_SUFFIX_LENGTH);

        return static::ID_PREFIX.$suffix;
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => StatusEnum::class,
            'priority' => PriorityEnum::class,
        ];
    }

    public function organisation(): BelongsTo
    {
        return $this->belongsTo(Organisation::class);
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    public function slaHours(): int
    {
        if ($this->created_at === null) {
            return 0;
        }

        return (int) $this->created_at->diffInHours(now());
    }

    public function slaStatus(): string
    {
        $hours = $this->slaHours();

        $threshold = match ($this->priority ?? PriorityEnum::Normal) {
            PriorityEnum::Low => 72,
            PriorityEnum::High => 8,
            PriorityEnum::Normal => 24,
        };

        return match (true) {
            $hours < $threshold => 'On Track',
            $hours === $threshold => 'Due Soon',
            default => 'Overdue',
        };
    }
}
