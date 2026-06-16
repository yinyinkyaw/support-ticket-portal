<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Dedoc\Scramble\Attributes\Endpoint;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class SessionController extends Controller
{
    /**
     * @return array{message: string, data: array{id: int, name: string, email: string, role: 'client'|'agent', organisation: array{id: int, name: string}|null}}
     */
    #[Endpoint(
        operationId: 'session.login',
        title: 'Login',
        description: 'Authenticate with email and password.',
    )]
    #[Response(
        status: 200,
        description: 'Login successful.',
        type: 'array{message: string, data: array{id: int, name: string, email: string, role: \'client\'|\'agent\', organisation: array{id: int, name: string}|null}}',
    )]
    public function login(Request $request) {
        $credentials = $request->validate([
            'email' =>      ['required', 'email'],
            'password' =>   ['required', 'string']
        ]);

        if(! Auth::attempt($credentials)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $request->session()->regenerate();

        $user = $request->user()->load('organisation:id,name');

        return response()->json([
            'message' => 'Login successfully!',
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'organisation' => $user->organisation,
            ],
        ]);
    }

    /**
     * @return array{message: string}
     */
    #[Endpoint(
        operationId: 'session.destroy',
        title: 'Logout',
        description: 'Invalidate the current session.',
    )]
    #[Response(
        status: 200,
        description: 'Logout successful.',
        type: 'array{message: string}',
    )]
    public function destroy(Request $request) {
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }
}
