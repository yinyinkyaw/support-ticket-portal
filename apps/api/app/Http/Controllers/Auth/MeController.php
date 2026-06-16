<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Dedoc\Scramble\Attributes\Endpoint;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\Request;

class MeController extends Controller
{
    /**
     * @return array{data: array{id: int, name: string, email: string, role: 'client'|'agent', organisation: array{id: int, name: string}|null}}
     */
    #[Endpoint(
        operationId: 'getApiMe',
        title: 'Current user',
        description: 'Returns the authenticated user and their organisation.',
    )]
    #[Response(
        status: 200,
        description: 'The authenticated user.',
        type: 'array{data: array{id: int, name: string, email: string, role: \'client\'|\'agent\', organisation: array{id: int, name: string}|null}}',
    )]
    public function __invoke(Request $request)
    {
        $user = $request->user()?->load('organisation:id,name');

        return response()->json([
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'organisation' => $user->organisation,
            ],
        ]);
    }
}
