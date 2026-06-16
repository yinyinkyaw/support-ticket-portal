<?php

namespace Database\Seeders;

use App\Enums\UserRoleEnum;
use App\Models\Organisation;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $acme = Organisation::create([
            'name' => 'Acme Inc',
        ]);

        $yinOrg = Organisation::create([
            'name' => 'Yin Org',
        ]);

        $clients = [
            [
                'name' => 'User1',
                'email' => env('SEED_CLIENT_1_EMAIL'),
                'password' => env('SEED_CLIENT_1_PASSWORD'),
                'organisation_id' => $acme->id,
            ],
            [
                'name' => 'User2',
                'email' => env('SEED_CLIENT_2_EMAIL'),
                'password' => env('SEED_CLIENT_2_PASSWORD'),
                'organisation_id' => $acme->id,
            ],
            [
                'name' => 'User3',
                'email' => env('SEED_CLIENT_3_EMAIL'),
                'password' => env('SEED_CLIENT_3_PASSWORD'),
                'organisation_id' => $yinOrg->id,
            ],
        ];

        $users = array_map(
            fn (array $client) => [
                'name' => $client['name'],
                'email' => $client['email'],
                'password' => Hash::make($client['password']),
                'organisation_id' => $client['organisation_id'],
                'role' => UserRoleEnum::Client->value,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            $clients
        );

        $agents = [
            [
                'name' => 'Agent',
                'email' => env('SEED_AGENT_EMAIL'),
                'password' => env('SEED_AGENT_PASSWORD'),
            ],
            [
                'name' => 'Alex Chen',
                'email' => env('SEED_AGENT_2_EMAIL'),
                'password' => env('SEED_AGENT_2_PASSWORD'),
            ],
            [
                'name' => 'Sam Patel',
                'email' => env('SEED_AGENT_3_EMAIL'),
                'password' => env('SEED_AGENT_3_PASSWORD'),
            ],
        ];

        foreach ($agents as $agent) {
            $users[] = [
                'name' => $agent['name'],
                'email' => $agent['email'],
                'password' => Hash::make($agent['password']),
                'organisation_id' => null,
                'role' => UserRoleEnum::Agent->value,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        User::insert($users);
    }
}
