<?php

namespace App\Policies;

use App\Enums\UserRoleEnum;
use App\Models\Ticket;
use App\Models\User;

class TicketPolicy
{
    /**
     * Create a new policy instance.
     */
    public function __construct()
    {
        //
    }

    public function update(User $user, Ticket $ticket): bool
    {
        if ($user->role == UserRoleEnum::Agent) {
            return true;
        }

        return $user->organisation_id === $ticket->organisation_id;
    }
}
