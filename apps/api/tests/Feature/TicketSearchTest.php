<?php

namespace Tests\Feature;

use App\Enums\PriorityEnum;
use App\Enums\UserRoleEnum;
use App\Models\Organisation;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class TicketSearchTest extends TestCase
{
    use RefreshDatabase;

    public function test_ticket_search_is_case_insensitive_for_id_and_title(): void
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
        $ticket = Ticket::forceCreate([
            'id' => 'TCK-ABCD',
            'title' => 'Cannot Open Portal',
            'organisation_id' => $organisation->id,
            'priority' => PriorityEnum::Normal,
        ]);

        $this->actingAs($agent);

        $this
            ->getJson('/api/tickets?search=tck-abcd')
            ->assertOk()
            ->assertJsonPath('data.0.id', $ticket->id);

        $this
            ->getJson('/api/tickets?search=cannot open')
            ->assertOk()
            ->assertJsonPath('data.0.title', $ticket->title);
    }
}
