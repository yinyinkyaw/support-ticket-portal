<?php

namespace Tests\Feature;

use App\Enums\PriorityEnum;
use App\Enums\UserRoleEnum;
use App\Models\Comment;
use App\Models\Organisation;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class TicketDetailsTest extends TestCase
{
    use RefreshDatabase;

    public function test_ticket_details_loads_comments_for_custom_ticket_id(): void
    {
        $organisation = Organisation::create([
            'name' => 'Acme Inc',
        ]);
        $agent = User::forceCreate([
            'name' => 'Agent',
            'email' => 'agent@example.com',
            'password' => Hash::make('password'),
            'role' => UserRoleEnum::Agent,
        ]);
        $ticket = Ticket::create([
            'id' => 'TCK-PSIJ',
            'title' => 'Cannot open portal',
            'organisation_id' => $organisation->id,
            'priority' => PriorityEnum::Normal,
        ]);

        Comment::create([
            'text' => 'We are checking this now.',
            'ticket_id' => $ticket->id,
            'user_id' => $agent->id,
            'visibility' => true,
        ]);

        $this->actingAs($agent);

        $this
            ->getJson("/api/tickets/{$ticket->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $ticket->id)
            ->assertJsonPath('data.comments.0.text', 'We are checking this now.');
    }
}
